import { getServerSession } from 'next-auth';
import { authOptions } from './auth';
import { Role, Workspace } from '@prisma/client';
import type { Session } from 'next-auth';

/**
 * Permission utilities for role-based access control
 * Inspired by Ravion LMS permission system but simplified for ADMIN/REGULAR roles
 */

/**
 * Check if current user is authenticated
 */
export async function isAuthenticated() {
  const session = await getServerSession(authOptions);
  return !!session?.user;
}

/**
 * Check if current user has ADMIN role
 */
export async function isAdmin() {
  const session = await getServerSession(authOptions);
  const user = session?.user as any;
  return user?.role === 'ADMIN';
}

/**
 * Check if current user has REGULAR role
 */
export async function isRegular() {
  const session = await getServerSession(authOptions);
  const user = session?.user as any;
  return user?.role === 'REGULAR';
}

/**
 * Get current user's role
 */
export async function getUserRole(): Promise<Role | null> {
  const session = await getServerSession(authOptions);
  const user = session?.user as any;
  return user?.role || null;
}

/**
 * Require authentication - throws error if not authenticated
 */
export async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error('Authentication required');
  }
  return session.user as any;
}

/**
 * Require ADMIN role - throws error if not admin
 */
export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error('Authentication required');
  }
  const user = session.user as any;
  if (user.role !== 'ADMIN') {
    throw new Error('Admin access required');
  }
  return user;
}

/**
 * Check if user can access resource based on ownership or admin role
 * @param userId The user ID that owns the resource
 */
export async function canAccessResource(userId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return false;
  }
  const user = session.user as any;
  // Admin can access any resource
  if (user.role === 'ADMIN') {
    return true;
  }
  // Regular users can only access their own resources
  return user.id === userId;
}

/**
 * Server component helper to check permissions
 */
export async function withPermissions(requiredRole?: Role) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { allowed: false, user: null, error: 'Not authenticated' };
  }

  const user = session.user as any;
  if (requiredRole && user.role !== requiredRole) {
    return { allowed: false, user, error: 'Insufficient permissions' };
  }

  return { allowed: true, user, error: null };
}

/**
 * Get current user's allowed workspaces
 */
export async function getUserWorkspaces(): Promise<Workspace[]> {
  const session = await getServerSession(authOptions);
  return session?.user?.workspaces || [];
}

/**
 * Check if current user has access to a specific workspace
 */
export async function hasWorkspaceAccess(
  workspace: Workspace
): Promise<boolean> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return false;
  return session.user.workspaces.includes(workspace);
}

/**
 * Require access to a specific workspace - throws error if not authorized
 */
export async function requireWorkspaceAccess(workspace: Workspace) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error('Authentication required');
  }
  if (!session.user.workspaces.includes(workspace)) {
    throw new Error(`Access denied to workspace: ${workspace}`);
  }
  return session.user;
}

/**
 * Get the user's first available workspace (useful for default selection)
 */
export async function getDefaultWorkspace(): Promise<Workspace | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.workspaces?.length) return null;
  return session.user.workspaces[0];
}
