'use server';

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

// Admin check for write operations
async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');
  if (session.user.role !== 'ADMIN') throw new Error('Admin access required');
  return session;
}

export async function getAssets(search?: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } }
        ]
      }
    : {};

  const assets = await prisma.asset.findMany({
    where,
    include: {
      client: {
        select: { id: true, name: true }
      },
      createdBy: {
        select: { id: true, name: true, email: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return assets;
}

export async function getAsset(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      client: true,
      createdBy: {
        select: { id: true, name: true, email: true }
      }
    }
  });

  return asset;
}

export async function createAsset(data: {
  name: string;
  description?: string;
  fileUrl: string;
  fileType?: string;
  clientId?: string;
}) {
  const session = await requireAdmin();

  const asset = await prisma.asset.create({
    data: {
      ...data,
      createdById: session.user.id
    }
  });

  revalidatePath('/dashboard/assets');
  return asset;
}

export async function updateAsset(
  id: string,
  data: {
    name?: string;
    description?: string;
    fileUrl?: string;
    fileType?: string;
    clientId?: string | null;
  }
) {
  await requireAdmin();

  const asset = await prisma.asset.update({
    where: { id },
    data
  });

  revalidatePath('/dashboard/assets');
  return asset;
}

export async function deleteAsset(id: string) {
  await requireAdmin();

  await prisma.asset.delete({
    where: { id }
  });

  revalidatePath('/dashboard/assets');
}
