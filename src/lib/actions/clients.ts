'use server';

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getClients(search?: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { email: { contains: search, mode: 'insensitive' as const } },
          { company: { contains: search, mode: 'insensitive' as const } }
        ]
      }
    : {};

  const clients = await prisma.client.findMany({
    where,
    include: {
      _count: {
        select: { assets: true, emails: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return clients;
}

export async function getClient(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      assets: true,
      emails: {
        orderBy: { sentAt: 'desc' },
        take: 10
      },
      createdBy: {
        select: { id: true, name: true, email: true }
      }
    }
  });

  return client;
}

export async function createClient(data: {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  location?: string;
  notes?: string;
  tags?: string[];
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');

  const client = await prisma.client.create({
    data: {
      ...data,
      createdById: session.user.id
    }
  });

  revalidatePath('/dashboard/clients');
  return client;
}

export async function updateClient(
  id: string,
  data: {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    location?: string;
    notes?: string;
    tags?: string[];
  }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  const client = await prisma.client.update({
    where: { id },
    data
  });

  revalidatePath('/dashboard/clients');
  return client;
}

export async function deleteClient(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  await prisma.client.delete({
    where: { id }
  });

  revalidatePath('/dashboard/clients');
}
