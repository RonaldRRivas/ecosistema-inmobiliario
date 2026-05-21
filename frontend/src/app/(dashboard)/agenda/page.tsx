'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Calendar, Clock, MapPin, Users, Plus, Trash2, Edit, Tag, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Modal from '@/components/ui/Modal';
import AppointmentForm from '@/components/forms/AppointmentForm';

interface Appointment {
  id: string;
  title: string;
  type: string;
  location?: string;
  description?: string;
  startDate: string;
  endDate?: string;
  status: string;
  client: {
    id: string;
    firstName: string;
    lastName: string;
  };
  property?: {
    id: string;
    title: string;
  };
}

interface EditableAppointment extends Appointment {
  clientId: string;
  propertyId?: string;
}

export default function AgendaPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<EditableAppointment | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  async function fetchAppointments() {
    try {
      setLoading(true);
      const response = await api.get('/appointments');
      if (response.data.success) {
        setAppointments(response.data.data.appointments || []);
      }
    } catch (err) {
      setError('Error al cargar la agenda');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Está seguro de eliminar esta cita de la agenda?')) {
      try {
        await api.delete(`/appointments/${id}`);
        setAppointments(appointments.filter(a => a.id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedAppointment(null);
    setIsFormOpen(true);
  };

  const openEditModal = (appointment: Appointment) => {
    setIsEditing(true);
    setSelectedAppointment({
      ...appointment,
      clientId: appointment.client.id,
      propertyId: appointment.property?.id,
    });
    setIsFormOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMADA':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'PROGRAMADA':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'CANCELADA':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'COMPLETADA':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'VISITA': return '🏡 Visita de Propiedad';
      case 'REUNION': return '👥 Reunión';
      case 'LLAMADA': return '📞 Llamada';
      case 'FIRMA': return '✍️ Firma de Contrato';
      default: return '📅 Cita';
    }
  };

  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleString('es-EC', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const activeAppointmentsCount = appointments.filter(a => a.status === 'PROGRAMADA' || a.status === 'CONFIRMADA').length;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-t-2 border-amber-500 animate-spin"></div>
          </div>
          <p className="text-foreground font-semibold">Cargando agenda de citas...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Agenda</h1>
          <p className="text-white/60 mt-2">Organiza tus visitas, reuniones y llamadas con clientes</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-[1.02] transition-all"
        >
          <Plus size={20} />
          Nueva Cita
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl">
          {error}
        </div>
      )}

      {/* Stats and calendar info */}
      <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-4 rounded-xl">
        <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-lg">
          <Clock size={20} />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">Próximas Actividades</h4>
          <p className="text-xs text-white/50">
            Tienes <span className="text-amber-400 font-bold">{activeAppointmentsCount}</span> actividades programadas o confirmadas para los siguientes días.
          </p>
        </div>
      </div>

      {/* Appointments List */}
      {appointments.length === 0 ? (
        <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/10">
          <Calendar size={56} className="mx-auto text-white/20 mb-4 animate-pulse" />
          <p className="text-white/60 font-medium">No hay actividades registradas en tu agenda</p>
          <button 
            onClick={openCreateModal}
            className="mt-4 text-sm font-semibold text-amber-400 hover:text-amber-300"
          >
            + Programa tu primera cita ahora
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <motion.div
              key={appointment.id}
              whileHover={{ translateX: 4 }}
              className="glass-card rounded-2xl p-5 border border-white/10 hover:border-amber-500/30 transition-all duration-300 group flex items-start justify-between relative overflow-hidden"
            >
              {/* Color Bar based on status */}
              <div className={`absolute top-0 left-0 bottom-0 w-1 ${
                appointment.status === 'CONFIRMADA'
                  ? 'bg-emerald-500'
                  : appointment.status === 'COMPLETADA'
                  ? 'bg-purple-500'
                  : appointment.status === 'CANCELADA'
                  ? 'bg-red-500'
                  : 'bg-blue-500'
              }`} />

              <div className="flex-1 pl-2">
                {/* Title and Status Header */}
                <div className="flex items-start gap-4 justify-between mb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider bg-amber-500/10 px-2 py-0.5 rounded">
                      {getTypeLabel(appointment.type)}
                    </span>
                    <h3 className="font-extrabold text-white text-lg group-hover:text-amber-400 transition-colors pt-1">
                      {appointment.title}
                    </h3>
                    {appointment.description && (
                      <p className="text-xs text-white/60 leading-relaxed mt-1 whitespace-pre-wrap">{appointment.description}</p>
                    )}
                  </div>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold border shrink-0 ${getStatusColor(
                      appointment.status
                    )}`}
                  >
                    {appointment.status}
                  </span>
                </div>

                {/* Details Footer Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/5">
                  {/* Start time */}
                  <div className="flex items-start gap-2.5">
                    <Clock size={15} className="text-amber-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Fecha y hora</p>
                      <p className="text-xs font-semibold text-white mt-0.5">{formatDateTime(appointment.startDate)}</p>
                    </div>
                  </div>

                  {/* Client */}
                  <div className="flex items-start gap-2.5">
                    <Users size={15} className="text-blue-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Cliente vinculante</p>
                      <p className="text-xs font-semibold text-white mt-0.5">
                        {appointment.client ? `${appointment.client.firstName} ${appointment.client.lastName}` : 'Sin Cliente'}
                      </p>
                    </div>
                  </div>

                  {/* Location or Property */}
                  {appointment.property ? (
                    <div className="flex items-start gap-2.5">
                      <MapPin size={15} className="text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Propiedad Relacionada</p>
                        <p className="text-xs font-semibold text-white line-clamp-1 mt-0.5" title={appointment.property.title}>
                          {appointment.property.title}
                        </p>
                      </div>
                    </div>
                  ) : appointment.location ? (
                    <div className="flex items-start gap-2.5">
                      <MapPin size={15} className="text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Ubicación física</p>
                        <p className="text-xs font-semibold text-white line-clamp-1 mt-0.5" title={appointment.location}>
                          {appointment.location}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Action Operations */}
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ml-4 shrink-0">
                <button 
                  onClick={() => openEditModal(appointment)}
                  className="p-1.5 bg-white/5 hover:bg-blue-500/20 rounded-lg text-white/60 hover:text-blue-400 border border-white/5 hover:border-blue-500/20 transition-all"
                  title="Editar"
                >
                  <Edit size={14} />
                </button>
                <button
                  onClick={() => handleDelete(appointment.id)}
                  className="p-1.5 bg-white/5 hover:bg-red-500/20 rounded-lg text-white/60 hover:text-red-400 border border-white/5 hover:border-red-500/20 transition-all"
                  title="Eliminar"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        title={isEditing ? 'Editar Cita' : 'Nueva Cita'}
        size="lg"
      >
        <AppointmentForm 
          onClose={() => setIsFormOpen(false)} 
          onSuccess={() => {
            setIsFormOpen(false);
            fetchAppointments();
          }}
          isEditing={isEditing}
          appointment={selectedAppointment ?? undefined}
        />
      </Modal>

    </motion.div>
  );
}
