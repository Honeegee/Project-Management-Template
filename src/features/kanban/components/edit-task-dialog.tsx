'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { updateTask } from '@/lib/actions/tasks';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { TaskWithRelations } from './task-card';

interface User {
  id: string;
  name: string | null;
  email: string;
}

interface EditTaskDialogProps {
  task: TaskWithRelations;
  users: User[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditTaskDialog({ task, users, open, onOpenChange }: EditTaskDialogProps) {
  const [loading, setLoading] = useState(false);
  const [assigneeId, setAssigneeId] = useState<string>(task.assignee?.id || 'unassigned');
  const [status, setStatus] = useState<string>(task.status);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const dueDateStr = formData.get('dueDate') as string;

    try {
      await updateTask(task.id, {
        title,
        description: description || undefined,
        status: status as 'TODO' | 'IN_PROGRESS' | 'DONE',
        dueDate: dueDateStr ? new Date(dueDateStr) : null,
        assigneeId: assigneeId && assigneeId !== 'unassigned' ? assigneeId : null
      });

      toast.success('Task updated');
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>
            Update task details
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='title'>Title *</Label>
            <Input
              id='title'
              name='title'
              defaultValue={task.title}
              required
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='description'>Description</Label>
            <Textarea
              id='description'
              name='description'
              defaultValue={task.description || ''}
              rows={3}
            />
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <Label htmlFor='status'>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='TODO'>To Do</SelectItem>
                  <SelectItem value='IN_PROGRESS'>In Progress</SelectItem>
                  <SelectItem value='DONE'>Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='assignee'>Assign To</Label>
              <Select value={assigneeId} onValueChange={setAssigneeId}>
                <SelectTrigger>
                  <SelectValue placeholder='Select member' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='unassigned'>Unassigned</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name || user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='dueDate'>Due Date</Label>
            <Input
              id='dueDate'
              name='dueDate'
              type='date'
              defaultValue={task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : ''}
            />
          </div>

          <div className='text-xs text-muted-foreground'>
            Created by {task.createdBy.name || task.createdBy.email} on{' '}
            {format(new Date(task.createdAt), 'MMM d, yyyy')}
          </div>

          <DialogFooter>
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
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
