'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import api from '@/lib/api';
import axios from 'axios';
import { Building2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('demo@inmogestion.com');
  const [password, setPassword] = useState('demo123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      
      if (response.data.success) {
        login(response.data.data.user, response.data.data.accessToken);
        router.push('/');
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Error al iniciar sesión');
      } else {
        setError('Error al iniciar sesión');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-amber-500/20 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/20 blur-[120px]" />

      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24 z-10">
        <div className="mx-auto w-full max-w-sm lg:w-96 glass-panel p-8 rounded-3xl relative">
          
          <div className="absolute -top-12 left-1/2 -translate-x-1/2">
            <div className="w-24 h-24 bg-[#0A0A0A] rounded-2xl flex items-center justify-center p-1 border border-white/10 shadow-2xl">
              <div className="w-full h-full bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-inner">
                <Building2 size={40} className="text-[#0A0A0A]" strokeWidth={1.5} />
              </div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              InmoGestión <span className="text-gradient">Pro</span>
            </h2>
            <p className="mt-2 text-sm text-white/50 font-light tracking-wide">
              Ingresa al centro de comando
            </p>
          </div>

          <div className="mt-8">
            <form className="space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl text-sm backdrop-blur-sm">
                  {error}
                </div>
              )}
              
              <div className="space-y-1">
                <label className="text-xs font-semibold text-white/70 uppercase tracking-wider pl-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all backdrop-blur-sm"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between pl-1">
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                    Contraseña
                  </label>
                  <span className="text-xs text-amber-500 hover:text-amber-400 cursor-pointer transition-colors">
                    ¿Olvidaste tu clave?
                  </span>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all backdrop-blur-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full group flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-bold text-[#0A0A0A] bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0A0A0A] focus:ring-amber-500 disabled:opacity-50 transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)]"
              >
                {loading ? 'Accediendo...' : 'Entrar al Sistema'}
                {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
              </button>
            </form>
            
            <div className="mt-8 text-center bg-white/5 rounded-xl p-4 border border-white/5">
              <p className="text-xs text-white/40 uppercase tracking-wider mb-2 font-semibold">Credenciales Demo</p>
              <p className="text-sm font-medium text-amber-500/80">demo@inmogestion.com</p>
              <p className="text-sm font-medium text-white/60 font-mono mt-1">demo123456</p>
            </div>

            <div className="mt-6 text-center">
              <Link href="/register" className="text-sm text-white/60 hover:text-amber-400 transition-colors">
                ¿No tienes cuenta? <span className="font-semibold text-white">Regístrate aquí</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden lg:block relative w-0 flex-1">
        <div className="absolute inset-0 bg-[#0A0A0A] border-l border-white/5">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center opacity-40 mix-blend-luminosity grayscale" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent" />
          
          <div className="absolute bottom-20 left-20 max-w-xl">
            <h1 className="text-5xl font-light text-white leading-tight">
              Eleva tu gestión <br/>
              <span className="font-bold text-gradient">inmobiliaria</span> al <br/>
              siguiente nivel.
            </h1>
            <p className="mt-6 text-lg text-white/60 font-light">
              Un CRM diseñado exclusivamente para asesores de alto rendimiento. Control total de propiedades, pipeline y agenda en una sola plataforma premium.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
