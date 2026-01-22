'use server';

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { Role, Workspace } from '@prisma/client';
import { hash } from 'bcryptjs';
import { requireAdmin as requireAdminPermission } from '@/lib/permissions';

// Admin check helper (maintained for backward compatibility)
async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');
  if (session.user.role !== 'ADMIN') throw new Error('Admin access required');
  return session;
}

type UserData = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  active: boolean | null;
  createdAt: Date;
  workspaces: Workspace[];
};

export async function getUsers(): Promise<UserData[]> {
  await requireAdmin();

  // Use type assertion to bypass TypeScript error since Prisma client may not be regenerated
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      createdAt: true,
      workspaces: true
      // _count: {
      //   select: {
      //     tasksCreated: true,
      //     tasksAssigned: true,
      //     clients: true
      //   }
      // }
    } as any,
    orderBy: { createdAt: 'desc' }
  });

  return users as unknown as UserData[];
}

export async function getUserCount() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  const count = await prisma.user.count();
  return count;
}

export async function updateUserRole(userId: string, role: Role) {
  await requireAdmin();

  // Prevent demoting yourself
  const session = await getServerSession(authOptions);
  if (session?.user?.id === userId && role !== 'ADMIN') {
    throw new Error('Cannot demote yourself');
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { role }
  });

  revalidatePath('/dashboard/users');
  return user;
}

export async function createUser(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
  workspaces?: Workspace[];
}) {
  await requireAdmin();

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email }
  });

  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  const hashedPassword = await hash(data.password, 12);

  const user = await prisma.user.create({
    data: {
      name: `${data.firstName} ${data.lastName}`.trim(),
      email: data.email,
      password: hashedPassword,
      role: data.role,
      workspaces: data.workspaces || [Workspace.LVS, Workspace.PILILOKAL]
    } as any
  });

  revalidatePath('/dashboard/users');
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function updateUser(
  userId: string,
  data: {
    firstName: string;
    lastName: string;
    email: string;
    role: Role;
    workspaces?: Workspace[];
  }
) {
  await requireAdmin();

  // Check if email is already taken by another user
  const existingUser = await prisma.user.findFirst({
    where: {
      email: data.email,
      NOT: { id: userId }
    }
  });

  if (existingUser) {
    throw new Error('Email already in use');
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      name: `${data.firstName} ${data.lastName}`.trim(),
      email: data.email,
      role: data.role,
      workspaces: data.workspaces || [Workspace.LVS, Workspace.PILILOKAL]
    } as any
  });

  revalidatePath('/dashboard/users');
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function deactivateUser(userId: string) {
  await requireAdmin();

  // Prevent deactivating yourself
  const session = await getServerSession(authOptions);
  if (session?.user?.id === userId) {
    throw new Error('Cannot deactivate yourself');
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { active: false }
  });

  revalidatePath('/dashboard/users');
  return user;
}

export async function activateUser(userId: string) {
  await requireAdmin();

  const user = await prisma.user.update({
    where: { id: userId },
    data: { active: true }
  });

  revalidatePath('/dashboard/users');
  return user;
}

export async function deleteUser(userId: string) {
  const session = await requireAdmin();

  // Prevent deleting yourself
  if (session.user?.id === userId) {
    throw new Error('Cannot delete yourself');
  }

  await prisma.user.delete({
    where: { id: userId }
  });

  revalidatePath('/dashboard/users');
}

// Profile update actions (for current user)
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      createdAt: true,
      updatedAt: true,
      workspaces: true,
      image: true,
      emailVerified: true
    }
  });

  if (!user) throw new Error('User not found');
  return user;
}

export async function updateProfile(data: { name: string }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { name: data.name }
  });

  revalidatePath('/dashboard/profile');
  return { name: user.name, email: user.email };
}

export async function changePassword(data: {
  currentPassword: string;
  newPassword: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { password: true }
  });

  if (!user?.password) {
    throw new Error('User not found');
  }

  // Verify current password
  const { compare } = await import('bcryptjs');
  const isValid = await compare(data.currentPassword, user.password);
  if (!isValid) {
    throw new Error('Current password is incorrect');
  }

  // Hash and update new password
  const hashedPassword = await hash(data.newPassword, 12);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: hashedPassword }
  });

  return { success: true };
}

// Password reset actions
export async function requestPasswordReset(email: string) {
  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true }
  });

  // Don't reveal if user exists (security best practice)
  if (!user) {
    // Still return success to prevent email enumeration
    return {
      success: true,
      message:
        'If an account exists with this email, a reset link has been sent.'
    };
  }

  // Generate secure token
  const { generateToken } = await import('@/lib/email');
  const token = generateToken();

  // Set expiration (1 hour from now)
  const expires = new Date(Date.now() + 60 * 60 * 1000);

  // Store token in database (using NextAuth's VerificationToken model)
  await prisma.verificationToken.create({
    data: {
      identifier: user.email,
      token,
      expires
    }
  });

  // Send reset email
  const emailService = (await import('@/lib/email')).EmailService.getInstance();
  const emailSent = await emailService.sendPasswordResetEmail(
    user.email,
    token
  );

  if (!emailSent) {
    throw new Error('Failed to send reset email. Please try again later.');
  }

  return {
    success: true,
    message: 'If an account exists with this email, a reset link has been sent.'
  };
}

export async function verifyResetToken(token: string) {
  // Find valid token
  const verificationToken = await prisma.verificationToken.findUnique({
    where: { token }
  });

  if (!verificationToken) {
    throw new Error('Invalid or expired reset token.');
  }

  // Check if token is expired
  if (verificationToken.expires < new Date()) {
    // Clean up expired token
    await prisma.verificationToken.delete({
      where: { token }
    });
    throw new Error('Reset token has expired. Please request a new one.');
  }

  // Verify the user still exists
  const user = await prisma.user.findUnique({
    where: { email: verificationToken.identifier },
    select: { id: true, email: true }
  });

  if (!user) {
    // Clean up orphaned token
    await prisma.verificationToken.delete({
      where: { token }
    });
    throw new Error('User account no longer exists.');
  }

  return {
    success: true,
    email: user.email,
    token: verificationToken.token
  };
}

export async function resetPasswordWithToken(data: {
  token: string;
  newPassword: string;
  confirmPassword: string;
}) {
  // Validate passwords match
  if (data.newPassword !== data.confirmPassword) {
    throw new Error('Passwords do not match.');
  }

  // Validate password strength
  if (data.newPassword.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  // Verify token
  const verificationToken = await prisma.verificationToken.findUnique({
    where: { token: data.token }
  });

  if (!verificationToken) {
    throw new Error('Invalid or expired reset token.');
  }

  if (verificationToken.expires < new Date()) {
    // Clean up expired token
    await prisma.verificationToken.delete({
      where: { token: data.token }
    });
    throw new Error('Reset token has expired. Please request a new one.');
  }

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: verificationToken.identifier }
  });

  if (!user) {
    // Clean up orphaned token
    await prisma.verificationToken.delete({
      where: { token: data.token }
    });
    throw new Error('User account no longer exists.');
  }

  // Hash new password
  const hashedPassword = await hash(data.newPassword, 12);

  // Update user password
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword }
  });

  // Delete used token (prevent reuse)
  await prisma.verificationToken.delete({
    where: { token: data.token }
  });

  // Invalidate all user sessions (optional - can be implemented with session management)
  // For now, we'll just delete the token

  return { success: true, message: 'Password has been reset successfully.' };
}
