'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Role, Workspace } from '@prisma/client';
import { updateUser } from '@/lib/actions/users';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

type User = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  workspaces?: Workspace[] | null;
  active?: boolean | null;
};

export function EditUserDialog({
  user,
  open,
  onOpenChange
}: {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [selectedWorkspaces, setSelectedWorkspaces] = useState<Workspace[]>(
    user.workspaces || [Workspace.LVS, Workspace.PILILOKAL]
  );

  // Parse name into first and last name
  const parseName = (name: string | null) => {
    if (!name) return { firstName: '', lastName: '' };
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return { firstName: parts[0], lastName: '' };
    const firstName = parts[0];
    const lastName = parts.slice(1).join(' ');
    return { firstName, lastName };
  };

  const { firstName, lastName } = parseName(user.name);

  const toggleWorkspace = (workspace: Workspace) => {
    setSelectedWorkspaces((prev) =>
      prev.includes(workspace)
        ? prev.filter((w) => w !== workspace)
        : [...prev, workspace]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const email = formData.get('email') as string;
    const role = formData.get('role') as Role;

    try {
      await updateUser(user.id, {
        firstName,
        lastName,
        email,
        role,
        workspaces: selectedWorkspaces
      });

      toast.success('User updated successfully');
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='grid gap-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div className='grid gap-2'>
                <Label htmlFor='firstName'>First Name *</Label>
                <Input
                  id='firstName'
                  name='firstName'
                  defaultValue={firstName}
                  required
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='lastName'>Last Name *</Label>
                <Input
                  id='lastName'
                  name='lastName'
                  defaultValue={lastName}
                  required
                />
              </div>
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='email'>Email *</Label>
              <Input
                id='email'
                name='email'
                type='email'
                defaultValue={user.email}
                required
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='role'>Role</Label>
              <Select name='role' defaultValue={user.role}>
                <SelectTrigger>
                  <SelectValue placeholder='Select role' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='ADMIN'>Admin</SelectItem>
                  <SelectItem value='REGULAR'>Regular</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className='grid gap-2'>
              <Label>Workspace Access</Label>
              <div className='flex flex-col gap-2'>
                <div className='flex items-center gap-2'>
                  <Checkbox
                    id='workspace-lvs'
                    checked={selectedWorkspaces.includes(Workspace.LVS)}
                    onCheckedChange={() => toggleWorkspace(Workspace.LVS)}
                  />
                  <Label
                    htmlFor='workspace-lvs'
                    className='cursor-pointer font-normal'
                  >
                    LVS
                  </Label>
                </div>
                <div className='flex items-center gap-2'>
                  <Checkbox
                    id='workspace-pililokal'
                    checked={selectedWorkspaces.includes(Workspace.PILILOKAL)}
                    onCheckedChange={() => toggleWorkspace(Workspace.PILILOKAL)}
                  />
                  <Label
                    htmlFor='workspace-pililokal'
                    className='cursor-pointer font-normal'
                  >
                    PILILOKAL
                  </Label>
                </div>
              </div>
            </div>
          </div>
          <div className='flex justify-end gap-2'>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
