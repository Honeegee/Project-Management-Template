'use server';

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { Workspace } from '@prisma/client';
import { requireWorkspaceAccess } from '@/lib/permissions';

export async function getCalendarEvents(
  startDate?: Date,
  endDate?: Date,
  workspace?: Workspace
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  // If workspace specified, validate access
  if (workspace) {
    await requireWorkspaceAccess(workspace);
  }

  const where: any = {};

  if (startDate && endDate) {
    where.startTime = {
      gte: startDate,
      lte: endDate
    };
  }

  // Filter by user's allowed workspaces
  const allowedWorkspaces = session.user.workspaces;
  if (workspace) {
    where.workspace = workspace;
  } else {
    where.workspace = { in: allowedWorkspaces };
  }

  const events = await prisma.calendarEvent.findMany({
    where,
    orderBy: { startTime: 'asc' }
  });

  return events;
}

export async function getTodayEvents(workspace?: Workspace) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  // If workspace specified, validate access
  if (workspace) {
    await requireWorkspaceAccess(workspace);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Filter by user's allowed workspaces
  const allowedWorkspaces = session.user.workspaces;
  const where: any = {
    startTime: {
      gte: today,
      lt: tomorrow
    }
  };

  if (workspace) {
    where.workspace = workspace;
  } else {
    where.workspace = { in: allowedWorkspaces };
  }

  const events = await prisma.calendarEvent.findMany({
    where,
    orderBy: { startTime: 'asc' }
  });

  return events;
}

export async function createCalendarEvent(data: {
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  meetingUrl?: string;
  allDay?: boolean;
  workspace?: Workspace;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  // Determine workspace (default to first allowed workspace if not specified)
  const workspace = data.workspace || session.user.workspaces[0] || 'LVS';

  // Validate user has access to this workspace
  await requireWorkspaceAccess(workspace);

  const event = await prisma.calendarEvent.create({
    data: {
      title: data.title,
      description: data.description,
      startTime: data.startTime,
      endTime: data.endTime,
      location: data.location,
      meetingUrl: data.meetingUrl,
      allDay: data.allDay || false,
      workspace
    }
  });

  revalidatePath('/dashboard/calendar');
  return event;
}

export async function updateCalendarEvent(
  id: string,
  data: {
    title?: string;
    description?: string;
    startTime?: Date;
    endTime?: Date;
    location?: string;
    meetingUrl?: string;
    allDay?: boolean;
    workspace?: Workspace;
  }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  // Get existing event to validate workspace access
  const existingEvent = await prisma.calendarEvent.findUnique({
    where: { id },
    select: { workspace: true }
  });

  if (!existingEvent) {
    throw new Error('Event not found');
  }

  // Validate user has access to the event's current workspace
  await requireWorkspaceAccess(existingEvent.workspace);

  // If changing workspace, validate access to new workspace
  if (data.workspace && data.workspace !== existingEvent.workspace) {
    await requireWorkspaceAccess(data.workspace);
  }

  const event = await prisma.calendarEvent.update({
    where: { id },
    data
  });

  revalidatePath('/dashboard/calendar');
  return event;
}

export async function deleteCalendarEvent(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  // Get event to validate workspace access
  const existingEvent = await prisma.calendarEvent.findUnique({
    where: { id },
    select: { workspace: true }
  });

  if (!existingEvent) {
    throw new Error('Event not found');
  }

  // Validate user has access to this workspace
  await requireWorkspaceAccess(existingEvent.workspace);

  await prisma.calendarEvent.delete({
    where: { id }
  });

  revalidatePath('/dashboard/calendar');
}
