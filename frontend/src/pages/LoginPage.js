import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Compass, Eye, EyeOff, ArrowRight, Globe } from 'lucide-react';
import { login, signup } from '../api';
import { useAuth } from '../context/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'At least 6 characters'),
});
const signupSchema = loginSchema.extend({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords don't match", path: ['confirmPassword'],
});

const HERO_IMG = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600&q=80';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const schema = mode === 'login' ? loginSchema : signupSchema;
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    try {
      const res = mode === 'login' ? await login(data) : await signup(data);
      loginUser(res.data.token, res.data.user);
      toast.success(`Welcome${mode === 'signup' ? `, ${res.data.user.name}` : ' back'}! ✈️`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    }
  };

  const switchMode = () => { setMode(m => m === 'login' ? 'signup' : 'login'); reset(); };

  return (
    <div className="min-h-screen flex">
      {/* Left hero panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src={HERO_IMG} alt="Travel" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-900/80 via-forest-700/60 to-terracotta-600/40" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Compass size={22} />
            </div>
            <span className="font-display font-bold text-2xl">Traveloop</span>
          </div>
          <div>
            <p className="font-display text-5xl font-bold leading-tight mb-4">
              The World<br />Awaits You.
            </p>
            <p className="font-body text-white/75 text-lg leading-relaxed max-w-sm">
              Plan extraordinary journeys, curate perfect itineraries, and travel smarter with your personal trip planner.
            </p>
            <div className="flex items-center gap-6 mt-8">
              {['20+ Cities', 'Drag & Drop', 'Budget Tracker'].map(f => (
                <div key={f} className="flex items-center gap-2">
                  <Globe size={14} className="text-terracotta-300" />
                  <span className="text-sm text-white/70 font-body">{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-cream">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-terracotta-500 flex items-center justify-center">
              <Compass size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-xl text-charcoal">Traveloop</span>
          </div>

          <div className="animate-slide-up">
            <h1 className="font-display text-3xl font-bold text-charcoal mb-1">
              {mode === 'login' ? 'Welcome back' : 'Create account'}
            </h1>
            <p className="font-body text-sand-500 mb-8">
              {mode === 'login' ? 'Sign in to your Traveloop account' : 'Start planning your next adventure'}
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="input-label">Full Name</label>
                  <input {...register('name')} placeholder="Alex Wanderer" className="input-field" />
                  {errors.name && <p className="input-error">{errors.name.message}</p>}
                </div>
              )}
              <div>
                <label className="input-label">Email Address</label>
                <input {...register('email')} type="email" placeholder="you@example.com" className="input-field" />
                {errors.email && <p className="input-error">{errors.email.message}</p>}
              </div>
              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="••••••••" className="input-field pr-12" />
                  <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sand-400 hover:text-charcoal transition-colors">
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <p className="input-error">{errors.password.message}</p>}
              </div>
              {mode === 'signup' && (
                <div>
                  <label className="input-label">Confirm Password</label>
                  <input {...register('confirmPassword')} type="password" placeholder="••••••••" className="input-field" />
                  {errors.confirmPassword && <p className="input-error">{errors.confirmPassword.message}</p>}
                </div>
              )}
              {mode === 'login' && (
                <div className="flex justify-end">
                  <button type="button" className="text-sm text-terracotta-500 hover:text-terracotta-700 font-semibold transition-colors">
                    Forgot password?
                  </button>
                </div>
              )}
              <button type="submit" disabled={isSubmitting} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight size={16} /></>
                )}
              </button>
            </form>

            <p className="text-center mt-6 font-body text-sand-500">
              {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
              {' '}
              <button onClick={switchMode} className="text-terracotta-500 font-semibold hover:text-terracotta-700 transition-colors">
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>

            {mode === 'login' && (
              <div className="mt-4 p-3 bg-sand-50 rounded-xl border border-sand-200 text-center">
                <p className="text-xs text-sand-500 font-body">
                  Demo: <span className="font-semibold text-charcoal">demo@traveloop.com</span> / <span className="font-semibold text-charcoal">demo1234</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
