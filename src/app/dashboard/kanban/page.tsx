import { getTasks, getAllUsers } from '@/lib/actions/tasks';
import PageContainer from '@/components/layout/page-container';
import { KanbanBoard } from '@/features/kanban/components/kanban-board';
import { NewTaskDialog } from '@/features/kanban/components/new-task-dialog';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Workspace } from '@prisma/client';

export const revalidate = 300; // Revalidate every 5 minutes (ISR)

export const metadata = {
  title: 'Dashboard : Kanban'
};

interface KanbanPageProps {
  searchParams: Promise<{ workspace?: string }>;
}

export default async function KanbanPage({ searchParams }: KanbanPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/auth/sign-in');
  }

  const allowedWorkspaces = session.user.workspaces || [];

  // If user has no workspaces assigned, show empty state
  if (allowedWorkspaces.length === 0) {
    return (
      <PageContainer
        scrollable={false}
        pageTitle='Kanban Board'
        pageDescription='Manage your tasks'
      >
        <div className='flex h-[50vh] items-center justify-center'>
          <div className='text-center'>
            <h2 className='text-lg font-semibold'>No Workspace Access</h2>
            <p className='text-muted-foreground'>
              You don't have access to any workspaces. Please contact an
              administrator.
            </p>
          </div>
        </div>
      </PageContainer>
    );
  }

  const params = await searchParams;
  let requestedWorkspace = params.workspace as Workspace | undefined;

  // Validate workspace access - redirect to first allowed workspace if unauthorized
  if (!requestedWorkspace || !allowedWorkspaces.includes(requestedWorkspace)) {
    redirect(`/dashboard/kanban?workspace=${allowedWorkspaces[0]}`);
  }

  const workspace = requestedWorkspace;

  const [tasks, users] = await Promise.all([
    getTasks(workspace),
    getAllUsers()
  ]);

  return (
    <PageContainer
      scrollable={false}
      pageTitle='Kanban Board'
      pageDescription='Manage your tasks'
      pageHeaderAction={
        <div className='flex items-center gap-2'>
          <NewTaskDialog workspace={workspace} users={users} />
        </div>
      }
    >
      <KanbanBoard tasks={tasks} users={users} workspace={workspace} />
    </PageContainer>
  );
}
