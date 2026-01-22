'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  IconDots,
  IconPencil,
  IconTrash,
  IconMail,
  IconPhone,
  IconBuilding,
  IconTag,
  IconFile
} from '@tabler/icons-react';
import { deleteClient } from '@/lib/actions/clients';
import { useState, useMemo, useCallback } from 'react';
import { toast } from 'sonner';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { EditClientDialog } from './edit-client-dialog';
import { Input } from '@/components/ui/input';
import { useIsMobile } from '@/hooks/use-mobile';
import { Card, CardContent } from '@/components/ui/card';

type Client = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  tags: string[];
  location: string | null;
  notes: string | null;
  createdAt: Date;
  _count: {
    assets: number;
    emails: number;
  };
};

export function ClientsTable({ clients }: { clients: Client[] }) {
  const [search, setSearch] = useState('');
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);
  const isMobile = useIsMobile();

  const filteredClients = useMemo(
    () =>
      clients.filter(
        (client) =>
          client.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          client.email?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          client.company?.toLowerCase().includes(debouncedSearch.toLowerCase())
      ),
    [clients, debouncedSearch]
  );

  const handleDelete = useCallback(async (id: string) => {
    if (!confirm('Are you sure you want to delete this client?')) return;
    try {
      await deleteClient(id);
      toast.success('Client deleted');
    } catch (error) {
      toast.error('Failed to delete client');
    }
  }, []);

  // Mobile Card View
  const MobileClientCard = ({ client }: { client: Client }) => {
    return (
      <Card className='mb-3'>
        <CardContent className='p-4'>
          <div className='mb-3 flex items-start justify-between'>
            <div className='min-w-0 flex-1'>
              <h3 className='mb-1 truncate text-base font-semibold'>
                {client.name}
              </h3>
              {client.company && (
                <div className='text-muted-foreground mb-2 flex items-center gap-1.5 text-sm'>
                  <IconBuilding className='h-3.5 w-3.5 flex-shrink-0' />
                  <span className='truncate'>{client.company}</span>
                </div>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='icon' className='flex-shrink-0'>
                  <IconDots className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={() => setEditingClient(client)}>
                  <IconPencil className='mr-2 h-4 w-4' />
                  Edit
                </DropdownMenuItem>
                {client.email && (
                  <DropdownMenuItem asChild>
                    <a href={`mailto:${client.email}`}>
                      <IconMail className='mr-2 h-4 w-4' />
                      Send Email
                    </a>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  className='text-destructive'
                  onClick={() => handleDelete(client.id)}
                >
                  <IconTrash className='mr-2 h-4 w-4' />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className='space-y-2.5'>
            {client.email && (
              <div className='flex items-center gap-2'>
                <IconMail className='text-muted-foreground h-3.5 w-3.5 flex-shrink-0' />
                <a
                  href={`mailto:${client.email}`}
                  className='truncate text-sm text-blue-600 hover:underline'
                >
                  {client.email}
                </a>
              </div>
            )}

            {client.phone && (
              <div className='flex items-center gap-2'>
                <IconPhone className='text-muted-foreground h-3.5 w-3.5 flex-shrink-0' />
                <a
                  href={`tel:${client.phone}`}
                  className='text-sm text-blue-600 hover:underline'
                >
                  {client.phone}
                </a>
              </div>
            )}

            {client.tags.length > 0 && (
              <div className='flex items-start gap-2'>
                <IconTag className='text-muted-foreground mt-0.5 h-3.5 w-3.5 flex-shrink-0' />
                <div className='flex flex-1 flex-wrap gap-1'>
                  {client.tags.map((tag) => (
                    <Badge key={tag} variant='secondary' className='text-xs'>
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className='flex items-center gap-2 pt-1'>
              <IconFile className='text-muted-foreground h-3.5 w-3.5 flex-shrink-0' />
              <span className='text-muted-foreground text-sm'>
                {client._count.assets}{' '}
                {client._count.assets === 1 ? 'asset' : 'assets'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className='space-y-4'>
      <Input
        placeholder='Search clients...'
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className='w-full'
      />

      {isMobile ? (
        // Mobile Card Layout
        <div className='space-y-3'>
          {filteredClients.length === 0 ? (
            <Card>
              <CardContent className='text-muted-foreground p-8 text-center'>
                No clients found
              </CardContent>
            </Card>
          ) : (
            filteredClients.map((client) => (
              <MobileClientCard key={client.id} client={client} />
            ))
          )}
        </div>
      ) : (
        // Desktop Table Layout
        <div className='overflow-x-auto rounded-md border'>
          <Table className='min-w-[800px]'>
            <TableHeader>
              <TableRow>
                <TableHead className='min-w-[120px]'>Name</TableHead>
                <TableHead className='min-w-[180px]'>Email</TableHead>
                <TableHead className='min-w-[120px]'>Phone</TableHead>
                <TableHead className='min-w-[120px]'>Company</TableHead>
                <TableHead className='min-w-[150px]'>Tags</TableHead>
                <TableHead className='min-w-[70px]'>Assets</TableHead>
                <TableHead className='w-[70px]'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className='text-muted-foreground text-center'
                  >
                    No clients found
                  </TableCell>
                </TableRow>
              ) : (
                filteredClients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell className='font-medium'>{client.name}</TableCell>
                    <TableCell>{client.email || '-'}</TableCell>
                    <TableCell>{client.phone || '-'}</TableCell>
                    <TableCell>{client.company || '-'}</TableCell>
                    <TableCell>
                      <div className='flex flex-wrap gap-1'>
                        {client.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} variant='secondary'>
                            {tag}
                          </Badge>
                        ))}
                        {client.tags.length > 2 && (
                          <Badge variant='outline'>
                            +{client.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{client._count.assets}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant='ghost' size='icon'>
                            <IconDots className='h-4 w-4' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem
                            onClick={() => setEditingClient(client)}
                          >
                            <IconPencil className='mr-2 h-4 w-4' />
                            Edit
                          </DropdownMenuItem>
                          {client.email && (
                            <DropdownMenuItem asChild>
                              <a href={`mailto:${client.email}`}>
                                <IconMail className='mr-2 h-4 w-4' />
                                Send Email
                              </a>
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            className='text-destructive'
                            onClick={() => handleDelete(client.id)}
                          >
                            <IconTrash className='mr-2 h-4 w-4' />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {editingClient && (
        <EditClientDialog
          client={editingClient}
          open={!!editingClient}
          onOpenChange={(open) => !open && setEditingClient(null)}
        />
      )}
    </div>
  );
}
