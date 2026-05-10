import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, Image, Globe, Lock } from 'lucide-react';
import { createTrip } from '../api';
import AppLayout from '../components/AppLayout';

const schema = z.object({
  name: z.string().min(2, 'Trip name required'),
  description: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  cover_photo: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  is_public: z.boolean().optional(),
});

const SAMPLE_COVERS = [
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800',
  'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800',
];

export default function CreateTrip() {
  const navigate = useNavigate();
  const [selectedCover, setSelectedCover] = useState('');
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { is_public: false },
  });

  const coverPhoto = watch('cover_photo');

  const onSubmit = async (data) => {
    try {
      const res = await createTrip({ ...data, cover_photo: data.cover_photo || selectedCover || null });
      toast.success('Trip created! 🗺️');
      navigate(`/trips/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create trip');
    }
  };

  const pickCover = (url) => {
    setSelectedCover(url);
    setValue('cover_photo', url);
  };

  const previewImg = coverPhoto || selectedCover;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sand-500 hover:text-charcoal font-body font-medium mb-6 transition-colors">
          <ArrowLeft size={18} /> Back
        </button>

        <h1 className="page-title mb-1">Plan New Trip</h1>
        <p className="font-body text-sand-500 mb-8">Fill in the details to start building your itinerary.</p>

        {/* Cover preview */}
        {previewImg && (
          <div className="relative h-48 rounded-2xl overflow-hidden mb-6 shadow-card">
            <img src={previewImg} alt="Cover" className="w-full h-full object-cover" />
            <div className="absolute inset-0 cover-overlay" />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="card p-6 space-y-5">
            <div>
              <label className="input-label">Trip Name *</label>
              <input {...register('name')} placeholder="e.g. Summer in Southeast Asia" className="input-field" />
              {errors.name && <p className="input-error">{errors.name.message}</p>}
            </div>
            <div>
              <label className="input-label">Description</label>
              <textarea {...register('description')} rows={3} placeholder="What's this trip about?" className="input-field resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Start Date</label>
                <input {...register('start_date')} type="date" className="input-field" />
              </div>
              <div>
                <label className="input-label">End Date</label>
                <input {...register('end_date')} type="date" className="input-field" />
              </div>
            </div>
          </div>

          {/* Cover photo */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Image size={18} className="text-terracotta-500" />
              <h3 className="font-body font-semibold text-charcoal">Cover Photo</h3>
            </div>
            <div>
              <label className="input-label">Image URL</label>
              <input {...register('cover_photo')} placeholder="https://..." className="input-field mb-4" />
              {errors.cover_photo && <p className="input-error">{errors.cover_photo.message}</p>}
            </div>
            <p className="text-xs text-sand-500 mb-3 font-body">Or pick a quick cover:</p>
            <div className="grid grid-cols-4 gap-2">
              {SAMPLE_COVERS.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => pickCover(url)}
                  className={`relative h-16 rounded-xl overflow-hidden border-2 transition-all ${selectedCover === url ? 'border-terracotta-500 scale-95' : 'border-transparent hover:border-terracotta-200'}`}
                >
                  <img src={url} alt="cover option" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Visibility */}
          <div className="card p-5">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input type="checkbox" {...register('is_public')} className="sr-only peer" />
                <div className="w-11 h-6 bg-sand-200 rounded-full peer peer-checked:bg-terracotta-500 transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
              </div>
              <div className="flex items-center gap-2">
                {watch('is_public') ? <Globe size={16} className="text-forest-500" /> : <Lock size={16} className="text-sand-400" />}
                <span className="font-body font-medium text-charcoal">
                  {watch('is_public') ? 'Public — shareable via link' : 'Private — only you can see this'}
                </span>
              </div>
            </label>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {isSubmitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Trip →'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
