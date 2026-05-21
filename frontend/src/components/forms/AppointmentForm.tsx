'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Loader2 } from 'lucide-react';

interface AppointmentClient {
  id: string;
  firstName: string;
  lastName: string;
}

interface AppointmentProperty {
  id: string;
  title: string;
}

interface AppointmentFormData {
  title: string;
  startDate: string;
  duration: string;
  type: string;
  clientId: string;
  propertyId: string;
  status: string;
  location: string;
  description: string;
}

interface AppointmentFormProps {
  onClose: () => void;
  onSuccess: () => void;
  appointment?: Partial<AppointmentFormData> & { id?: string; endDate?: string; notes?: string };
  isEditing?: boolean;
}

export default function AppointmentForm({ 
  onClose, 
  onSuccess, 
  appointment, 
  isEditing = false 
}: AppointmentFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [clients, setClients] = useState<AppointmentClient[]>([]);
  const [properties, setProperties] = useState<AppointmentProperty[]>([]);

  const formatToDatetimeLocal = (dateString?: string) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const getDurationInMinutes = (start?: string, end?: string) => {
    if (!start || !end) return '60';
    const s = new Date(start);
    const e = new Date(end);
    const diff = e.getTime() - s.getTime();
    return isNaN(diff) ? '60' : Math.round(diff / 60000).toString();
  };

  const [formData, setFormData] = useState({
    title: appointment?.title || '',
    startDate: formatToDatetimeLocal(appointment?.startDate) || '',
    duration: getDurationInMinutes(appointment?.startDate, appointment?.endDate),
    type: appointment?.type || 'VISITA',
    clientId: appointment?.clientId || '',
    propertyId: appointment?.propertyId || '',
    status: appointment?.status || 'PROGRAMADA',
    location: appointment?.location || '',
    description: appointment?.description || appointment?.notes || '',
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientsRes, propertiesRes] = await Promise.all([
          api.get('/clients?take=100'),
          api.get('/properties?take=100')
        ]);
        
        setClients(clientsRes.data.data.clients || []);
        setProperties(propertiesRes.data.data.properties || []);
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    
    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const start = new Date(formData.startDate);
      if (isNaN(start.getTime())) {
        setError('Por favor, introduce una fecha y hora de inicio válidas.');
        setLoading(false);
        return;
      }

      const end = new Date(start.getTime() + parseInt(formData.duration) * 60 * 1000);

      const payload = {
        title: formData.title,
        type: formData.type,
        status: formData.status,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        clientId: formData.clientId,
        propertyId: formData.propertyId || undefined,
        location: formData.location || undefined,
        description: formData.description,
      };

      if (isEditing && appointment?.id) {
        await api.put(`/appointments/${appointment.id}`, payload);
      } else {
        await api.post('/appointments', payload);
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      console.error('Error saving appointment:', err);
      setError('Error al guardar cita');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-300 text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Título</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          placeholder="Ej: Visita propiedad zona centro"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Fecha y Hora</label>
          <input
            type="datetime-local"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Duración</label>
          <select
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          >
            <option value="15">15 minutos</option>
            <option value="30">30 minutos</option>
            <option value="45">45 minutos</option>
            <option value="60">1 hora</option>
            <option value="90">1.5 horas</option>
            <option value="120">2 horas</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Tipo de Cita</label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          >
            <option value="VISITA">Visita de Propiedad</option>
            <option value="REUNION">Reunión de Negocios</option>
            <option value="LLAMADA">Llamada Telefónica</option>
            <option value="FIRMA">Firma de Contrato</option>
            <option value="OTRO">Otro</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Ubicación (opcional)</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
            placeholder="Ej: Calle Masaryk 123"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Cliente</label>
        <select
          name="clientId"
          value={formData.clientId}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
        >
          <option value="">Seleccionar cliente...</option>
          {clients.map(client => (
            <option key={client.id} value={client.id}>
              {client.firstName} {client.lastName}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Propiedad (opcional)</label>
        <select
          name="propertyId"
          value={formData.propertyId}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
        >
          <option value="">No seleccionar propiedad</option>
          {properties.map(property => (
            <option key={property.id} value={property.id}>
              {property.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Estado</label>
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
        >
          <option value="PROGRAMADA">Programada</option>
          <option value="CONFIRMADA">Confirmada</option>
          <option value="CANCELADA">Cancelada</option>
          <option value="COMPLETADA">Completada</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Notas / Descripción</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          placeholder="Notas sobre la cita..."
        />
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white hover:bg-white/10 transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-4 py-2 bg-amber-500 rounded-lg text-black font-semibold hover:bg-amber-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {isEditing ? 'Actualizar' : 'Crear'} Cita
        </button>
      </div>
    </form>
  );
}
