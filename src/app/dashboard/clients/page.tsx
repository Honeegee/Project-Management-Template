import { getClients } from '@/lib/actions/clients';
import PageContainer from '@/components/layout/page-container';
import { ClientsTable } from '@/features/clients/components/clients-table';
import { NewClientDialog } from '@/features/clients/components/new-client-dialog';

export const revalidate = 300; // Revalidate every 5 minutes (ISR)

export const metadata = {
  title: 'Dashboard : Clients'
};

export default async function ClientsPage() {
  const clients = await getClients();

  return (
    <PageContainer
      pageTitle='Clients'
      pageDescription='Manage your clients'
      pageHeaderAction={<NewClientDialog />}
    >
      <ClientsTable clients={clients} />
    </PageContainer>
  );
}
