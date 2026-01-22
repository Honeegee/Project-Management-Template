import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getUsers } from '@/lib/actions/users';
import { requireAdmin } from '@/lib/permissions';
import { UsersTable, NewUserDialog } from '@/features/users/components';
import { Button } from '@/components/ui/button';
import { IconPlus } from '@tabler/icons-react';
import PageContainer from '@/components/layout/page-container';

export const revalidate = 300; // Revalidate every 5 minutes (ISR)

export default async function UsersPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return redirect('/auth/sign-in');
  }

  // Check if user is admin
  try {
    await requireAdmin();
  } catch {
    return redirect('/dashboard/overview');
  }

  const users = await getUsers();

  return (
    <PageContainer
      pageTitle='User Management'
      pageDescription='Manage user accounts, roles, and permissions'
      pageHeaderAction={
        <NewUserDialog>
          <Button>
            <IconPlus className='mr-2 h-4 w-4' />
            Add User
          </Button>
        </NewUserDialog>
      }
    >
      <UsersTable users={users} />
    </PageContainer>
  );
}
