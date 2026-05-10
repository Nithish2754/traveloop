import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { User, Camera, Globe, Trash2, AlertTriangle } from 'lucide-react';
import { updateUser, deleteAccount } from '../api';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';

const schema = z.object({
  name: z.string().min(2, 'Name too short'),
  email: z.string().email('Valid email required'),
  profile_photo: z.string().url().optional().or(z.literal('')),
  language_pref: z.string().optional(),
});

const LANGUAGES = [
  { code: 'en', label: 'English' }, { code: 'fr', label: 'French' },
  { code: 'es', label: 'Spanish' }, { code: 'de', label: 'German' },
  { code: 'ja', label: 'Japanese' }, { code: 'pt', label: 'Portuguese' },
];

export default function UserProfile() {
  const { user, setUser, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name || '', email: user?.email || '', profile_photo: user?.profile_photo || '', language_pref: user?.language_pref || 'en' },
  });

  const photoVal = watch('profile_photo');

  const onSubmit = async (data) => {
    try {
      const res = await updateUser(data);
      setUser(res.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteAccount();
      logoutUser();
      toast.success('Account deleted');
      navigate('/login');
    } catch { toast.error('Failed to delete account'); setDeleting(false); }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="page-title mb-8">Profile & Settings</h1>

        {/* Avatar */}
        <div className="card p-6 mb-5 flex items-center gap-5">
          <div className="relative">
            {photoVal || user?.profile_photo ? (
              <img src={photoVal || user?.profile_photo} alt={user?.name} className="w-20 h-20 rounded-full object-cover border-4 border-terracotta-100" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-terracotta-100 flex items-center justify-center border-4 border-terracotta-100">
                <span className="font-display font-bold text-3xl text-terracotta-500">{user?.name?.charAt(0)}</span>
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-terracotta-500 rounded-full flex items-center justify-center">
              <Camera size={12} className="text-white" />
            </div>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-charcoal">{user?.name}</h2>
            <p className="text-sand-500 font-body text-sm">{user?.email}</p>
            <p className="text-xs text-sand-400 mt-0.5">Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : '—'}</p>
          </div>
        </div>

        {/* Edit form */}
        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4 mb-5">
          <h3 className="font-display text-lg font-bold mb-1">Edit Information</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Full Name</label>
              <input {...register('name')} className="input-field" />
              {errors.name && <p className="input-error">{errors.name.message}</p>}
            </div>
            <div>
              <label className="input-label">Email</label>
              <input {...register('email')} type="email" className="input-field" />
              {errors.email && <p className="input-error">{errors.email.message}</p>}
            </div>
          </div>
          <div>
            <label className="input-label flex items-center gap-2"><Globe size={14} /> Language Preference</label>
            <select {...register('language_pref')} className="input-field">
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label flex items-center gap-2"><Camera size={14} /> Profile Photo URL</label>
            <input {...register('profile_photo')} placeholder="https://..." className="input-field" />
            {errors.profile_photo && <p className="input-error">{errors.profile_photo.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full flex items-center justify-center gap-2">
            {isSubmitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <User size={16} />}
            Save Changes
          </button>
        </form>

        {/* Danger zone */}
        <div className="card p-5 border-2 border-red-100">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-red-500" />
            <h3 className="font-body font-bold text-red-600">Danger Zone</h3>
          </div>
          <p className="font-body text-sm text-sand-500 mb-4">Permanently delete your account and all associated trips. This cannot be undone.</p>
          <button onClick={() => setShowDeleteModal(true)} className="btn-danger text-sm px-4 py-2">Delete Account</button>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 size={18} className="text-red-500" />
              </div>
              <h3 className="font-display text-xl font-bold">Delete Account?</h3>
            </div>
            <p className="font-body text-sand-500 mb-6">All your trips, itineraries, and data will be permanently deleted. This action cannot be reversed.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="btn-danger flex-1">
                {deleting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
