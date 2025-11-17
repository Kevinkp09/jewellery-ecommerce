import { DashboardClient } from '@/components/dashboard/dashboard-client';
import { AdminLayout } from '@/components/layout/admin-layout';

export const metadata = {
  title: 'Admin Dashboard',
  description: 'Jewellery Ecommerce Admin Dashboard',
};

export default function AdminPage() {
  return (
    <AdminLayout>
      <DashboardClient />
    </AdminLayout>
  );
}
