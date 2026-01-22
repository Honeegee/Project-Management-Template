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
  IconShield,
  IconUser,
  IconUserOff,
  IconUserCheck,
  IconMail,
  IconBriefcase
} from '@tabler/icons-react';
import {
  deleteUser,
  updateUserRole,
  deactivateUser,
  activateUser
} from '@/lib/actions/users';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { EditUserDialog } from '.';
import { Input } from '@/components/ui/input';
import { Role, Workspace } from '@prisma/client';
import { useIsMobile } from '@/hooks/use-mobile';
import { Card, CardContent } from '@/components/ui/card';

type UserData = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  workspaces: Workspace[];
  active: boolean | null;
  createdAt: Date;
};

export function UsersTable({ users }: { users: UserData[] }) {
  const [search, setSearch] = useState('');
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [mounted, setMounted] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredUsers = users.filter((user) => {
    if (!search) return true;

    const searchLower = search.toLowerCase();
    const emailMatch = user.email.toLowerCase().includes(searchLower);
    const nameMatch = (user.name?.toLowerCase() || '').includes(searchLower);

    // Also search by first and last names separately
    const { firstName, lastName } = parseName(user.name);
    const firstNameMatch = firstName.toLowerCase().includes(searchLower);
    const lastNameMatch = lastName.toLowerCase().includes(searchLower);

    return emailMatch || nameMatch || firstNameMatch || lastNameMatch;
  });

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await deleteUser(id);
      toast.success('User deleted');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete user');
    }
  };

  const handleRoleChange = async (userId: string, newRole: Role) => {
    try {
      await updateUserRole(userId, newRole);
      toast.success(`User role updated to ${newRole}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user role');
    }
  };

  const handleDeactivate = async (userId: string) => {
    if (!confirm('Are you sure you want to deactivate this user?')) return;
    try {
      await deactivateUser(userId);
      toast.success('User deactivated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to deactivate user');
    }
  };

  const handleActivate = async (userId: string) => {
    if (!confirm('Are you sure you want to activate this user?')) return;
    try {
      await activateUser(userId);
      toast.success('User activated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to activate user');
    }
  };

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case 'ADMIN':
        return (
          <Badge variant='default' className='bg-purple-600'>
            <IconShield className='mr-1 h-3 w-3' />
            Admin
          </Badge>
        );
      case 'REGULAR':
        return (
          <Badge variant='secondary'>
            <IconUser className='mr-1 h-3 w-3' />
            Regular
          </Badge>
        );
      default:
        return <Badge variant='outline'>{role}</Badge>;
    }
  };

  const getStatusBadge = (active: boolean = true) => {
    if (active) {
      return (
        <Badge
          variant='outline'
          className='border-green-200 bg-green-50 text-green-700'
        >
          <IconUserCheck className='mr-1 h-3 w-3' />
          Active
        </Badge>
      );
    } else {
      return (
        <Badge
          variant='outline'
          className='border-amber-200 bg-amber-50 text-amber-700'
        >
          <IconUserOff className='mr-1 h-3 w-3' />
          Inactive
        </Badge>
      );
    }
  };

  // Helper function to parse name into first and last name
  const parseName = (name: string | null) => {
    if (!name) return { firstName: '-', lastName: '-' };

    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) {
      return { firstName: parts[0], lastName: '-' };
    }

    const firstName = parts[0];
    const lastName = parts.slice(1).join(' ');
    return { firstName, lastName };
  };

  // Helper function to format workspace status
  const getWorkspaceStatus = (workspaces?: Workspace[]) => {
    if (!workspaces || workspaces.length === 0) return 'No access';
    if (workspaces.length === 2) return 'Both';
    return workspaces.join(', ');
  };

  if (!mounted) {
    return (
      <div className='space-y-4'>
        <div className='bg-muted h-9 w-full max-w-sm rounded-md' />
        <div className='rounded-md border'>
          <div className='bg-muted h-64 w-full animate-pulse rounded-md' />
        </div>
      </div>
    );
  }

  // Mobile Card View
  const MobileUserCard = ({ user }: { user: UserData }) => {
    const { firstName, lastName } = parseName(user.name);

    return (
      <Card className='mb-3'>
        <CardContent className='p-4'>
          <div className='mb-3 flex items-start justify-between'>
            <div className='min-w-0 flex-1'>
              <div className='mb-1 flex items-center gap-2'>
                <h3 className='truncate text-base font-semibold'>
                  {firstName} {lastName}
                </h3>
              </div>
              <div className='text-muted-foreground mb-2 flex items-center gap-1.5 text-sm'>
                <IconMail className='h-3.5 w-3.5 flex-shrink-0' />
                <span className='truncate'>{user.email}</span>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='icon' className='flex-shrink-0'>
                  <IconDots className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={() => setEditingUser(user)}>
                  <IconPencil className='mr-2 h-4 w-4' />
                  Edit
                </DropdownMenuItem>
                {user.role === 'REGULAR' ? (
                  <DropdownMenuItem
                    onClick={() => handleRoleChange(user.id, 'ADMIN')}
                  >
                    <IconShield className='mr-2 h-4 w-4' />
                    Make Admin
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onClick={() => handleRoleChange(user.id, 'REGULAR')}
                  >
                    <IconUser className='mr-2 h-4 w-4' />
                    Make Regular
                  </DropdownMenuItem>
                )}
                {user.active !== false ? (
                  <DropdownMenuItem
                    onClick={() => handleDeactivate(user.id)}
                    className='text-amber-600'
                  >
                    <IconUserOff className='mr-2 h-4 w-4' />
                    Deactivate
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onClick={() => handleActivate(user.id)}
                    className='text-green-600'
                  >
                    <IconUserCheck className='mr-2 h-4 w-4' />
                    Activate
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  className='text-destructive'
                  onClick={() => handleDelete(user.id)}
                >
                  <IconTrash className='mr-2 h-4 w-4' />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className='grid grid-cols-2 gap-3'>
            <div>
              <p className='text-muted-foreground mb-1 text-xs'>Role</p>
              {getRoleBadge(user.role)}
            </div>
            <div>
              <p className='text-muted-foreground mb-1 text-xs'>Status</p>
              {getStatusBadge(user.active ?? true)}
            </div>
            <div className='col-span-2'>
              <p className='text-muted-foreground mb-1 flex items-center gap-1 text-xs'>
                <IconBriefcase className='h-3 w-3' />
                Workspace
              </p>
              <p className='text-sm font-medium'>
                {getWorkspaceStatus(user.workspaces)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className='space-y-4'>
      <Input
        placeholder='Search users by name or email...'
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className='w-full'
      />

      {isMobile ? (
        // Mobile Card Layout
        <div className='space-y-3'>
          {filteredUsers.length === 0 ? (
            <Card>
              <CardContent className='text-muted-foreground p-8 text-center'>
                No users found
              </CardContent>
            </Card>
          ) : (
            filteredUsers.map((user) => (
              <MobileUserCard key={user.id} user={user} />
            ))
          )}
        </div>
      ) : (
        // Desktop Table Layout
        <div className='overflow-x-auto rounded-md border'>
          <Table className='min-w-[700px]'>
            <TableHeader>
              <TableRow>
                <TableHead className='min-w-[180px]'>Email</TableHead>
                <TableHead className='min-w-[100px]'>Last Name</TableHead>
                <TableHead className='min-w-[100px]'>First Name</TableHead>
                <TableHead className='min-w-[90px]'>Role</TableHead>
                <TableHead className='min-w-[100px]'>Workspace</TableHead>
                <TableHead className='min-w-[90px]'>Status</TableHead>
                <TableHead className='w-[70px]'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className='text-muted-foreground text-center'
                  >
                    No users found
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => {
                  const { firstName, lastName } = parseName(user.name);
                  return (
                    <TableRow key={user.id}>
                      <TableCell className='font-medium'>
                        {user.email}
                      </TableCell>
                      <TableCell>{lastName}</TableCell>
                      <TableCell>{firstName}</TableCell>
                      <TableCell>{getRoleBadge(user.role)}</TableCell>
                      <TableCell>
                        {getWorkspaceStatus(user.workspaces)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(user.active ?? true)}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant='ghost' size='icon'>
                              <IconDots className='h-4 w-4' />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align='end'>
                            <DropdownMenuItem
                              onClick={() => setEditingUser(user)}
                            >
                              <IconPencil className='mr-2 h-4 w-4' />
                              Edit
                            </DropdownMenuItem>
                            {user.role === 'REGULAR' ? (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleRoleChange(user.id, 'ADMIN')
                                }
                              >
                                <IconShield className='mr-2 h-4 w-4' />
                                Make Admin
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleRoleChange(user.id, 'REGULAR')
                                }
                              >
                                <IconUser className='mr-2 h-4 w-4' />
                                Make Regular
                              </DropdownMenuItem>
                            )}
                            {user.active !== false ? (
                              <DropdownMenuItem
                                onClick={() => handleDeactivate(user.id)}
                                className='text-amber-600'
                              >
                                <IconUserOff className='mr-2 h-4 w-4' />
                                Deactivate
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => handleActivate(user.id)}
                                className='text-green-600'
                              >
                                <IconUserCheck className='mr-2 h-4 w-4' />
                                Activate
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              className='text-destructive'
                              onClick={() => handleDelete(user.id)}
                            >
                              <IconTrash className='mr-2 h-4 w-4' />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {editingUser && (
        <EditUserDialog
          user={editingUser}
          open={!!editingUser}
          onOpenChange={(open: boolean) => !open && setEditingUser(null)}
        />
      )}
    </div>
  );
}
