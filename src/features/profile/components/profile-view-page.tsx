'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  getCurrentUser,
  updateProfile,
  changePassword
} from '@/lib/actions/users';
import {
  IconPencil,
  IconKey,
  IconCheck,
  IconX,
  IconMail,
  IconUser,
  IconCalendar,
  IconShield,
  IconUserCheck,
  IconUserOff,
  IconBuilding
} from '@tabler/icons-react';
import { format } from 'date-fns';
import { Workspace } from '@prisma/client';

type UserData = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  active: boolean | null;
  createdAt: Date;
  updatedAt: Date;
  workspaces: Workspace[];
  image: string | null;
  emailVerified: Date | null;
};

export default function ProfileViewPage() {
  const { data: session, update } = useSession();
  const [isEditingName, setIsEditingName] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [name, setName] = useState(session?.user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    async function fetchUserData() {
      if (!session?.user?.id) return;
      try {
        const data = await getCurrentUser();
        setUserData(data as UserData);
        setName(data.name || '');
      } catch (err) {
        console.error('Failed to fetch user data:', err);
      } finally {
        setLoadingData(false);
      }
    }
    fetchUserData();
  }, [session]);

  if (!session?.user || loadingData) {
    return (
      <div className='w-full px-4 py-8'>
        <Card className='mx-auto max-w-4xl'>
          <CardHeader className='pb-4'>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Loading user information...</CardDescription>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='bg-muted h-64 animate-pulse rounded-lg'></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = session.user.name
    ? session.user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : session.user.email?.charAt(0).toUpperCase() || 'U';

  // Helper functions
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

  const getWorkspaceStatus = (workspaces?: Workspace[]) => {
    if (!workspaces || workspaces.length === 0) return 'No access';
    if (workspaces.length === 2) return 'Both';
    return workspaces.join(', ');
  };

  const getStatusBadge = (active: boolean = true) => {
    if (active) {
      return (
        <Badge
          variant='outline'
          className='border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-400'
        >
          <IconUserCheck className='mr-1 h-3 w-3' />
          Active
        </Badge>
      );
    } else {
      return (
        <Badge
          variant='outline'
          className='border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-400'
        >
          <IconUserOff className='mr-1 h-3 w-3' />
          Inactive
        </Badge>
      );
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return (
          <Badge
            variant='default'
            className='bg-purple-600 hover:bg-purple-700'
          >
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

  const { firstName, lastName } = parseName(session.user.name || null);

  const handleUpdateName = async () => {
    if (!name.trim()) {
      setError('Name cannot be empty');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await updateProfile({ name: name.trim() });
      await update({ name: name.trim() });
      setSuccess('Name updated successfully');
      setIsEditingName(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update name');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    setError('');
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('All password fields are required');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setSuccess('Password changed successfully');
      setIsChangingPassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to change password'
      );
    } finally {
      setLoading(false);
    }
  };

  const cancelEditName = () => {
    setIsEditingName(false);
    setName(session.user.name || '');
    setError('');
  };

  const cancelChangePassword = () => {
    setIsChangingPassword(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
  };

  return (
    <div className='w-full px-4 py-8'>
      {/* Alert Messages */}
      {success && (
        <div className='mb-6 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-400'>
          <IconCheck className='h-5 w-5 flex-shrink-0' />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className='mb-6 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-400'>
          <IconX className='h-5 w-5 flex-shrink-0' />
          <span>{error}</span>
        </div>
      )}

      {/* Single Profile Card */}
      <Card className='mx-auto max-w-4xl'>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Manage your account information</CardDescription>
        </CardHeader>
        <CardContent className='space-y-8'>
          {/* Profile Header */}
          <div className='flex items-start gap-6'>
            <Avatar className='h-20 w-20'>
              <AvatarFallback className='bg-primary text-primary-foreground text-2xl'>
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className='flex-1 space-y-3'>
              <div>
                <h3 className='text-xl font-semibold'>
                  {session.user.name || 'User'}
                </h3>
                <p className='text-muted-foreground text-sm'>
                  {session.user.email}
                </p>
              </div>
              <div className='flex flex-wrap gap-2'>
                {getRoleBadge(session.user.role)}
                {userData && getStatusBadge(userData.active ?? true)}
              </div>
            </div>
          </div>

          <Separator />

          {/* Information Grid */}
          <div className='grid gap-x-8 gap-y-6 sm:grid-cols-2'>
            <div>
              <Label className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                First Name
              </Label>
              <p className='mt-1 text-base font-medium'>{firstName}</p>
            </div>
            <div>
              <Label className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                Last Name
              </Label>
              <p className='mt-1 text-base font-medium'>{lastName}</p>
            </div>
            <div>
              <Label className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                Email Address
              </Label>
              <p className='mt-1 truncate text-base font-medium'>
                {session.user.email}
              </p>
            </div>
            <div>
              <Label className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                Workspace Access
              </Label>
              <p className='mt-1 text-base font-medium'>
                {userData
                  ? getWorkspaceStatus(userData.workspaces)
                  : 'Loading...'}
              </p>
            </div>
            <div>
              <Label className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                Member Since
              </Label>
              <p className='mt-1 text-base font-medium'>
                {userData
                  ? format(new Date(userData.createdAt), 'MMM dd, yyyy')
                  : 'Loading...'}
              </p>
            </div>
            <div>
              <Label className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
                Last Updated
              </Label>
              <p className='mt-1 text-base font-medium'>
                {userData
                  ? format(new Date(userData.updatedAt), 'MMM dd, yyyy')
                  : 'Loading...'}
              </p>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className='flex flex-wrap gap-3'>
            <Button variant='default' onClick={() => setIsEditingName(true)}>
              <IconPencil className='mr-2 h-4 w-4' />
              Edit Display Name
            </Button>
            <Button
              variant='outline'
              onClick={() => setIsChangingPassword(true)}
            >
              <IconKey className='mr-2 h-4 w-4' />
              Change Password
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Edit Name Modal */}
      {isEditingName && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm'>
          <Card className='w-full max-w-md'>
            <CardHeader>
              <CardTitle>Edit Display Name</CardTitle>
              <CardDescription>
                Update your name as it appears to others
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='displayName'>Display Name</Label>
                <Input
                  id='displayName'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder='Enter your name'
                  className='w-full'
                />
              </div>
              <div className='flex justify-end gap-2'>
                <Button
                  variant='outline'
                  onClick={cancelEditName}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button onClick={handleUpdateName} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Change Password Modal */}
      {isChangingPassword && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm'>
          <Card className='w-full max-w-md'>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Update your account password</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='currentPassword'>Current Password</Label>
                <Input
                  id='currentPassword'
                  type='password'
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder='Enter current password'
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='newPassword'>New Password</Label>
                <Input
                  id='newPassword'
                  type='password'
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder='Enter new password'
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='confirmPassword'>Confirm New Password</Label>
                <Input
                  id='confirmPassword'
                  type='password'
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder='Confirm new password'
                />
              </div>
              <div className='flex justify-end gap-2'>
                <Button
                  variant='outline'
                  onClick={cancelChangePassword}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button onClick={handleChangePassword} disabled={loading}>
                  {loading ? 'Changing...' : 'Change Password'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
