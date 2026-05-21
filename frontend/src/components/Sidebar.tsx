'use client';

import { useAuthStore } from '@/store/auth.store';
import { Home, Users, Building2, Calendar, MessageSquare, LogOut, Menu, X, BarChart3, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sidebar() {
  const pathname = usePathname();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Propiedades', href: '/propiedades', icon: Building2 },
    { name: 'Clientes', href: '/clientes', icon: Users },
    { name: 'Prospectos', href: '/prospectos', icon: BarChart3 },
    { name: 'Agenda', href: '/agenda', icon: Calendar },
    { name: 'Mensajes', href: '/mensajes', icon: MessageSquare },
  ];

  const handleLogout = () => {
    logout();
    if (typeof window !== 'undefined') window.location.href = '/login';
  };

  return (
    <>
      {/* Mobile Topbar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 glass-card z-50 flex items-center justify-between px-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.3)]">
            <Building2 size={16} className="text-black" />
          </div>
          <span className="font-bold text-white tracking-wide">InmoGestión <span className="text-amber-500">Pro</span></span>
        </div>
        <button onClick={() => setIsOpen(!isOpen)} className="text-white/70 hover:text-white p-2 transition-colors">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Desktop/Tablet Sidebar */}
      <motion.div 
        initial={false}
        animate={{ width: isCollapsed ? '80px' : '280px', x: 0 }}
        className={`
          fixed inset-y-0 left-0 z-40 glass-card border-r border-white/5 flex flex-col my-4 ml-4 rounded-3xl
          max-lg:hidden
        `}
      >
        <div className="h-24 flex items-center gap-4 px-6 relative cursor-pointer" onClick={() => setIsCollapsed(!isCollapsed)}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex shrink-0 items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.4)]">
            <Building2 size={20} className="text-black" strokeWidth={2} />
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="whitespace-nowrap"
              >
                <span className="block font-bold tracking-wide text-white text-lg leading-tight">InmoGestión</span>
                <span className="block text-gradient font-bold text-xs tracking-widest uppercase">Premium</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2 no-scrollbar">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <div className={`
                  group relative flex items-center gap-4 px-3 py-3.5 rounded-2xl text-sm font-medium transition-all duration-300
                  ${isActive ? 'text-white bg-white/5 border border-white/10 shadow-lg' : 'text-white/50 hover:text-white hover:bg-white/[0.03]'}
                `}>
                  {isActive && (
                    <motion.div layoutId="activeNav" className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-amber-500 rounded-r-full shadow-[0_0_10px_rgba(245,158,11,0.8)]" />
                  )}
                  <item.icon size={22} className={`shrink-0 transition-colors ${isActive ? 'text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'text-white/40 group-hover:text-white/70'}`} strokeWidth={isActive ? 2 : 1.5} />
                  
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.span 
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="whitespace-nowrap overflow-hidden"
                      >
                        {item.name}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className={`flex items-center gap-4 mb-4 ${isCollapsed ? 'justify-center' : 'px-2'}`}>
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex shrink-0 items-center justify-center text-white font-bold uppercase shadow-lg border border-white/20">
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#0f1219] rounded-full"></div>
            </div>
            
            <AnimatePresence>
              {!isCollapsed && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 min-w-0"
                >
                  <p className="text-sm font-bold text-white truncate">{user?.firstName}</p>
                  <p className="text-xs text-amber-500/80 font-medium tracking-wide uppercase truncate">{user?.role}</p>
                </motion.div>
              )}
            </AnimatePresence>
            
            <AnimatePresence>
              {!isCollapsed && (
                <motion.button 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-white/30 hover:text-white transition-colors"
                >
                  <Settings size={18} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          
          <button
            onClick={handleLogout}
            className={`w-full group flex items-center justify-center gap-3 py-3 rounded-xl text-sm font-medium text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20
              ${isCollapsed ? 'px-0' : 'px-4'}`}
            title="Cerrar Sesión"
          >
            <LogOut size={20} className="shrink-0 group-hover:-translate-x-1 transition-transform" />
            {!isCollapsed && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </motion.div>

      {/* Mobile Sidebar overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-40 lg:hidden"
              onClick={() => setIsOpen(false)}
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="fixed inset-y-0 left-0 w-[80%] max-w-sm glass-card border-r border-white/5 z-50 flex flex-col lg:hidden"
            >
              {/* Similar content as desktop, simplified for mobile */}
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center">
                    <Building2 size={20} className="text-black" />
                  </div>
                  <div>
                    <span className="block font-bold text-white text-lg">InmoGestión</span>
                  </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2 text-white/50 bg-white/5 rounded-full"><X size={20}/></button>
              </div>
              <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
                {navigation.map((item) => (
                  <Link key={item.name} href={item.href} onClick={() => setIsOpen(false)}>
                    <div className={`flex items-center gap-4 px-4 py-4 rounded-2xl text-sm font-medium ${pathname === item.href ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'text-white/60'}`}>
                      <item.icon size={20} />
                      {item.name}
                    </div>
                  </Link>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
