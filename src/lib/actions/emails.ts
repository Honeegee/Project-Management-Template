'use server';

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getEmails() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  const emails = await prisma.email.findMany({
    include: {
      client: {
        select: { id: true, name: true }
      },
      sentBy: {
        select: { id: true, name: true, email: true }
      }
    },
    orderBy: { sentAt: 'desc' }
  });

  return emails;
}

export async function createEmail(data: {
  subject: string;
  body: string;
  recipientEmail: string;
  clientId?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');

  // Store the email record
  const email = await prisma.email.create({
    data: {
      subject: data.subject,
      body: data.body,
      recipientEmail: data.recipientEmail,
      clientId: data.clientId,
      sentById: session.user.id
    }
  });

  revalidatePath('/dashboard/emails');
  return email;
}

export async function deleteEmail(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  await prisma.email.delete({
    where: { id }
  });

  revalidatePath('/dashboard/emails');
}
