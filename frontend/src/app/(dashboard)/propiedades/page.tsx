'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Building2, MapPin, DollarSign, Bed, Bath, Plus, Trash2, Edit, Share2, Globe, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Modal from '@/components/ui/Modal';
import PropertyForm from '@/components/forms/PropertyForm';
import ShareModal from '@/components/ui/ShareModal';

interface Property {
  id: string;
  title: string;
  description?: string;
  type: string;
  operation: string;
  status: string;
  price: number;
  currency?: string;
  area?: number;
  bedrooms?: number;
  bathrooms?: number;
  address: string;
  city: string;
  state: string;
  latitude?: number;
  longitude?: number;
  images?: string[];
  isPublished?: boolean;
}

export default function PropiedadesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [togglingPublishId, setTogglingPublishId] = useState<string | null>(null);

  useEffect(() => {
    fetchProperties();
  }, []);

  async function fetchProperties() {
    try {
      setLoading(true);
      const response = await api.get('/properties');
      if (response.data.success) {
        setProperties(response.data.data.properties || []);
      }
    } catch (err) {
      setError('Error al cargar propiedades');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Está seguro de eliminar esta propiedad? Esta acción no se puede deshacer.')) {
      try {
        await api.delete(`/properties/${id}`);
        setProperties(properties.filter(p => p.id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleTogglePublish = async (property: Property) => {
    setTogglingPublishId(property.id);
    try {
      const nextPublishedState = !property.isPublished;
      const response = await api.put(`/properties/${property.id}`, {
        isPublished: nextPublishedState
      });
      if (response.data.success) {
        setProperties(prev => prev.map(p => p.id === property.id ? { ...p, isPublished: nextPublishedState } : p));
      }
    } catch (err) {
      console.error('Error updating publication status:', err);
    } finally {
      setTogglingPublishId(null);
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedProperty(null);
    setIsFormOpen(true);
  };

  const openEditModal = (property: Property) => {
    setIsEditing(true);
    setSelectedProperty(property);
    setIsFormOpen(true);
  };

  const openShareModal = (property: Property) => {
    setSelectedProperty(property);
    setIsShareOpen(true);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-t-2 border-amber-500 animate-spin"></div>
          </div>
          <p className="text-foreground font-semibold">Cargando catálogo inmobiliario...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Propiedades</h1>
          <p className="text-white/60 mt-2">Gestiona, publica y comparte tu catálogo de inmuebles</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-[1.02] transition-all"
        >
          <Plus size={20} />
          Nueva Propiedad
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl">
          {error}
        </div>
      )}

      {/* Grid */}
      {properties.length === 0 ? (
        <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/10">
          <Building2 size={56} className="mx-auto text-white/20 mb-4 animate-pulse" />
          <p className="text-white/60 font-medium">No hay propiedades registradas en tu catálogo</p>
          <button 
            onClick={openCreateModal}
            className="mt-4 text-sm font-semibold text-amber-400 hover:text-amber-300"
          >
            + Añade tu primera propiedad ahora
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => {
            const hasImages = Array.isArray(property.images) && property.images.length > 0;
            const firstImage = hasImages ? property.images![0] : null;

            return (
              <motion.div
                key={property.id}
                whileHover={{ translateY: -4 }}
                className="glass-card rounded-2xl border border-white/10 hover:border-amber-500/30 transition-all duration-300 overflow-hidden flex flex-col group relative"
              >
                {/* Photo & Badge Overlay */}
                <div className="h-48 w-full relative bg-slate-900 overflow-hidden border-b border-white/5">
                  {firstImage ? (
                    <img 
                      src={firstImage} 
                      alt={property.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=400&q=80';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-amber-500/10 to-yellow-600/10 flex items-center justify-center">
                      <Building2 size={48} className="text-white/20" />
                    </div>
                  )}

                  {/* Operation Tag */}
                  <span className="absolute top-3 left-3 bg-black/70 backdrop-blur-md text-amber-400 border border-amber-500/20 px-3 py-1 rounded-full text-xs font-bold">
                    {property.operation === 'VENTA' ? 'VENTA' : 'ALQUILER'}
                  </span>

                  {/* Web Synced Toggle Badge */}
                  <button
                    disabled={togglingPublishId === property.id}
                    onClick={() => handleTogglePublish(property)}
                    className={`absolute top-3 right-3 p-2 rounded-full border backdrop-blur-md transition-colors ${
                      property.isPublished 
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30' 
                        : 'bg-black/70 text-white/50 border-white/10 hover:bg-white/10'
                    }`}
                    title={property.isPublished ? "Publicado en Web (Click para despublicar)" : "Privado / Borrador (Click para publicar)"}
                  >
                    {togglingPublishId === property.id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : property.isPublished ? (
                      <Eye size={15} />
                    ) : (
                      <EyeOff size={15} />
                    )}
                  </button>
                </div>

                {/* Body Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">
                        {property.type}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        property.status === 'DISPONIBLE' 
                          ? 'bg-emerald-500/15 text-emerald-400' 
                          : 'bg-red-500/15 text-red-400'
                      }`}>
                        {property.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-white text-lg line-clamp-1 group-hover:text-amber-400 transition-colors" title={property.title}>
                      {property.title}
                    </h3>

                    {/* Meta Info */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between gap-2 text-white/60">
                        <div className="flex items-center gap-2 truncate">
                          <MapPin size={14} className="text-white/40 shrink-0" />
                          <span className="text-xs truncate">{property.address}, {property.city}</span>
                        </div>
                        {property.latitude && property.longitude && (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded transition-colors shrink-0 font-bold flex items-center gap-0.5"
                            title="Ver ubicación en Google Maps"
                          >
                            🗺️ Mapa
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-white">
                        <DollarSign size={16} className="text-emerald-400 shrink-0" />
                        <span className="font-extrabold text-white text-base">
                          {property.currency || 'USD'} ${property.price.toLocaleString('en-US')}
                        </span>
                        {property.operation === 'ALQUILER' && <span className="text-xs text-white/50">/mes</span>}
                      </div>
                    </div>
                  </div>

                  {/* Features & Action Footer */}
                  <div className="mt-4 pt-4 border-t border-white/5 space-y-4">
                    {/* Size and specs */}
                    {(property.bedrooms || property.bathrooms || property.area) && (
                      <div className="flex gap-3 text-xs text-white/50 font-medium">
                        {property.bedrooms && (
                          <div className="flex items-center gap-1">
                            <Bed size={13} className="text-amber-500/70" />
                            <span>{property.bedrooms} Rec</span>
                          </div>
                        )}
                        {property.bathrooms && (
                          <div className="flex items-center gap-1">
                            <Bath size={13} className="text-amber-500/70" />
                            <span>{property.bathrooms} Baños</span>
                          </div>
                        )}
                        {property.area && (
                          <div className="flex items-center gap-1">
                            <Building2 size={13} className="text-amber-500/70" />
                            <span>{property.area} m²</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex items-center justify-between pt-1">
                      <button 
                        onClick={() => openShareModal(property)}
                        className="text-xs bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/40 text-amber-400 px-3 py-1.5 rounded-lg transition-all font-semibold flex items-center gap-1.5"
                      >
                        <Share2 size={13} /> Compartir
                      </button>

                      <div className="flex gap-2">
                        <button 
                          onClick={() => openEditModal(property)}
                          className="p-1.5 bg-white/5 hover:bg-blue-500/20 rounded-lg text-white/60 hover:text-blue-400 border border-white/5 hover:border-blue-500/20 transition-all"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(property.id)}
                          className="p-1.5 bg-white/5 hover:bg-red-500/20 rounded-lg text-white/60 hover:text-red-400 border border-white/5 hover:border-red-500/20 transition-all"
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Form Modal */}
      <Modal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        title={isEditing ? 'Editar Propiedad' : 'Nueva Propiedad'}
        size="lg"
      >
        <PropertyForm 
          onClose={() => setIsFormOpen(false)} 
          onSuccess={() => {
            setIsFormOpen(false);
            fetchProperties();
          }}
          isEditing={isEditing}
          property={selectedProperty ?? undefined}
        />
      </Modal>

      {/* Share Modal */}
      {selectedProperty && (
        <ShareModal 
          isOpen={isShareOpen} 
          onClose={() => setIsShareOpen(false)} 
          property={selectedProperty} 
        />
      )}

    </motion.div>
  );
}
