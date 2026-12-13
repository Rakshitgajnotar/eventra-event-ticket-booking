import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { DashboardSidebar } from '../components/DashboardSidebar';
import { DashboardNavbar } from '../components/DashboardNavbar';

const titleMap = {
  '/admin': {
    title: 'Executive Overview',
    subtitle: 'Live ticket velocity, revenue insights, and recent reservations.',
  },
  '/admin/events': {
    title: 'Events Studio',
    subtitle: 'Create experiences, update pricing, and release extra seat capacity.',
  },
  '/admin/bookings': {
    title: 'Bookings Ledger',
    subtitle: 'Monitor confirmed passes and customer cancellations in real time.',
  },
};

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const meta = titleMap[location.pathname] || titleMap['/admin'];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <DashboardSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardNavbar
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
