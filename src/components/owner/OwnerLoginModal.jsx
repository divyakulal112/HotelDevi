import React, { useState } from 'react';
import { X, Lock, ChefHat, KeyRound } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const OwnerLoginModal = ({ isOpen, onClose }) => {
  const { ownerLogin, isSupabaseConfigured } = useRestaurant();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleLogin = async (event) => {
    event.preventDefault();
    setBusy(true);
    setErrorMessage('');
    const result = await ownerLogin(email, password);
    setBusy(false);
    if (result === true || result?.success) {
      setEmail('');
      setPassword('');
      onClose();
    } else {
      setErrorMessage(result?.error || 'Sign in failed or this account is not an owner.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between bg-[#14452F] p-5 text-white">
          <div className="flex items-center gap-2.5">
            <ChefHat className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-serif text-base font-bold">Owner Portal</h3>
              <p className="text-[11px] text-amber-200">Sri Devi Hotel</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close owner login" className="rounded-full bg-emerald-950/60 p-2 text-amber-200">
            <X className="h-4 w-4" />
          </button>
        </header>
        <form onSubmit={handleLogin} className="space-y-4 p-5">
          <div className="text-center">
            <Lock className="mx-auto mb-2 h-6 w-6 text-emerald-800" />
            <p className="text-xs text-slate-600">Sign in with an owner account enabled in Supabase.</p>
          </div>
          {!isSupabaseConfigured && (
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              Configure Supabase to enable secure owner access. The demo PIN has been removed.
            </p>
          )}
          <input required type="email" autoComplete="username" placeholder="Owner email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          <input required type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          {errorMessage && <p role="alert" className="text-center text-xs text-rose-700">{errorMessage}</p>}
          <button disabled={busy || !isSupabaseConfigured} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#14452F] px-4 py-3 text-xs font-bold text-white disabled:opacity-50">
            <KeyRound className="h-4 w-4 text-amber-300" />
            {busy ? 'Signing in…' : 'Sign in to Owner Portal'}
          </button>
        </form>
      </div>
    </div>
  );
};
