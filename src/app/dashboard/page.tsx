import { redirect } from 'next/navigation';

export default async function Dashboard() {
  // Redirect from /dashboard to /dashboard/kanban
  return redirect('/dashboard/kanban');
}
