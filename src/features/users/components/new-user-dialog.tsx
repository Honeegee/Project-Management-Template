'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { createUser } from '@/lib/actions/users';
import { Role, Workspace } from '@prisma/client';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

export function NewUserDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [selectedWorkspaces, setSelectedWorkspaces] = useState<Workspace[]>([
    Workspace.LVS,
    Workspace.PILILOKAL
  ]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      await createUser({
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string,
        email: formData.get('email') as string,
        password: formData.get('password') as string,
        role: (formData.get('role') as Role) || 'REGULAR',
        workspaces: selectedWorkspaces
      });
      toast.success('User created successfully');
      setOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const toggleWorkspace = (workspace: Workspace) => {
    setSelectedWorkspaces((prev) =>
      prev.includes(workspace)
        ? prev.filter((w) => w !== workspace)
        : [...prev, workspace]
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Create New User</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='grid gap-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div className='grid gap-2'>
                <Label htmlFor='firstName'>First Name *</Label>
                <Input
                  id='firstName'
                  name='firstName'
                  placeholder='John'
                  required
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='lastName'>Last Name *</Label>
                <Input
                  id='lastName'
                  name='lastName'
                  placeholder='Doe'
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
                placeholder='john@example.com'
                required
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='password'>Password *</Label>
              <Input
                id='password'
                name='password'
                type='password'
                placeholder='••••••••'
                required
                minLength={6}
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='role'>Role</Label>
              <Select name='role' defaultValue='REGULAR'>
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
              <Label>Workspaces</Label>
              <div className='flex flex-col gap-2'>
                <div className='flex items-center gap-2'>
                  <Checkbox
                    id='workspace-lvs'
                    checked={selectedWorkspaces.includes(Workspace.LVS)}
                    onCheckedChange={() => toggleWorkspace(Workspace.LVS)}
                  />
                  <Label htmlFor='workspace-lvs' className='cursor-pointer'>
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
                    className='cursor-pointer'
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
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={loading}>
              {loading ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
