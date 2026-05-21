'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Loader2 } from 'lucide-react';

interface ProspectClient {
  id: string;
  firstName: string;
  lastName: string;
}

interface ProspectProperty {
  id: string;
  title?: string;
  type?: string;
}

interface ProspectFormData {
  clientId: string;
  propertyId: string;
  stage: string;
  score: number;
  priority: string;
  budget: string;
  notes: string;
}

interface ProspectFormProps {
  onClose: () => void;
  onSuccess: () => void;
  prospect?: Partial<ProspectFormData> & { id?: string };
  isEditing?: boolean;
}

export default function ProspectForm({ 
  onClose, 
  onSuccess, 
  prospect, 
  isEditing = false 
}: ProspectFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [clients, setClients] = useState<ProspectClient[]>([]);
  const [properties, setProperties] = useState<ProspectProperty[]>([]);

  const [formData, setFormData] = useState<ProspectFormData>({
    clientId: prospect?.clientId || '',
    propertyId: prospect?.propertyId || '',
    stage: prospect?.stage || 'INTERESADO',
    score: prospect?.score || 50,
    priority: prospect?.priority || 'MEDIA',
    budget: prospect?.budget || '',
    notes: prospect?.notes || '',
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
      [name]: name === 'score' ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const selectedProperty = properties.find(p => p.id === formData.propertyId);
      const payload = {
        clientId: formData.clientId,
        stage: formData.stage,
        priority: formData.priority,
        score: parseInt(formData.score.toString()),
        budget: formData.budget ? parseFloat(formData.budget.toString()) : null,
        propertyType: selectedProperty ? selectedProperty.type : undefined,
        notes: formData.notes,
      };

      if (isEditing && prospect?.id) {
        await api.put(`/prospects/${prospect.id}`, payload);
      } else {
        await api.post('/prospects', payload);
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      console.error('Error saving prospect:', err);
      setError('Error al guardar prospecto');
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

      <div className="grid grid-cols-2 gap-4">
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
          <label className="block text-sm font-medium text-white/70 mb-2">Propiedad (Opcional)</label>
          <select
            name="propertyId"
            value={formData.propertyId}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          >
            <option value="">Seleccionar propiedad...</option>
            {properties.map(property => (
              <option key={property.id} value={property.id}>
                {property.title} ({property.type})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Etapa</label>
          <select
            name="stage"
            value={formData.stage}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          >
            <option value="INTERESADO">Interesado</option>
            <option value="VISITA">Visita</option>
            <option value="PROPUESTA">Propuesta</option>
            <option value="NEGOCIACION">Negociación</option>
            <option value="CERRADO">Cerrado</option>
            <option value="PERDIDO">Perdido</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Prioridad</label>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          >
            <option value="ALTA">Alta</option>
            <option value="MEDIA">Media</option>
            <option value="BAJA">Baja</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">
          Probabilidad de cierre: {formData.score}%
        </label>
        <input
          type="range"
          name="score"
          value={formData.score}
          onChange={handleChange}
          min="0"
          max="100"
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Presupuesto ($)</label>
        <input
          type="number"
          name="budget"
          value={formData.budget}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          placeholder="0"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Notas</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          placeholder="Notas sobre el prospecto..."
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
          {isEditing ? 'Actualizar' : 'Crear'} Prospecto
        </button>
      </div>
    </form>
  );
}
