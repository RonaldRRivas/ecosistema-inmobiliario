'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, MessageCircle, Share2, Globe } from 'lucide-react';
import Modal from './Modal';

interface ShareModalProperty {
  id: string;
  currency?: string;
  price: number;
  title: string;
  type: string;
  operation: string;
  features?: string[];
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  address: string;
  city: string;
  state: string;
  images?: string[];
}

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: ShareModalProperty;
}

// Custom inline SVG icons to prevent lucide discrepancy
const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);

export default function ShareModal({ isOpen, onClose, property }: ShareModalProps) {
  const [copiedType, setCopiedType] = useState<string | null>(null);

  if (!property) return null;

  // Format price
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: property.currency || 'USD',
    maximumFractionDigits: 0
  }).format(property.price);

  // Generate marketing copy
  const getMarketingCopy = (platform: 'whatsapp' | 'social') => {
    const title = property.title.toUpperCase();
    const type = property.type === 'CASA' ? '🏡 Casa' : 
                 property.type === 'APARTAMENTO' ? '🏢 Departamento' : 
                 property.type === 'TERRENO' ? '📐 Terreno' : '🏢 Propiedad';
    
    const operation = property.operation === 'VENTA' ? '¡EN VENTA!' : '¡EN RENTA!';
    const featuresList = Array.isArray(property.features) 
      ? property.features.slice(0, 4).map((f: string) => `✅ ${f}`).join('\n')
      : '';
    
    let specs = '';
    if (property.bedrooms) specs += `🛏️ ${property.bedrooms} Recámaras `;
    if (property.bathrooms) specs += `🛁 ${property.bathrooms} Baños `;
    if (property.area) specs += `📐 ${property.area} m² `;

    const imageUrls = Array.isArray(property.images) && property.images.length > 0 
      ? property.images.slice(0, 3).map((url: string, i: number) => `📸 Foto ${i+1}: ${url}`).join('\n')
      : '';

    if (platform === 'whatsapp') {
      return `✨ *NUEVA OPORTUNIDAD INMOBILIARIA* ✨

*${title}*
👉 ${type} en *${operation}*

💰 *Precio:* ${formattedPrice}
📍 *Ubicación:* ${property.address}, ${property.city}, ${property.state}

${specs ? `*Distribución y medidas:*\n${specs}\n` : ''}
${featuresList ? `*Características principales:*\n${featuresList}\n` : ''}
${imageUrls ? `*Fotos de la propiedad:*\n${imageUrls}\n` : ''}
📲 _¿Te interesa? Contáctame de inmediato para agendar una visita._
👉 _¡No dejes pasar esta oportunidad única!_`;
    } else {
      return `🔥 OPORTUNIDAD IMPERDIBLE 🔥
      
💥 ${title} 💥
🏡 ${type} espectacular en ${operation}

💵 PRECIO DE SUEÑO: ${formattedPrice}
📍 Ubicación privilegiada en ${property.address}, ${property.city}

⭐ Destacado:
${specs ? `${specs}\n` : ''}
${featuresList ? `${featuresList}\n` : ''}
Ideal para ti y tu familia o como inversión segura con excelente plusvalía. 📈

📥 Envíanos un mensaje directo o llámanos para más detalles y citas exclusivas. ¡Hazla tuya hoy!

#inmobiliaria #bienesraices #casaenventa #departamento #inversiones #propiedades #antigravityrealestate`;
    }
  };

  const handleCopy = (type: 'whatsapp' | 'social' | 'link') => {
    let text = '';
    if (type === 'whatsapp') text = getMarketingCopy('whatsapp');
    else if (type === 'social') text = getMarketingCopy('social');
    else text = `${window.location.origin}/propiedades-publicas/${property.id}`;

    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(getMarketingCopy('whatsapp'));
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const simulatedPublicLink = typeof window !== 'undefined' 
    ? `${window.location.origin}/portal/propiedades/${property.id}`
    : `http://localhost:3000/portal/propiedades/${property.id}`;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Compartir Propiedad" size="lg">
      <div className="space-y-6">
        
        {/* Web Portal Synced Status */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-lg ${property.isPublished ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/10 text-white/60'}`}>
              <Globe size={22} />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Publicación Web Automática</h4>
              <p className="text-xs text-white/50">
                {property.isPublished 
                  ? 'Actualmente visible en tu portal inmobiliario público'
                  : 'Guardado como borrador (no visible en la web pública)'}
              </p>
            </div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
            property.isPublished 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
              : 'bg-white/5 text-white/40 border-white/10'
          }`}>
            {property.isPublished ? 'PÚBLICO' : 'BORRADOR'}
          </span>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* WhatsApp Quick Share */}
          <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-2xl p-4 flex flex-col justify-between hover:border-emerald-500/40 transition-all">
            <div className="flex items-start justify-between">
              <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                <MessageCircle size={20} />
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded">RECOMENDADO</span>
            </div>
            <div className="mt-4">
              <h4 className="text-sm font-bold text-white">Mensaje para WhatsApp</h4>
              <p className="text-xs text-white/50 leading-snug mt-1">
                Folleto digital redactado con emojis y links de fotos listo para enviar a prospectos.
              </p>
            </div>
            <div className="flex gap-2 mt-4 pt-2">
              <button
                onClick={handleWhatsAppShare}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <Share2 size={14} /> Compartir
              </button>
              <button
                onClick={() => handleCopy('whatsapp')}
                className="px-3 py-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg text-white transition-colors"
                title="Copiar texto"
              >
                {copiedType === 'whatsapp' ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          {/* Social Media Copywriter */}
          <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-2xl p-4 flex flex-col justify-between hover:border-indigo-500/40 transition-all">
            <div className="flex items-start justify-between">
              <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg flex gap-1">
                <FacebookIcon />
                <InstagramIcon />
              </div>
            </div>
            <div className="mt-4">
              <h4 className="text-sm font-bold text-white">Anuncio para Redes</h4>
              <p className="text-xs text-white/50 leading-snug mt-1">
                Texto publicitario con hashtags y llamados a la acción, optimizado para Instagram y Facebook.
              </p>
            </div>
            <div className="mt-4 pt-2">
              <button
                onClick={() => handleCopy('social')}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                {copiedType === 'social' ? (
                  <>
                    <Check size={14} className="text-emerald-300" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copiar Copy Publicitario
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

        {/* Share simulated public link */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2">
          <label className="block text-xs font-bold text-white/50 uppercase tracking-wider">Enlace del Portal Inmobiliario</label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={simulatedPublicLink}
              className="flex-1 px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white/70 text-xs focus:outline-none"
            />
            <button
              onClick={() => handleCopy('link')}
              className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-xs transition-colors flex items-center gap-1"
            >
              {copiedType === 'link' ? <Check size={14} /> : <Copy size={14} />}
              {copiedType === 'link' ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>

        {/* Text preview */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-white/50 uppercase tracking-wider">Vista Previa del Folleto (WhatsApp)</label>
          <div className="bg-black/30 border border-white/10 p-4 rounded-xl max-h-[160px] overflow-y-auto text-xs text-white/70 whitespace-pre-wrap font-mono no-scrollbar">
            {getMarketingCopy('whatsapp')}
          </div>
        </div>

      </div>
    </Modal>
  );
}
