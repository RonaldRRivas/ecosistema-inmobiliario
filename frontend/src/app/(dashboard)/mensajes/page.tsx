'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { MessageSquare, Phone, Mail, Clock, Plus, Trash2, Edit, Copy, Check, Share2, Loader2, Send, Bookmark, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '@/components/ui/Modal';
import InteractionForm from '@/components/forms/InteractionForm';

interface Client {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
}

interface Interaction {
  id: string;
  type: string;
  description: string;
  date: string;
  client: Client;
}

interface Template {
  id: string;
  title: string;
  content: string;
  channel: string;
  description: string;
}

const DEFAULT_TEMPLATES: Template[] = [
  {
    id: 'temp-1',
    title: '🏡 Primer Contacto Inmobiliario',
    channel: 'WHATSAPP',
    description: 'Presentación inicial tras recibir el lead para agendar llamada.',
    content: '¡Hola {nombre}! Escribe [Tu Nombre] de InmoGestión Pro. Recibí tu interés en la propiedad que tenemos publicada. ¿Cuándo tendrías 5 minutos para una breve llamada y entender mejor lo que buscas? Saludos.'
  },
  {
    id: 'temp-2',
    title: '📅 Confirmación de Visita',
    channel: 'WHATSAPP',
    description: 'Envío de detalles y dirección del inmueble al cliente.',
    content: 'Hola {nombre}. Te confirmo nuestra cita para ver la propiedad mañana a las {hora}. La ubicación es: {direccion}. Estaré en el lugar 10 minutos antes. ¡Te veo pronto!'
  },
  {
    id: 'temp-3',
    title: '📈 Envío de Ficha Técnica',
    channel: 'EMAIL',
    description: 'Folleto formal y cotización preliminar de la propiedad.',
    content: 'Estimado/a {nombre},\n\nEs un placer saludarte. Adjunto a este mensaje encontrarás la ficha técnica completa con las características detalladas, planos de distribución e información financiera de la propiedad que revisamos.\n\nQuedo a tu total disposición para cualquier consulta adicional o para iniciar los trámites de pre-reserva.\n\nAtentamente,\n[Tu Nombre]'
  },
  {
    id: 'temp-4',
    title: '🔥 Recordatorio de Propuesta',
    channel: 'WHATSAPP',
    description: 'Seguimiento cordial a clientes que recibieron propuesta formal.',
    content: 'Hola {nombre}, ¿cómo estás? Te escribo para saber si tuviste oportunidad de revisar la propuesta que te enviamos y si hay alguna duda sobre las condiciones o el financiamiento. ¡Avísame y lo platicamos!'
  },
  {
    id: 'temp-5',
    title: '🤝 Agradecimiento tras Firma',
    channel: 'WHATSAPP',
    description: 'Mensaje de cierre tras concretar la venta o alquiler.',
    content: '¡Felicidades {nombre}! Estamos muy contentos de haberte acompañado en esta gran firma y la entrega de tus llaves. Gracias por tu confianza en InmoGestión Pro. Quedamos a tus órdenes para lo que necesites.'
  }
];

