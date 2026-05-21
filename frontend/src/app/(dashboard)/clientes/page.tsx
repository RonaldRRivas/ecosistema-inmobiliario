'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Users, Mail, Phone, Plus, Trash2, Edit, Tags, Calendar, ClipboardList, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Modal from '@/components/ui/Modal';
import ClientForm from '@/components/forms/ClientForm';

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  whatsapp?: string;
  source: string;
  notes?: string;
  _count?: {
    appointments: number;
    interactions: number;
    prospects: number;
  };
}

export default function ClientesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  useEffect(() => {
    fetchClients();
  }, []);

  async function fetchClients() {
    try {
      setLoading(true);
      const response = await api.get('/clients');
      if (response.data.success) {
        setClients(response.data.data.clients || []);
      }
    } catch (err) {
      setError('Error al cargar clientes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Está seguro de eliminar este cliente? Se eliminarán también todos sus registros vinculados.')) {
      try {
        await api.delete(`/clients/${id}`);
        setClients(clients.filter(c => c.id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedClient(null);
    setIsFormOpen(true);
  };

  const openEditModal = (client: Client) => {
    setIsEditing(true);
    setSelectedClient(client);
    setIsFormOpen(true);
  };

  const sourceColors: Record<string, string> = {
    WEB: 'bg-blue-500/20 text-blue-400 border border-blue-500/10',
    REFERIDO: 'bg-purple-500/20 text-purple-400 border border-purple-500/10',
    REDES: 'bg-pink-500/20 text-pink-400 border border-pink-500/10',
    PORTAL: 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/10',
    DIRECTO: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/10',
    OTRO: 'bg-gray-500/20 text-gray-400 border border-gray-500/10',
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-t-2 border-amber-500 animate-spin"></div>
          </div>
          <p className="text-foreground font-semibold">Cargando base de datos CRM...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Clientes</h1>
          <p className="text-white/60 mt-2">Gestiona tu base de datos y realiza seguimiento continuo</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-[1.02] transition-all"
        >
          <Plus size={20} />
          Nuevo Cliente
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl">
          {error}
        </div>
      )}

      {/* Table view */}
      {clients.length === 0 ? (
        <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/10">
          <Users size={56} className="mx-auto text-white/20 mb-4 animate-pulse" />
          <p className="text-white/60 font-medium">No hay clientes registrados en el sistema</p>
          <button 
            onClick={openCreateModal}
            className="mt-4 text-sm font-semibold text-amber-400 hover:text-amber-300"
          >
            + Añade tu primer cliente ahora
          </button>
        </div>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-left">
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider">Nombre Completo</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider">Contacto</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider">Fuente de Captación</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider text-center">Interacciones</th>
                  <th className="px-6 py-4 text-xs font-bold text-white/50 uppercase tracking-wider text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {clients.map((client) => (
                  <motion.tr
                    key={client.id}
                    whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
                    className="transition-colors group"
                  >
                    {/* Name */}
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-white group-hover:text-amber-400 transition-colors">
                          {client.firstName} {client.lastName}
                        </p>
                        {client.notes ? (
                          <p className="text-xs text-white/40 line-clamp-1 mt-0.5">{client.notes}</p>
                        ) : (
                          <span className="text-[10px] text-white/20 italic mt-0.5 block">Sin notas descriptivas</span>
                        )}
                      </div>
                    </td>

                    {/* Contact info */}
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        {client.email ? (
                          <a 
                            href={`mailto:${client.email}`}
                            className="flex items-center gap-1.5 text-xs text-white/70 hover:text-amber-400 transition-colors"
                          >
                            <Mail size={13} className="text-white/40" />
                            {client.email}
                          </a>
                        ) : (
                          <span className="text-[10px] text-white/30 italic block">Sin correo</span>
                        )}
                        <div className="flex flex-col gap-1 mt-1 pt-1 border-t border-white/5">
                          <a 
                            href={`tel:${client.phone}`}
                            className="flex items-center gap-1.5 text-xs text-white/70 hover:text-amber-400 transition-colors"
                          >
                            <Phone size={13} className="text-white/40" />
                            {client.phone}
                          </a>
                          <a 
                            href={`https://wa.me/${(client.whatsapp || client.phone).replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-semibold transition-colors mt-0.5"
                          >
                            <MessageCircle size={13} className="text-emerald-400/80" />
                            WhatsApp directo
                          </a>
                        </div>
                      </div>
                    </td>

                    {/* Lead Source */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-wider ${
                          sourceColors[client.source] || sourceColors.OTRO
                        }`}
                      >
                        {client.source}
                      </span>
                    </td>

                    {/* Stats */}
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-5">
                        <div className="text-center" title="Citas del cliente">
                          <div className="flex items-center justify-center gap-1">
                            <Calendar size={13} className="text-amber-400" />
                            <span className="font-bold text-white text-sm">
                              {client._count?.appointments || 0}
                            </span>
                          </div>
                          <span className="text-[10px] text-white/40 block mt-0.5">Citas</span>
                        </div>
                        <div className="text-center" title="Oportunidades abiertas">
                          <div className="flex items-center justify-center gap-1">
                            <ClipboardList size={13} className="text-blue-400" />
                            <span className="font-bold text-white text-sm">
                              {client._count?.prospects || 0}
                            </span>
                          </div>
                          <span className="text-[10px] text-white/40 block mt-0.5">Prospectos</span>
                        </div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button 
                          onClick={() => openEditModal(client)}
                          className="p-1.5 bg-white/5 hover:bg-blue-500/20 rounded-lg text-white/60 hover:text-blue-400 border border-white/5 hover:border-blue-500/20 transition-all"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(client.id)}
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
        title={isEditing ? 'Editar Cliente' : 'Nuevo Cliente'}
        size="md"
      >
        <ClientForm 
          onClose={() => setIsFormOpen(false)} 
          onSuccess={() => {
            setIsFormOpen(false);
            fetchClients();
          }}
          isEditing={isEditing}
          client={selectedClient ?? undefined}
        />
      </Modal>

    </motion.div>
  );
}
