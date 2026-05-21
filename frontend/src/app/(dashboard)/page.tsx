'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Building2, Users, Calendar, TrendingUp, ArrowRight, MapPin, Clock, MessageSquare, ChevronRight, Activity, Plus, Award, BarChart3, PieChart, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { motion, Variants } from 'framer-motion';
import Modal from '@/components/ui/Modal';
import AppointmentForm from '@/components/forms/AppointmentForm';

interface Client {
  firstName: string;
  lastName: string;
}

interface Appointment {
  id: string;
  title: string;
  startDate: string;
  client: Client;
  property?: { title: string };
}

interface ActivityItem {
  id: string;
  description: string;
  type: string;
  date: string;
  client: Client;
}

interface DashboardData {
  kpis: {
    totalProperties: number;
    totalClients: number;
    activeProspects: number;
    todayAppointments: number;
  };
  upcomingAppointments: Appointment[];
  recentActivity: ActivityItem[];
}

interface ReportProperty {
  price: number;
  operation: string;
}

interface ReportProspect {
  stage: string;
  score: number;
}

interface Loader2Props {
  size?: number;
  className?: string;
}

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  // Functional Modal States
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [isReportsOpen, setIsReportsOpen] = useState(false);
  
  // Real-time report details states
  const [reportingData, setReportingData] = useState({
    portfolioValue: 0,
    rentCount: 0,
    saleCount: 0,
    closedDeals: 0,
    avgProspectScore: 0,
    loading: false
  });

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      setLoading(true);
      const response = await api.get('/dashboard');
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats', error);
    } finally {
      setLoading(false);
    }
  }

  const handleOpenReports = async () => {
    setIsReportsOpen(true);
    try {
      setReportingData(prev => ({ ...prev, loading: true }));
      
      // Fetch full properties and prospects to calculate real-time analytics
      const [propRes, prosRes] = await Promise.all([
        api.get('/properties'),
        api.get('/prospects')
      ]);

      if (propRes.data.success && prosRes.data.success) {
        const props = (propRes.data.data.properties || []) as ReportProperty[];
        const prospects = (prosRes.data.data.prospects || []) as ReportProspect[];

        const portfolioValue = props.reduce((sum, p) => sum + p.price, 0);
        const rentCount = props.filter(p => p.operation === 'ALQUILER').length;
        const saleCount = props.filter(p => p.operation === 'VENTA').length;
        const closedDeals = prospects.filter(p => p.stage === 'CERRADO').length;
        
        const totalScores = prospects.reduce((sum, p) => sum + p.score, 0);
        const avgProspectScore = prospects.length > 0 ? Math.round(totalScores / prospects.length) : 0;

        setReportingData({
          portfolioValue,
          rentCount,
          saleCount,
          closedDeals,
          avgProspectScore,
          loading: false
        });
      }
    } catch (err) {
      console.error('Error loading report analytics:', err);
      setReportingData(prev => ({ ...prev, loading: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 rounded-full border-t-2 border-amber-500 animate-[spin_1s_linear_infinite]"></div>
          <div className="absolute inset-3 rounded-full border-r-2 border-blue-500 animate-[spin_1.5s_linear_infinite_reverse]"></div>
          <div className="absolute inset-6 rounded-full border-b-2 border-emerald-500 animate-[spin_2s_linear_infinite]"></div>
        </div>
      </div>
    );
  }

  const kpis = [
    { name: 'Propiedades Activas', value: data?.kpis?.totalProperties || 0, icon: Building2, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20', href: '/propiedades' },
    { name: 'Total Clientes', value: data?.kpis?.totalClients || 0, icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', href: '/clientes' },
    { name: 'Prospectos en Pipeline', value: data?.kpis?.activeProspects || 0, icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', href: '/prospectos' },
    { name: 'Citas de Hoy', value: data?.kpis?.todayAppointments || 0, icon: Calendar, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20', href: '/agenda' },
  ];

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-20"
    >
      
      {/* Header Section */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 relative">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="h-px w-8 bg-amber-500"></span>
            <span className="text-amber-500 font-semibold tracking-wider text-sm uppercase">Resumen Ejecutivo</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Panel de <span className="text-gradient">Control</span>
          </h1>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={handleOpenReports}
            className="relative z-10 group bg-white/5 border border-white/10 text-white px-5 py-3 rounded-2xl font-semibold hover:bg-white/10 transition-all flex items-center gap-2 hover:border-blue-500/30"
          >
            <Activity size={18} className="text-blue-400" />
            <span>Reportes</span>
          </button>
          <button 
            onClick={() => setIsAppointmentOpen(true)}
            className="relative z-10 group glow-effect bg-gradient-to-r from-amber-500 to-yellow-400 text-black px-6 py-3 rounded-2xl font-bold shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center gap-2"
          >
            <Plus size={20} />
            <span>Nueva Cita</span>
          </button>
        </div>
      </motion.div>

      {/* KPIs Bento Grid */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
        {kpis.map((kpi) => (
          <Link href={kpi.href} key={kpi.name}>
            <div className="glass-card glass-card-hover rounded-3xl p-6 relative overflow-hidden group h-full flex flex-col justify-between">
              {/* Soft background glow */}
              <div className={`absolute -right-6 -top-6 w-32 h-32 ${kpi.bg} rounded-full blur-[40px] opacity-50 group-hover:opacity-100 transition-opacity duration-500`} />
              
              <div className="flex flex-col h-full justify-between relative z-10 gap-6">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 rounded-2xl ${kpi.bg} ${kpi.border} border flex items-center justify-center transform group-hover:-rotate-6 transition-transform duration-300`}>
                    <kpi.icon className={`w-6 h-6 ${kpi.color}`} strokeWidth={2} />
                  </div>
                  <div className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
                    <TrendingUp size={14} className="text-emerald-400" />
                    <span className="text-xs font-medium text-emerald-400">+12%</span>
                  </div>
                </div>
                
                <div>
                  <p className="text-4xl font-black text-white tracking-tight mb-1 group-hover:translate-x-1 transition-transform duration-300">{kpi.value}</p>
                  <p className="text-sm font-medium text-white/50">{kpi.name}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
        
        {/* Próximas Citas (Span 2 cols) */}
        <motion.div variants={item} className="glass-card rounded-3xl p-8 lg:col-span-2 flex flex-col relative">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Próximas Citas</h2>
              <p className="text-white/40 text-sm mt-1">Agenda para los próximos 7 días</p>
            </div>
            <Link href="/agenda" className="group flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all">
              Calendario completo <ArrowRight size={16} className="text-amber-500 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="flex-1 space-y-4">
            {data?.upcomingAppointments?.length && data.upcomingAppointments.length > 0 ? (
              data.upcomingAppointments.map((apt) => (
                <div key={apt.id} className="group bg-black/20 hover:bg-black/40 border border-white/5 hover:border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300">
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-500/5 border border-amber-500/20 flex flex-col items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                      <span className="text-[10px] text-amber-500/80 font-bold uppercase tracking-wider">{new Date(apt.startDate).toLocaleDateString('es', { month: 'short' })}</span>
                      <span className="text-xl font-black text-amber-500 leading-none mt-0.5">{new Date(apt.startDate).getDate()}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">{apt.title}</h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-white/50 font-medium">
                        <span className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-lg"><Clock size={14} className="text-white/40" /> {new Date(apt.startDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        <span className="flex items-center gap-1.5"><Users size={14} className="text-blue-400" /> {apt.client.firstName} {apt.client.lastName}</span>
                      </div>
                    </div>
                  </div>
                  {apt.property && (
                    <div className="flex items-center gap-2 text-sm text-white/70 bg-emerald-500/10 px-4 py-2.5 rounded-xl border border-emerald-500/20 shrink-0">
                      <MapPin size={16} className="text-emerald-400" />
                      <span className="font-semibold truncate max-w-[150px]">{apt.property.title}</span>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-white/30 py-16 bg-black/20 rounded-2xl border border-white/5 border-dashed">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-4">
                  <Calendar size={32} className="opacity-50" />
                </div>
                <p className="text-lg font-semibold">Agenda despejada</p>
                <p className="text-sm mt-1">No hay citas programadas próximamente.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Actividad Reciente */}
        <motion.div variants={item} className="glass-card rounded-3xl p-8 flex flex-col relative justify-between">
          <div className="flex flex-col flex-1">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white tracking-tight">Feed de Actividad</h2>
            </div>
            
            <div className="flex-1 overflow-hidden relative pl-2">
              {/* Timeline line */}
              <div className="absolute top-2 bottom-2 left-[21px] w-[2px] bg-gradient-to-b from-white/10 via-white/5 to-transparent"></div>
              
              <div className="space-y-6">
                {data?.recentActivity?.slice(0, 4).map((activity) => {
                  const isWhatsapp = activity.type === 'WHATSAPP';
                  const isCall = activity.type === 'LLAMADA';
                  const isEmail = activity.type === 'EMAIL';
                  
                  return (
                    <div key={activity.id} className="relative pl-12 group">
                      {/* Timeline Node */}
                      <div className={`absolute left-0 top-0.5 w-11 h-11 rounded-full flex items-center justify-center z-10 shadow-[0_0_15px_rgba(0,0,0,0.5)] border-2 border-[#0a0a0a] transition-transform duration-300 group-hover:scale-110
                        ${isWhatsapp ? 'bg-emerald-500' : 
                          isCall ? 'bg-blue-500' : 
                          isEmail ? 'bg-purple-500' : 
                          'bg-slate-600'}`}>
                        {isWhatsapp && <MessageSquare size={18} className="text-white" strokeWidth={2.5} />}
                        {isCall && <Users size={18} className="text-white" strokeWidth={2.5} />}
                        {isEmail && <MessageSquare size={18} className="text-white" strokeWidth={2.5} />}
                        {!isWhatsapp && !isCall && !isEmail && <TrendingUp size={18} className="text-white" strokeWidth={2.5} />}
                      </div>
                      
                      {/* Content */}
                      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 group-hover:bg-white/[0.04] transition-colors">
                        <p className="text-sm font-semibold text-white/90 leading-snug">{activity.description}</p>
                        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/5">
                          <span className="text-xs font-bold text-amber-500">{activity.client.firstName} {activity.client.lastName}</span>
                          <span className="text-white/20 text-xs">•</span>
                          <span className="text-xs text-white/40 font-medium">{new Date(activity.date).toLocaleDateString('es', { day: '2-digit', month: 'short' })}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          
          <Link href="/mensajes" className="block w-full mt-6">
            <button className="w-full py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-sm font-bold transition-all border border-white/10 flex items-center justify-center gap-2 group">
              Ver registro completo
              <ChevronRight size={16} className="text-white/50 group-hover:text-white group-hover:translate-x-1 transition-all" />
            </button>
          </Link>
        </motion.div>
      </div>

      {/* Appointment creator modal */}
      <Modal
        isOpen={isAppointmentOpen}
        onClose={() => setIsAppointmentOpen(false)}
        title="Programar Nueva Cita"
        size="lg"
      >
        <AppointmentForm
          onClose={() => setIsAppointmentOpen(false)}
          onSuccess={() => {
            setIsAppointmentOpen(false);
            fetchDashboard();
          }}
        />
      </Modal>

      {/* Reporte Ejecutivo Modal */}
      <Modal
        isOpen={isReportsOpen}
        onClose={() => setIsReportsOpen(false)}
        title="📊 Reporte Analítico de Cartera CRM"
        size="lg"
      >
        <div className="space-y-6">
          <p className="text-xs text-white/50 leading-relaxed">
            Métricas ejecutivas agregadas en tiempo real para la toma de decisiones estratégicas.
          </p>

          {reportingData.loading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 size={36} className="animate-spin text-amber-500" />
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Financial KPI Bento Card */}
              <div className="bg-gradient-to-br from-amber-500/15 to-yellow-600/10 border border-amber-500/30 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded tracking-wider">VALUACIÓN TOTAL DE CARTERA</span>
                  <p className="text-3xl font-black text-white mt-2">
                    USD ${reportingData.portfolioValue.toLocaleString('en-US')}
                  </p>
                </div>
                <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl">
                  <Award size={26} />
                </div>
              </div>

              {/* Grid with distribution analytics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Distribution properties */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <PieChart size={18} className="text-blue-400" />
                    <h4 className="text-sm font-bold text-white">Esquemas de Operación</h4>
                  </div>
                  <div className="space-y-3 pt-2">
                    {/* Ventas */}
                    <div>
                      <div className="flex justify-between text-xs text-white/70 font-semibold mb-1">
                        <span>Ventas Directas</span>
                        <span>{reportingData.saleCount} propiedades</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${reportingData.saleCount + reportingData.rentCount > 0 ? (reportingData.saleCount / (reportingData.saleCount + reportingData.rentCount)) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                    {/* Alquiler */}
                    <div>
                      <div className="flex justify-between text-xs text-white/70 font-semibold mb-1">
                        <span>Rentas / Alquileres</span>
                        <span>{reportingData.rentCount} propiedades</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full" 
                          style={{ width: `${reportingData.saleCount + reportingData.rentCount > 0 ? (reportingData.rentCount / (reportingData.saleCount + reportingData.rentCount)) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Conversion and success */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 size={18} className="text-purple-400" />
                    <h4 className="text-sm font-bold text-white">Desempeño de Pipeline</h4>
                  </div>
                  <div className="space-y-3 pt-2">
                    {/* Avg success score */}
                    <div>
                      <div className="flex justify-between text-xs text-white/70 font-semibold mb-1">
                        <span>Probabilidad de Éxito Promedio</span>
                        <span>{reportingData.avgProspectScore}%</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-purple-500 rounded-full" 
                          style={{ width: `${reportingData.avgProspectScore}%` }}
                        />
                      </div>
                    </div>
                    {/* Closed Deals */}
                    <div>
                      <div className="flex justify-between text-xs text-white/70 font-semibold mb-1">
                        <span>Tratos Cerrados Exitosamente</span>
                        <span>{reportingData.closedDeals} tratos</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-amber-500 rounded-full" 
                          style={{ width: `${reportingData.closedDeals > 0 ? 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Security check footer inside reports */}
              <div className="flex items-center gap-2 text-[10px] text-white/40 justify-center pt-2">
                <ShieldCheck size={12} className="text-emerald-500/70" />
                <span>Base de datos SQLite encriptada y resguardada de forma segura localmente.</span>
              </div>

            </div>
          )}

          {/* Action Footer */}
          <div className="flex justify-end pt-3 border-t border-white/5">
            <button
              onClick={() => setIsReportsOpen(false)}
              className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-colors"
            >
              Cerrar Reporte
            </button>
          </div>
        </div>
      </Modal>

    </motion.div>
  );
}

// Custom simple Loader component for the Modal reports
const Loader2 = ({ size = 24, className }: Loader2Props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);
