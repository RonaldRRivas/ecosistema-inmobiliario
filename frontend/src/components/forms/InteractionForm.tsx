'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Loader2 } from 'lucide-react';

interface InteractionFormProps {
  onClose: () => void;
  onSuccess: () => void;
  defaultClientId?: string;
}

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
}

export default function InteractionForm({ onClose, onSuccess, defaultClientId }: InteractionFormProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [clientId, setClientId] = useState(defaultClientId || '');
  const [type, setType] = useState('WHATSAPP');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => {
    // Current local datetime in YYYY-MM-DDTHH:MM format
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoadingClients(true);
        const response = await api.get('/clients');
        if (response.data.success) {
          const items = response.data.data.clients || [];
          setClients(items);
          if (!clientId && items.length > 0) {
            setClientId(items[0].id);
          }
        }
      } catch (err) {
        console.error('Error fetching clients:', err);
        setError('Error al cargar lista de clientes');
      } finally {
        setLoadingClients(false);
      }
    };

    void fetchClients();
  }, [clientId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!clientId) {
      setError('Por favor selecciona un cliente');
      return;
    }
    if (!description.trim()) {
      setError('Por favor describe los detalles de la interacción');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        clientId,
        type,
        description: description.trim(),
        date: new Date(date).toISOString(),
      };

      const response = await api.post('/interactions', payload);
      if (response.data.success) {
        onSuccess();
      }
    } catch (err: unknown) {
      console.error('Error creating interaction:', err);
      setError('Error al guardar la interacción en la bitácora');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3.5 rounded-xl text-xs">
          {error}
        </div>
      )}

      {/* Client dropdown */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-white/50 uppercase tracking-wider">Cliente Relacionado</label>
        {loadingClients ? (
          <div className="flex items-center gap-2 text-xs text-white/40 bg-black/20 px-3.5 py-3 rounded-xl border border-white/10">
            <Loader2 size={14} className="animate-spin text-amber-500" />
            Cargando clientes...
          </div>
        ) : (
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            required
          >
            <option value="" disabled className="bg-slate-900">-- Selecciona un cliente --</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                {c.firstName} {c.lastName} ({c.phone})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Interaction Type & Date Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Type */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-white/50 uppercase tracking-wider">Tipo de Canal</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
          >
            <option value="WHATSAPP" className="bg-slate-900 text-white">🟢 WhatsApp</option>
            <option value="LLAMADA" className="bg-slate-900 text-white">🔵 Llamada Telefónica</option>
            <option value="EMAIL" className="bg-slate-900 text-white">🟣 Correo Electrónico</option>
            <option value="REUNION" className="bg-slate-900 text-white">🏡 Visita / Reunión</option>
          </select>
        </div>

        {/* Date */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-white/50 uppercase tracking-wider">Fecha y Hora</label>
          <input
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            required
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-white/50 uppercase tracking-wider">Detalles / Minuta de la Conversación</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Escribe los acuerdos de la conversación, necesidades que expresó el cliente o notas del seguimiento..."
          className="w-full bg-black/20 border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors resize-none placeholder:text-white/20 leading-relaxed"
          required
        />
      </div>

      {/* Action Footer */}
      <div className="flex justify-end gap-3 pt-3 border-t border-white/5">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-xl text-xs font-bold transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting || loadingClients}
          className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black px-6 py-2.5 rounded-xl font-bold flex items-center gap-1.5 hover:shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all text-xs disabled:opacity-50"
        >
          {submitting && <Loader2 size={14} className="animate-spin" />}
          Registrar en Bitácora
        </button>
      </div>
    </form>
  );
}
