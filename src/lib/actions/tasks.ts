'use server';

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { TaskStatus, Workspace } from '@prisma/client';
import { requireWorkspaceAccess } from '@/lib/permissions';

export async function getTasks(workspace?: Workspace) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  // If workspace specified, validate access
  if (workspace) {
    await requireWorkspaceAccess(workspace);
  }

  // Filter tasks by user's allowed workspaces
  const allowedWorkspaces = session.user.workspaces;
  const where = workspace
    ? { workspace }
    : { workspace: { in: allowedWorkspaces } };

  const tasks = await prisma.task.findMany({
    where,
    include: {
      assignee: {
        select: { id: true, name: true, email: true }
      },
      createdBy: {
        select: { id: true, name: true, email: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return tasks;
}

export async function getTasksByWorkspace(workspace: Workspace) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  // Validate user has access to this workspace
  await requireWorkspaceAccess(workspace);

  const tasks = await prisma.task.findMany({
    where: { workspace },
    include: {
      assignee: {
        select: { id: true, name: true, email: true }
      },
      createdBy: {
        select: { id: true, name: true, email: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  return tasks;
}

export async function getAllUsers() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true
    },
    orderBy: { name: 'asc' }
  });

  return users;
}

export async function createTask(data: {
  title: string;
  description?: string;
  workspace: Workspace;
  dueDate?: Date;
  assigneeId?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');

  // Validate user has access to this workspace
  await requireWorkspaceAccess(data.workspace);

  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      workspace: data.workspace,
      dueDate: data.dueDate,
      assigneeId: data.assigneeId || null,
      createdById: session.user.id,
      status: 'TODO'
    },
    include: {
      assignee: {
        select: { id: true, name: true, email: true }
      },
      createdBy: {
        select: { id: true, name: true, email: true }
      }
    }
  });

  revalidatePath('/dashboard/kanban');
  return task;
}

export async function updateTask(
  id: string,
  data: {
    title?: string;
    description?: string;
    status?: TaskStatus;
    workspace?: Workspace;
    dueDate?: Date | null;
    assigneeId?: string | null;
  }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  // Get existing task to validate workspace access
  const existingTask = await prisma.task.findUnique({
    where: { id },
    select: { workspace: true }
  });

  if (!existingTask) {
    throw new Error('Task not found');
  }

  // Validate user has access to the task's current workspace
  await requireWorkspaceAccess(existingTask.workspace);

  // If changing workspace, validate access to new workspace
  if (data.workspace && data.workspace !== existingTask.workspace) {
    await requireWorkspaceAccess(data.workspace);
  }

  const task = await prisma.task.update({
    where: { id },
    data,
    include: {
      assignee: {
        select: { id: true, name: true, email: true }
      },
      createdBy: {
        select: { id: true, name: true, email: true }
      }
    }
  });

  revalidatePath('/dashboard/kanban');
  return task;
}

export async function updateTaskStatus(
  id: string,
  status: TaskStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return { success: false, error: 'Unauthorized' };
    }

    // First get the task to know its workspace
    const existingTask = await prisma.task.findUnique({
      where: { id },
      select: { workspace: true }
    });

    if (!existingTask) {
      return { success: false, error: 'Task not found' };
    }

    // Validate user has access to this workspace
    if (!session.user.workspaces.includes(existingTask.workspace)) {
      return { success: false, error: 'Access denied to this workspace' };
    }

    await prisma.task.update({
      where: { id },
      data: { status }
    });

    // Revalidate with workspace query parameter
    revalidatePath(`/dashboard/kanban?workspace=${existingTask.workspace}`);
    revalidatePath('/dashboard/kanban');

    return { success: true };
  } catch (error) {
    console.error('Failed to update task status:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export async function deleteTask(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error('Unauthorized');

  // Get task to validate workspace access
  const existingTask = await prisma.task.findUnique({
    where: { id },
    select: { workspace: true }
  });

  if (!existingTask) {
    throw new Error('Task not found');
  }

  // Validate user has access to this workspace
  await requireWorkspaceAccess(existingTask.workspace);

  await prisma.task.delete({
    where: { id }
  });

  revalidatePath('/dashboard/kanban');
}
