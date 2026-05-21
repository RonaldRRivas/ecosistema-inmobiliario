'use client';

import { Home, Building2, Calendar, Menu, Plus } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Inicio', href: '/', icon: Home },
    { name: 'Propiedades', href: '/propiedades', icon: Building2 },
    { name: 'Agenda', href: '/agenda', icon: Calendar },
    { name: 'Más', href: '#', icon: Menu }, // Por ahora, podría abrir el sidebar o un modal
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2 pointer-events-none">
      <div className="glass-card mx-auto max-w-md rounded-full px-6 py-3 flex items-center justify-between border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.5)] pointer-events-auto relative">
        
        {navItems.map((item, idx) => {
          const isActive = pathname === item.href;
          
          // Crear espacio en el centro para el botón flotante de agregar
          if (idx === 2) {
            return (
              <div key="center-space" className="w-12 h-12 flex items-center justify-center relative">
                {/* Botón Flotante Central (FAB) */}
                <button className="absolute -top-8 bg-gradient-to-tr from-amber-500 to-yellow-400 w-14 h-14 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.5)] hover:scale-105 active:scale-95 transition-transform text-[#0A0A0A]">
                  <Plus size={28} strokeWidth={2.5} />
                </button>
              </div>
            );
          }

          return (
            <Link key={item.name} href={item.href} className="relative flex flex-col items-center justify-center w-12 h-12 group">
              {isActive && (
                <motion.div layoutId="bottomNavIndicator" className="absolute -top-3 w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
              )}
              <item.icon 
                size={22} 
                className={`transition-all duration-300 ${isActive ? 'text-amber-500 -translate-y-1' : 'text-white/40 group-hover:text-white/70'}`} 
                strokeWidth={isActive ? 2.5 : 1.5} 
              />
              <span className={`text-[10px] font-medium mt-1 transition-all duration-300 absolute -bottom-1 ${isActive ? 'text-amber-500 opacity-100' : 'text-white/40 opacity-0 group-hover:opacity-100'}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
        
        {/* Render the last item after the center space */}
        <Link href={navItems[3].href} className="relative flex flex-col items-center justify-center w-12 h-12 group">
          <Menu size={22} className="text-white/40 group-hover:text-white/70 transition-colors" strokeWidth={1.5} />
          <span className="text-[10px] font-medium mt-1 text-white/40 opacity-0 group-hover:opacity-100 absolute -bottom-1 transition-all">Más</span>
        </Link>
      </div>
    </div>
  );
}