export default function MensajesPage() {
  const [activeTab, setActiveTab] = useState<'bitacora' | 'plantillas'>('bitacora');
  
  // Interactions state
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [loadingInteractions, setLoadingInteractions] = useState(true);
  
  // Templates state
  const [templates, setTemplates] = useState<Template[]>(DEFAULT_TEMPLATES);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  
  // Form/Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Variables for template interpolation
  const [tempVariables, setTempVariables] = useState({
    nombre: 'Cliente',
    hora: '4:00 PM',
    direccion: 'Av. Paseo de la Reforma 123',
    'Tu Nombre': 'Asesor Inmobiliario'
  });

  useEffect(() => {
    if (activeTab === 'bitacora') {
      fetchInteractions();
    } else {
      fetchTemplates();
    }
  }, [activeTab]);

  async function fetchInteractions() {
    try {
      setLoadingInteractions(true);
      const response = await api.get('/interactions/recent');
      if (response.data.success) {
        setInteractions(response.data.data.interactions || []);
      }
    } catch (err) {
      console.error('Error fetching interactions:', err);
    } finally {
      setLoadingInteractions(false);
    }
  }

  async function fetchTemplates() {
    try {
      setLoadingTemplates(true);
      const response = await api.get('/message-templates');
      if (response.data.success && response.data.data.templates?.length > 0) {
        setTemplates(response.data.data.templates);
      }
    } catch (err) {
      console.error('Error fetching templates, using fallbacks:', err);
    } finally {
      setLoadingTemplates(false);
    }
  }

  const handleCopy = (id: string, text: string) => {
    let interpolatedText = text;
    Object.entries(tempVariables).forEach(([key, val]) => {
      interpolatedText = interpolatedText.replace(new RegExp(`{${key}}`, 'g'), val);
    });

    navigator.clipboard.writeText(interpolatedText);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleWhatsAppSend = (text: string) => {
    let interpolatedText = text;
    Object.entries(tempVariables).forEach(([key, val]) => {
      interpolatedText = interpolatedText.replace(new RegExp(`{${key}}`, 'g'), val);
    });

    const encoded = encodeURIComponent(interpolatedText);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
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

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Mensajes y Plantillas</h1>
          <p className="text-white/60 mt-2">Bitácora de interacciones con clientes y biblioteca de folletos preestablecidos</p>
        </div>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-[1.02] transition-all"
        >
          <Plus size={20} />
          Registrar Interacción
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-white/10 gap-2">
        <button
          onClick={() => setActiveTab('bitacora')}
          className={`px-6 py-3.5 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'bitacora' 
              ? 'text-amber-500 border-amber-500 bg-white/[0.02]' 
              : 'text-white/50 border-transparent hover:text-white hover:bg-white/[0.01]'
          }`}
        >
          📝 Bitácora de Interacciones
        </button>
        <button
          onClick={() => setActiveTab('plantillas')}
          className={`px-6 py-3.5 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'plantillas' 
              ? 'text-amber-500 border-amber-500 bg-white/[0.02]' 
              : 'text-white/50 border-transparent hover:text-white hover:bg-white/[0.01]'
          }`}
        >
          📋 Biblioteca de Plantillas
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'bitacora' ? (
        <div className="space-y-6">
          {loadingInteractions ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={36} className="animate-spin text-amber-500" />
            </div>
          ) : interactions.length === 0 ? (
            <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/10">
              <FileText size={56} className="mx-auto text-white/20 mb-4 animate-pulse" />
              <p className="text-white/60 font-medium">No hay llamadas, correos o WhatsApps guardados en tu bitácora</p>
              <button 
                onClick={() => setIsFormOpen(true)}
                className="mt-4 text-sm font-semibold text-amber-400 hover:text-amber-300"
              >
                + Registra tu primera interacción
              </button>
            </div>
          ) : (
            <div className="relative pl-4 space-y-6">
              {/* Timeline center line */}
              <div className="absolute top-2 bottom-2 left-9 w-0.5 bg-gradient-to-b from-white/10 via-white/5 to-transparent"></div>

              {interactions.map((item) => {
                const isWhatsapp = item.type === 'WHATSAPP';
                const isCall = item.type === 'LLAMADA';
                const isEmail = item.type === 'EMAIL';
                const isReunion = item.type === 'REUNION';

                return (
                  <motion.div
                    key={item.id}
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="relative pl-14 group"
                  >
                    {/* Channel node circle */}
                    <div className={`absolute left-0 top-1 w-10 h-10 rounded-full border-2 border-[#0f1219] flex items-center justify-center text-white shadow-lg transition-transform duration-300 group-hover:scale-105 ${
                      isWhatsapp ? 'bg-emerald-500' :
                      isCall ? 'bg-blue-500' :
                      isEmail ? 'bg-purple-500' :
                      'bg-amber-500'
                    }`}>
                      {isWhatsapp && <MessageSquare size={16} />}
                      {isCall && <Phone size={16} />}
                      {isEmail && <Mail size={16} />}
                      {isReunion && <Bookmark size={16} />}
                    </div>

                    {/* Timeline card bubble */}
                    <div className="glass-card rounded-2xl p-5 border border-white/10 group-hover:border-amber-500/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded tracking-wider ${
                            isWhatsapp ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/10' :
                            isCall ? 'bg-blue-500/20 text-blue-400 border border-blue-500/10' :
                            isEmail ? 'bg-purple-500/20 text-purple-400 border border-purple-500/10' :
                            'bg-amber-500/20 text-amber-400 border border-amber-500/10'
                          }`}>
                            {item.type}
                          </span>
                          <span className="text-white/40 text-xs flex items-center gap-1">
                            <Clock size={12} /> {formatDateTime(item.date)}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-white/90 leading-relaxed whitespace-pre-wrap">
                          {item.description}
                        </p>
                      </div>

                      {/* Client metadata */}
                      <div className="md:text-right shrink-0 border-t md:border-t-0 border-white/5 pt-3 md:pt-0">
                        <p className="text-xs text-white/40">Cliente relacionado</p>
                        <p className="text-sm font-bold text-white mt-0.5">
                          {item.client ? `${item.client.firstName} ${item.client.lastName}` : 'Cliente Desconocido'}
                        </p>
                        {item.client?.phone && (
                          <p className="text-xs text-white/50 mt-0.5">{item.client.phone}</p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Interpolation controller widget */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-white text-sm">🎛️ Modificador de Variables de Plantillas</h3>
            <p className="text-xs text-white/50 leading-relaxed">
              Completa los datos de tu cliente para inyectarlos automáticamente en las plantillas antes de copiarlas o enviarlas por WhatsApp.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <div className="space-y-1">
                <label className="text-[10px] text-white/40 font-bold uppercase">Nombre Cliente</label>
                <input
                  type="text"
                  value={tempVariables.nombre}
                  onChange={(e) => setTempVariables(prev => ({ ...prev, nombre: e.target.value }))}
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-white/40 font-bold uppercase">Hora de Cita</label>
                <input
                  type="text"
                  value={tempVariables.hora}
                  onChange={(e) => setTempVariables(prev => ({ ...prev, hora: e.target.value }))}
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-white/40 font-bold uppercase">Dirección Inmueble</label>
                <input
                  type="text"
                  value={tempVariables.direccion}
                  onChange={(e) => setTempVariables(prev => ({ ...prev, direccion: e.target.value }))}
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-white/40 font-bold uppercase">Tu Nombre (Firma)</label>
                <input
                  type="text"
                  value={tempVariables['Tu Nombre']}
                  onChange={(e) => setTempVariables(prev => ({ ...prev, 'Tu Nombre': e.target.value }))}
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Templates grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((tpl) => {
              const isWhatsapp = tpl.channel === 'WHATSAPP';
              const textPreview = tpl.content
                .replace(/{nombre}/g, tempVariables.nombre)
                .replace(/{hora}/g, tempVariables.hora)
                .replace(/{direccion}/g, tempVariables.direccion)
                .replace(/{Tu Nombre}/g, tempVariables['Tu Nombre']);

              return (
                <motion.div
                  key={tpl.id}
                  whileHover={{ translateY: -3 }}
                  className="glass-card rounded-2xl border border-white/10 hover:border-amber-500/30 p-5 flex flex-col justify-between gap-5 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                        isWhatsapp ? 'bg-emerald-500/20 text-emerald-400' : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {tpl.channel}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-white text-base leading-snug group-hover:text-amber-400 transition-colors">
                      {tpl.title}
                    </h4>

                    <p className="text-xs text-white/40 leading-snug">
                      {tpl.description}
                    </p>

                    <div className="bg-black/30 border border-white/5 p-3.5 rounded-xl text-xs text-white/70 whitespace-pre-wrap font-mono max-h-[120px] overflow-y-auto no-scrollbar">
                      {textPreview}
                    </div>
                  </div>

                  <div className="flex gap-2 border-t border-white/5 pt-3">
                    {isWhatsapp && (
                      <button
                        onClick={() => handleWhatsAppSend(tpl.content)}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Share2 size={13} /> WhatsApp
                      </button>
                    )}
                    <button
                      onClick={() => handleCopy(tpl.id, tpl.content)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        isWhatsapp 
                          ? 'px-3 bg-white/5 border border-white/10 hover:bg-white/10 text-white' 
                          : 'flex-1 bg-purple-600 hover:bg-purple-500 text-white'
                      }`}
                    >
                      {copiedId === tpl.id ? (
                        <>
                          <Check size={13} className="text-emerald-300" /> Copiado
                        </>
                      ) : (
                        <>
                          <Copy size={13} /> Copiar Copy
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Interaction creation modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Registrar Interacción con Cliente"
        size="md"
      >
        <InteractionForm
          onClose={() => setIsFormOpen(false)}
          onSuccess={() => {
            setIsFormOpen(false);
            if (activeTab === 'bitacora') {
              fetchInteractions();
            }
          }}
        />
      </Modal>

    </motion.div>
  );
}
