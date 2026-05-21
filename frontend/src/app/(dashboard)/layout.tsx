'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';

import BottomNav from '@/components/BottomNav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background relative selection:bg-amber-500/30 selection:text-amber-200">
        <Sidebar />
        <main className="lg:pl-[280px] pt-16 lg:pt-0 min-h-screen transition-all duration-300 ease-in-out">
          {/* El pb-28 o pb-32 es vital en móviles para que el contenido no quede oculto detrás del BottomNav */}
          <div className="p-4 sm:p-8 lg:p-10 max-w-[1600px] mx-auto w-full pb-32 lg:pb-10">
            {children}
          </div>
        </main>
        <BottomNav />
      </div>
    </ProtectedRoute>
  );
}
