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
import { Textarea } from '@/components/ui/textarea';
import { updateClient } from '@/lib/actions/clients';
import { toast } from 'sonner';

type Client = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  tags: string[];
  location: string | null;
  notes: string | null;
};

export function EditClientDialog({
  client,
  open,
  onOpenChange
}: {
  client: Client;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const tagsString = formData.get('tags') as string;
    const tags = tagsString
      ? tagsString.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    try {
      await updateClient(client.id, {
        name: formData.get('name') as string,
        email: (formData.get('email') as string) || undefined,
        phone: (formData.get('phone') as string) || undefined,
        company: (formData.get('company') as string) || undefined,
        location: (formData.get('location') as string) || undefined,
        notes: (formData.get('notes') as string) || undefined,
        tags
      });
      toast.success('Client updated');
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to update client');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Edit Client</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='grid gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='name'>Name *</Label>
              <Input id='name' name='name' defaultValue={client.name} required />
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div className='grid gap-2'>
                <Label htmlFor='email'>Email</Label>
                <Input
                  id='email'
                  name='email'
                  type='email'
                  defaultValue={client.email || ''}
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='phone'>Phone</Label>
                <Input id='phone' name='phone' defaultValue={client.phone || ''} />
              </div>
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div className='grid gap-2'>
                <Label htmlFor='company'>Company</Label>
                <Input id='company' name='company' defaultValue={client.company || ''} />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='location'>Location</Label>
                <Input id='location' name='location' defaultValue={client.location || ''} />
              </div>
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='tags'>Tags (comma-separated)</Label>
              <Input
                id='tags'
                name='tags'
                defaultValue={client.tags.join(', ')}
                placeholder='VIP, Active, Priority'
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='notes'>Notes</Label>
              <Textarea id='notes' name='notes' rows={3} defaultValue={client.notes || ''} />
            </div>
          </div>
          <div className='flex justify-end gap-2'>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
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
