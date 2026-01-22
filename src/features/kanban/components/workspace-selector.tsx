'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Workspace } from '@prisma/client';
import { useSidebar } from '@/components/ui/sidebar';
import { IconBriefcase } from '@tabler/icons-react';

const WORKSPACE_LABELS: Record<Workspace, string> = {
  LVS: 'LvS Marketing',
  PILILOKAL: 'PiliLokal'
};

const WORKSPACE_ICONS: Record<Workspace, string> = {
  LVS: 'L',
  PILILOKAL: 'P'
};

interface WorkspaceSelectorProps {
  currentWorkspace: 'LVS' | 'PILILOKAL';
}

export function WorkspaceSelector({
  currentWorkspace
}: WorkspaceSelectorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const { state } = useSidebar();

  const isCollapsed = state === 'collapsed';
  const allowedWorkspaces = session?.user?.workspaces || [];

  const handleWorkspaceChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('workspace', value);
    router.push(`/dashboard/kanban?${params.toString()}`);
  };

  // If user has no workspaces assigned, show a message
  if (allowedWorkspaces.length === 0) {
    if (isCollapsed) {
      return (
        <div className='flex w-full items-center justify-center py-2'>
          <div className='bg-sidebar-accent/50 flex h-8 w-8 items-center justify-center rounded-md'>
            <IconBriefcase className='text-muted-foreground h-4 w-4' />
          </div>
        </div>
      );
    }

    return (
      <div className='w-full space-y-1'>
        <span className='text-sidebar-foreground/60 px-1 text-xs'>
          Workspace
        </span>
        <div className='text-muted-foreground px-1 text-sm'>No access</div>
      </div>
    );
  }

  // If user only has access to one workspace
  if (allowedWorkspaces.length === 1) {
    if (isCollapsed) {
      return (
        <div className='flex w-full items-center justify-center py-2'>
          <div className='bg-sidebar-accent text-sidebar-foreground flex h-8 w-8 items-center justify-center rounded-md font-semibold'>
            {WORKSPACE_ICONS[allowedWorkspaces[0]]}
          </div>
        </div>
      );
    }

    return (
      <div className='w-full space-y-1'>
        <span className='text-sidebar-foreground/60 px-1 text-xs'>
          Workspace
        </span>
        <div className='text-sidebar-foreground px-1 py-2 text-sm'>
          {WORKSPACE_LABELS[allowedWorkspaces[0]]}
        </div>
      </div>
    );
  }

  // User has access to multiple workspaces - show selector
  if (isCollapsed) {
    return (
      <div className='flex w-full items-center justify-center py-2'>
        <Select value={currentWorkspace} onValueChange={handleWorkspaceChange}>
          <SelectTrigger className='bg-sidebar-accent border-sidebar-border text-sidebar-foreground flex h-8 w-8 items-center justify-center p-0'>
            <span className='text-sm font-semibold'>
              {WORKSPACE_ICONS[currentWorkspace]}
            </span>
          </SelectTrigger>
          <SelectContent>
            {allowedWorkspaces.map((workspace) => (
              <SelectItem key={workspace} value={workspace}>
                {WORKSPACE_LABELS[workspace]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className='w-full space-y-1'>
      <span className='text-sidebar-foreground/60 px-1 text-xs'>Workspace</span>
      <Select value={currentWorkspace} onValueChange={handleWorkspaceChange}>
        <SelectTrigger className='bg-sidebar-accent/50 border-sidebar-border text-sidebar-foreground w-full'>
          <SelectValue placeholder='Select workspace' />
        </SelectTrigger>
        <SelectContent>
          {allowedWorkspaces.map((workspace) => (
            <SelectItem key={workspace} value={workspace}>
              {WORKSPACE_LABELS[workspace]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
