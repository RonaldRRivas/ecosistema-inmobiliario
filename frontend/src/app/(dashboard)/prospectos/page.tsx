'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { TrendingUp, Target, Plus, Trash2, Edit, Users, DollarSign, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import Modal from '@/components/ui/Modal';
import ProspectForm from '@/components/forms/ProspectForm';

interface Prospect {
  id: string;
  stage: string;
  score: number;
  budget?: number;
  propertyType?: string;
  priority: string;
  notes?: string;
  client: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

interface EditableProspect extends Omit<Prospect, 'budget'> {
  clientId: string;
  budget?: string;
}

export default function ProspectosPage() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProspect, setSelectedProspect] = useState<EditableProspect | null>(null);

  useEffect(() => {
    fetchProspects();
  }, []);

  async function fetchProspects() {
    try {
      setLoading(true);
      const response = await api.get('/prospects');
      if (response.data.success) {
        setProspects(response.data.data.prospects || []);
      }
    } catch (err) {
      setError('Error al cargar prospectos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Está seguro de eliminar este prospecto?')) {
      try {
        await api.delete(`/prospects/${id}`);
        setProspects(prospects.filter(p => p.id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedProspect(null);
    setIsFormOpen(true);
  };

  const openEditModal = (prospect: Prospect) => {
    setIsEditing(true);
    setSelectedProspect({
      ...prospect,
      clientId: prospect.client.id,
      budget: prospect.budget?.toString()
    });
    setIsFormOpen(true);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'ALTA':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'MEDIA':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'BAJA':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'INTERESADO':
        return 'bg-blue-500/20 text-blue-400';
      case 'VISITA':
        return 'bg-amber-500/20 text-amber-400';
      case 'PROPUESTA':
        return 'bg-purple-500/20 text-purple-400';
      case 'NEGOCIACION':
        return 'bg-cyan-500/20 text-cyan-400';
      case 'CERRADO':
        return 'bg-emerald-500/20 text-emerald-400';
      case 'PERDIDO':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  const activeProspectsCount = prospects.length;
  const highPriorityCount = prospects.filter(p => p.priority === 'ALTA').length;
  const avgScore = activeProspectsCount > 0 
    ? Math.round(prospects.reduce((acc, p) => acc + p.score, 0) / activeProspectsCount) 
    : 0;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-t-2 border-amber-500 animate-spin"></div>
          </div>
          <p className="text-foreground font-semibold">Cargando prospectos...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Prospectos</h1>
          <p className="text-white/60 mt-2">Pipeline de ventas e interés de compra/renta</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-[1.02] transition-all"
        >
          <Plus size={20} />
          Nuevo Prospecto
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="glass-card rounded-2xl p-5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-white/50 text-xs font-bold uppercase tracking-wider">Activos en Pipeline</p>
            <p className="text-3xl font-extrabold text-white mt-1">{activeProspectsCount}</p>
          </div>
          <div className="p-3 bg-blue-500/15 text-blue-400 rounded-xl">
            <Target size={24} />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-white/50 text-xs font-bold uppercase tracking-wider">Alta Prioridad</p>
            <p className="text-3xl font-extrabold text-red-400 mt-1">{highPriorityCount}</p>
          </div>
          <div className="p-3 bg-red-500/15 text-red-400 rounded-xl">
            <Activity size={24} />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-white/10 flex items-center justify-between">
          <div>
            <p className="text-white/50 text-xs font-bold uppercase tracking-wider">Probabilidad Cierre Promedio</p>
            <p className="text-3xl font-extrabold text-amber-400 mt-1">{avgScore}%</p>
          </div>
          <div className="p-3 bg-amber-500/15 text-amber-400 rounded-xl">
            <TrendingUp size={24} />
          </div>
        </div>
      </div>

      {/* Grid or Table list */}
      {prospects.length === 0 ? (
        <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/10">
          <TrendingUp size={56} className="mx-auto text-white/20 mb-4 animate-pulse" />
          <p className="text-white/60 font-medium">No hay prospectos ni negociaciones activas en tu embudo</p>
          <button 
            onClick={openCreateModal}
            className="mt-4 text-sm font-semibold text-amber-400 hover:text-amber-300"
          >
            + Añade tu primer prospecto ahora
          </button>
        </div>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-left">
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider">Cliente / Notas</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider">Etapa</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider">Interés</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider text-center">Score de Éxito</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider text-center">Prioridad</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider">Presupuesto</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {prospects.map((prospect) => (
                  <motion.tr
                    key={prospect.id}
                    whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
                    className="transition-colors group"
                  >
                    {/* Client Name & Notes */}
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-white group-hover:text-amber-400 transition-colors">
                          {prospect.client ? `${prospect.client.firstName} ${prospect.client.lastName}` : 'Cliente Desconocido'}
                        </p>
                        {prospect.notes ? (
                          <p className="text-xs text-white/40 line-clamp-1 mt-0.5">{prospect.notes}</p>
                        ) : (
                          <span className="text-[10px] text-white/20 italic mt-0.5 block">Sin notas del trato</span>
                        )}
                      </div>
                    </td>

                    {/* Deal Stage */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${getStageColor(
                          prospect.stage
                        )}`}
                      >
                        {prospect.stage}
                      </span>
                    </td>

                    {/* Interest Property Type */}
                    <td className="px-6 py-4">
                      <span className="text-xs text-white bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg font-medium">
                        {prospect.propertyType || 'Cualquiera'}
                      </span>
                    </td>

                    {/* Completion Probability bar */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-16 h-2 bg-white/10 rounded-full overflow-hidden shrink-0">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-amber-500"
                            style={{ width: `${prospect.score}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-white w-8 shrink-0">{prospect.score}%</span>
                      </div>
                    </td>

                    {/* Deal Priority */}
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold border ${getPriorityColor(
                          prospect.priority
                        )}`}
                      >
                        {prospect.priority}
                      </span>
                    </td>

                    {/* Budget */}
                    <td className="px-6 py-4">
                      {prospect.budget ? (
                        <div className="flex items-center gap-1 text-emerald-400 font-extrabold text-sm">
                          <span>USD ${prospect.budget.toLocaleString('en-US')}</span>
                        </div>
                      ) : (
                        <p className="text-white/30 text-xs italic">Sin presupuesto</p>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button 
                          onClick={() => openEditModal(prospect)}
                          className="p-1.5 bg-white/5 hover:bg-blue-500/20 rounded-lg text-white/60 hover:text-blue-400 border border-white/5 hover:border-blue-500/20 transition-all"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(prospect.id)}
                          className="p-1.5 bg-white/5 hover:bg-red-500/20 rounded-lg text-white/60 hover:text-red-400 border border-white/5 hover:border-red-500/20 transition-all"
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <Modal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        title={isEditing ? 'Editar Prospecto' : 'Nuevo Prospecto'}
        size="md"
      >
        <ProspectForm 
          onClose={() => setIsFormOpen(false)} 
          onSuccess={() => {
            setIsFormOpen(false);
            fetchProspects();
          }}
          isEditing={isEditing}
          prospect={selectedProspect ?? undefined}
        />
      </Modal>

    </motion.div>
  );
}
