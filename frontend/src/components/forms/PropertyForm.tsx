'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Loader2 } from 'lucide-react';

interface PropertyData {
  id?: string;
  title?: string;
  description?: string;
  type?: string;
  operation?: string;
  price?: number | string;
  currency?: string;
  area?: number | string;
  bedrooms?: number | string;
  bathrooms?: number | string;
  address?: string;
  city?: string;
  state?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  status?: string;
  features?: string[] | string;
  isPublished?: boolean;
  images?: string[];
}

interface PropertyFormData {
  title: string;
  description: string;
  type: string;
  operation: string;
  price: string;
  currency: string;
  area: string;
  bedrooms: string;
  bathrooms: string;
  address: string;
  city: string;
  state: string;
  latitude: string;
  longitude: string;
  status: string;
  features: string;
  isPublished: boolean;
}

interface PropertyFormProps {
  onClose: () => void;
  onSuccess: () => void;
  property?: PropertyData;
  isEditing?: boolean;
}

export default function PropertyForm({ 
  onClose, 
  onSuccess, 
  property, 
  isEditing = false 
}: PropertyFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [images, setImages] = useState<string[]>(property?.images || []);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [formData, setFormData] = useState<PropertyFormData>({
    title: property?.title || '',
    description: property?.description || '',
    type: property?.type || 'CASA',
    operation: property?.operation || 'VENTA',
    price: property?.price?.toString() || '',
    currency: property?.currency || 'USD',
    area: property?.area?.toString() || '',
    bedrooms: property?.bedrooms?.toString() || '',
    bathrooms: property?.bathrooms?.toString() || '',
    address: property?.address || '',
    city: property?.city || '',
    state: property?.state || '',
    latitude: property?.latitude !== undefined && property?.latitude !== null ? property.latitude.toString() : '',
    longitude: property?.longitude !== undefined && property?.longitude !== null ? property.longitude.toString() : '',
    status: property?.status || 'DISPONIBLE',
    features: Array.isArray(property?.features) ? property.features.join(', ') : property?.features || '',
    isPublished: property?.isPublished || false,
  });

  const handleExtractCoords = (url: string) => {
    if (!url.trim()) return;
    
    // Pattern 1: @lat,lng
    const atPattern = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
    // Pattern 2: q=lat,lng
    const qPattern = /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/;
    // Pattern 3: generic lat,lng
    const genericPattern = /(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/;

    let match = url.match(atPattern);
    if (!match) match = url.match(qPattern);
    if (!match) match = url.match(genericPattern);

    if (match && match[1] && match[2]) {
      setFormData(prev => ({
        ...prev,
        latitude: match[1],
        longitude: match[2]
      }));
      setError('');
    } else {
      setError('No se pudieron extraer coordenadas del enlace. Intenta copiar un enlace que contenga la latitud y longitud (ej. @-0.1806,-78.4678).');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddImage = () => {
    if (!newImageUrl.trim()) return;
    if (images.length >= 15) {
      setError('Máximo 15 fotos permitidas por propiedad');
      return;
    }
    if (!newImageUrl.startsWith('http://') && !newImageUrl.startsWith('https://')) {
      setError('Por favor, introduce una URL válida que empiece por http:// o https://');
      return;
    }
    setImages(prev => [...prev, newImageUrl.trim()]);
    setNewImageUrl('');
    setError('');
  };

  const handleRemoveImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddDemoImages = () => {
    const demos = [
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'
    ];
    const availableSlots = 15 - images.length;
    const toAdd = demos.slice(0, availableSlots);
    setImages(prev => [...prev, ...toAdd]);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price.toString()),
        area: formData.area ? parseFloat(formData.area.toString()) : null,
        bedrooms: formData.bedrooms ? parseInt(formData.bedrooms.toString()) : null,
        bathrooms: formData.bathrooms ? parseInt(formData.bathrooms.toString()) : null,
        latitude: formData.latitude ? parseFloat(formData.latitude.toString()) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude.toString()) : null,
        features: formData.features ? formData.features.split(',').map((f: string) => f.trim()).filter(Boolean) : [],
        images: images,
      };

      if (isEditing && property?.id) {
        await api.put(`/properties/${property.id}`, payload);
      } else {
        await api.post('/properties', payload);
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      console.error('Error saving property:', err);
      setError('Error al guardar propiedad');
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
          <label className="block text-sm font-medium text-white/70 mb-2">Título</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500 transition-colors"
            placeholder="Ej: Casa moderna en zona residencial"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Tipo</label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          >
            <option value="CASA">Casa</option>
            <option value="APARTAMENTO">Apartamento</option>
            <option value="TERRENO">Terreno</option>
            <option value="LOCAL">Local</option>
            <option value="OFICINA">Oficina</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Descripción</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500 transition-colors"
          placeholder="Descripción detallada de la propiedad"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Operación</label>
          <select
            name="operation"
            value={formData.operation}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          >
            <option value="VENTA">Venta</option>
            <option value="ALQUILER">Alquiler</option>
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
            <option value="DISPONIBLE">Disponible</option>
            <option value="RESERVADA">Reservada</option>
            <option value="VENDIDA">Vendida</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Precio y Moneda</label>
          <div className="flex gap-2">
            <select
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              className="px-2 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500 text-sm shrink-0 w-24"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="MXN">MXN ($)</option>
            </select>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
              placeholder="0"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Área (m²)</label>
          <input
            type="number"
            name="area"
            value={formData.area}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
            placeholder="0"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Recámaras</label>
          <input
            type="number"
            name="bedrooms"
            value={formData.bedrooms}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Baños</label>
          <input
            type="number"
            name="bathrooms"
            value={formData.bathrooms}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
            placeholder="0"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Dirección Exacta</label>
        <input
          type="text"
          name="address"
          value={formData.address}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          placeholder="Ej: Av. 12 de Octubre y Lincoln"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Ciudad</label>
          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
            placeholder="Ej: Quito"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">Provincia/Estado</label>
          <input
            type="text"
            name="state"
            value={formData.state}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
            placeholder="Ej: Pichincha"
          />
        </div>
      </div>

      {/* Google Maps Coordinates segment */}
      <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-semibold text-white">
            Ubicación Geográfica (Google Maps)
          </label>
          <span className="text-xs text-white/50">Opcional</span>
        </div>
        
        <p className="text-xs text-white/60">
          Agrega las coordenadas de la propiedad o pega un enlace de Google Maps para extraerlas automáticamente.
        </p>

        <div>
          <label className="block text-[11px] font-medium text-white/50 mb-1">
            Pegar enlace de Google Maps para auto-extraer
          </label>
          <input
            type="text"
            placeholder="Pegar enlace de Google Maps aquí (ej. https://maps.google.com/?q=-0.1806,-78.4678)"
            onChange={(e) => handleExtractCoords(e.target.value)}
            className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-white/50 mb-1">Latitud</label>
            <input
              type="number"
              step="any"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
              placeholder="Ej: -0.180653"
              className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-white/50 mb-1">Longitud</label>
            <input
              type="number"
              step="any"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
              placeholder="Ej: -78.467838"
              className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">Características (separadas por coma)</label>
        <input
          type="text"
          name="features"
          value={formData.features}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-amber-500"
          placeholder="Ej: Piscina, Ascensor, Garaje"
        />
      </div>

      <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-4 rounded-lg">
        <input
          type="checkbox"
          id="isPublished"
          name="isPublished"
          checked={formData.isPublished}
          onChange={handleChange}
          className="w-5 h-5 rounded border-white/10 text-amber-500 focus:ring-0 focus:ring-offset-0 bg-white/5 cursor-pointer"
        />
        <div>
          <label htmlFor="isPublished" className="block text-sm font-semibold text-white cursor-pointer">
            Publicar en el portal web público
          </label>
          <span className="text-xs block text-white/50 leading-tight">
            Si está activado, los clientes podrán ver esta propiedad públicamente en tu portal web.
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label className="block text-sm font-medium text-white/70">
            Fotos de la propiedad ({images.length}/15)
          </label>
          <button
            type="button"
            onClick={handleAddDemoImages}
            disabled={images.length >= 15}
            className="text-xs text-amber-400 hover:text-amber-300 disabled:opacity-50 transition-colors font-medium"
          >
            + Añadir Fotos Demo
          </button>
        </div>
        
        <div className="flex gap-2">
          <input
            type="text"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-amber-500"
            placeholder="Introduce URL de imagen (Supabase Storage...)"
          />
          <button
            type="button"
            onClick={handleAddImage}
            className="px-4 py-2 bg-white/10 border border-white/10 rounded-lg text-white text-sm hover:bg-white/20 transition-colors font-semibold"
          >
            Añadir
          </button>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 bg-white/5 p-3 rounded-lg border border-white/10 max-h-[180px] overflow-y-auto">
            {images.map((imgUrl, idx) => (
              <div key={idx} className="relative group aspect-square rounded-md overflow-hidden bg-slate-900 border border-white/10">
                <img
                  src={imgUrl}
                  alt={`Propiedad ${idx + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=150&q=50';
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-1 right-1 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors opacity-100 sm:opacity-0 group-hover:opacity-100"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 4.293z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <div className="text-red-400 text-sm mt-2 font-medium">{error}</div>}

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
          {isEditing ? 'Actualizar' : 'Crear'} Propiedad
        </button>
      </div>
    </form>
  );
}
