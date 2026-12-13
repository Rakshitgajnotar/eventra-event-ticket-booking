import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function MainLayout() {
  return (
    <div className="relative min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-violet-400/15 blur-[130px]" />
        <div className="absolute top-1/3 -right-24 h-[440px] w-[440px] rounded-full bg-orange-300/15 blur-[130px]" />
      </div>
      <Navbar />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
