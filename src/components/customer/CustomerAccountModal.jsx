import React, { useState, useEffect } from 'react';
import {
  X,
  UserRound,
  LogOut,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Clock,
  Mail,
  HelpCircle,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const CustomerAccountModal = ({ isOpen, onClose, initialMode = 'signin', initialEmail = '' }) => {
  const {
    authUser,
    profile,
    isSupabaseConfigured,
    signIn,
    signUp,
    requestPasswordReset,
    resendVerificationEmail,
    signOut
  } = useRestaurant();

  const [mode, setMode] = useState(initialMode || 'signin'); // 'signin' | 'signup' | 'forgot_password'
  const [name, setName] = useState('');
  const [email, setEmail] = useState(initialEmail || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info'); // 'info' | 'success' | 'error' | 'rate_limit'
  const [busy, setBusy] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  // Sync mode and email when initialMode, initialEmail or isOpen changes
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode || 'signin');
      if (initialEmail) {
        setEmail(initialEmail);
      }
      setMessage('');
    }
  }, [isOpen, initialMode, initialEmail]);

  // Cooldown countdown timer effect
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const interval = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  if (!isOpen) return null;

  const submit = async (event) => {
    event.preventDefault();
    if (cooldownSeconds > 0) return;

    setBusy(true);
    setMessage('');

    try {
      if (mode === 'signup') {
        const data = await signUp(name, email, password);
        if (data?.session) {
          setMessageType('success');
          setMessage('Account created and signed in successfully! Your cart and orders are now synced.');
        } else if (data?.user && (!data.user.identities || data.user.identities.length === 0)) {
          setMessageType('error');
          setMessage('An account with this email already exists. Please sign in instead.');
          setMode('signin');
        } else {
          setMessageType('success');
          setMessage('Account registered! A confirmation email has been sent to your inbox. Please click the link to verify your account, then sign in.');
          setMode('signin');
        }
      } else if (mode === 'forgot_password') {
        if (!email.trim()) {
          setMessageType('error');
          setMessage('Please enter your registered email address.');
          return;
        }
        await requestPasswordReset(email);
        setMessageType('success');
        setMessage(
          `Password reset link sent! A secure link was sent to ${email}. Please check your inbox (and spam folder), then click the link to reset your password.`
        );
      } else {
        await signIn(email, password);
        setMessageType('success');
        setMessage('Signed in successfully! Your cart and orders are private to your account.');
      }
    } catch (error) {
      const errText = error?.message || 'Could not authenticate.';
      const isRateLimit =
        error?.code === 'over_email_send_rate_limit' ||
        error?.status === 429 ||
        errText.toLowerCase().includes('rate limit') ||
        errText.toLowerCase().includes('over_email_send_rate_limit') ||
        errText.toLowerCase().includes('only request this once every');

      if (isRateLimit) {
        setMessageType('rate_limit');
        setCooldownSeconds(60); // 60s cooldown to prevent repeated rejected requests
        setMessage(
          'Email verification or reset rate limit reached. Supabase temporarily limits outgoing emails (~3–4/hr on default mailer) to protect your project. Please wait 60 seconds before trying again, or check your inbox/spam for a previously sent email.'
        );
      } else if (errText.includes('Email not confirmed')) {
        setMessageType('error');
        setMessage(
          'Your email address has not been verified yet. Please click the verification link in your email, or request a new verification link below.'
        );
      } else if (errText.includes('Invalid login credentials')) {
        setMessageType('error');
        setMessage('Invalid email or password. Please verify your credentials or use "Forgot Password?" below.');
      } else if (
        errText.toLowerCase().includes('error sending') ||
        errText.toLowerCase().includes('email provider') ||
        errText.toLowerCase().includes('smtp')
      ) {
        setMessageType('error');
        setMessage(
          'Could not send email. Supabase encountered an error dispatching the email. Please ensure your email is registered, or verify Supabase SMTP settings in your project dashboard.'
        );
      } else {
        setMessageType('error');
        setMessage(errText);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email || cooldownSeconds > 0) return;
    setBusy(true);
    setMessage('');
    try {
      await resendVerificationEmail(email);
      setMessageType('success');
      setCooldownSeconds(60);
      setMessage('A new confirmation email was requested. Please check your inbox and spam folder.');
    } catch (error) {
      const errText = error?.message || 'Could not resend email.';
      if (
        error?.code === 'over_email_send_rate_limit' ||
        error?.status === 429 ||
        errText.toLowerCase().includes('rate limit')
      ) {
        setMessageType('rate_limit');
        setCooldownSeconds(60);
        setMessage('Email rate limit active. Please wait 60 seconds before requesting another email.');
      } else {
        setMessageType('error');
        setMessage(errText);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setMessage('');
      onClose();
    } catch (error) {
      setMessageType('error');
      setMessage(error.message || 'Could not sign out.');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <section className="w-full max-w-md overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-2xl animate-scale-up">
        {/* Header */}
        <header className="flex items-center justify-between bg-[#14452F] p-5 text-white">
          <div className="flex items-center gap-3">
            <UserRound className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="font-serif text-lg font-bold">
                {mode === 'forgot_password'
                  ? 'Reset Password'
                  : mode === 'signup'
                  ? 'Create Customer Account'
                  : 'Customer Account'}
              </h2>
              <p className="text-xs text-amber-200">
                {mode === 'forgot_password'
                  ? 'We will send a reset link to your email'
                  : 'Personal account for private orders, cart & address'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close account"
            className="rounded-full bg-emerald-950/60 p-2 text-amber-200 hover:bg-emerald-950 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {authUser ? (
          <div className="space-y-4 p-6">
            <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 border border-emerald-200 text-emerald-950">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-bold">
                  {profile?.display_name || authUser.email?.split('@')[0]}
                </p>
                <p className="text-xs text-slate-500">{authUser.email}</p>
                <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  Role: {profile?.role || 'Customer'}
                </span>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 hover:bg-rose-800 px-4 py-3 text-sm font-bold text-white transition active:scale-98"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 p-6">
            {!isSupabaseConfigured && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Supabase Credentials Required</span>
                </div>
                <p className="leading-relaxed">
                  To register real customer accounts, connect your Supabase project by adding your credentials to <code>Hotel/.env</code>:
                </p>
                <pre className="bg-amber-100/80 p-2 rounded-lg font-mono text-[11px] overflow-x-auto text-slate-800 select-all">
                  VITE_SUPABASE_URL=https://&lt;your-project-ref&gt;.supabase.co{'\n'}
                  VITE_SUPABASE_ANON_KEY=eyJ...
                </pre>
              </div>
            )}

            {mode === 'signup' && (
              <label className="block text-xs font-bold text-slate-700">
                Your Full Name *
                <input
                  required
                  autoComplete="name"
                  placeholder="e.g. Ramesh Iyer"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#14452F] outline-none"
                />
              </label>
            )}

            {/* Email Address */}
            <label className="block text-xs font-bold text-slate-700">
              {mode === 'forgot_password'
                ? 'Registered Gmail or Email Address *'
                : 'Email Address *'}
              <input
                required
                type="email"
                autoComplete="email"
                placeholder="yourname@gmail.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#14452F] outline-none"
              />
              {mode === 'forgot_password' && (
                <span className="mt-1 block font-normal text-slate-500 text-[11px]">
                  We will send a password reset link to this address.
                </span>
              )}
            </label>

            {/* Password input (Hidden in forgot_password mode) */}
            {mode !== 'forgot_password' && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">
                    Password *
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot_password');
                        setMessage('');
                      }}
                      className="text-xs font-bold text-amber-800 hover:text-amber-950 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <input
                  required
                  minLength={8}
                  type="password"
                  placeholder="••••••••"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#14452F] outline-none"
                />
                {mode === 'signup' && (
                  <span className="mt-1 block font-normal text-slate-500 text-[11px]">
                    Must be at least 8 characters.
                  </span>
                )}
              </div>
            )}

            {/* Rate Limit and Informative Messages */}
            {message && (
              <div
                className={`p-3.5 rounded-2xl text-xs space-y-2 ${
                  messageType === 'rate_limit'
                    ? 'bg-amber-50 text-amber-950 border border-amber-300'
                    : messageType === 'success'
                    ? 'bg-emerald-50 text-emerald-950 border border-emerald-200'
                    : messageType === 'error'
                    ? 'bg-rose-50 text-rose-950 border border-rose-200'
                    : 'bg-slate-50 text-slate-800 border border-slate-200'
                }`}
              >
                <div className="flex items-start gap-2">
                  {messageType === 'rate_limit' ? (
                    <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  ) : messageType === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <p className="leading-relaxed flex-1">{message}</p>
                </div>

                {messageType === 'rate_limit' && (
                  <div className="pt-2 border-t border-amber-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-amber-900">
                      Already have an email in your inbox?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setMessage('');
                      }}
                      className="font-bold text-[#14452F] underline hover:text-emerald-900 flex items-center gap-1"
                    >
                      <span>Go to Sign in</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Submit Button with Cooldown countdown */}
            <button
              type="submit"
              disabled={busy || !isSupabaseConfigured || cooldownSeconds > 0}
              className="w-full rounded-xl bg-[#14452F] hover:bg-emerald-950 px-4 py-3 text-sm font-bold text-white transition active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xs"
            >
              {busy ? (
                <span>Please wait…</span>
              ) : cooldownSeconds > 0 ? (
                <>
                  <Clock className="w-4 h-4 text-amber-300 animate-spin-slow" />
                  <span>Rate limited — wait {cooldownSeconds}s</span>
                </>
              ) : mode === 'forgot_password' ? (
                <>
                  <Mail className="w-4 h-4 text-amber-300" />
                  <span>Send Password Reset Link</span>
                </>
              ) : mode === 'signin' ? (
                <>
                  <KeyRound className="w-4 h-4 text-amber-300" />
                  <span>Sign in</span>
                </>
              ) : (
                <>
                  <UserRound className="w-4 h-4 text-amber-300" />
                  <span>Create Account</span>
                </>
              )}
            </button>

            {/* Secondary Options and Mode Switchers */}
            <div className="space-y-2 pt-1 text-center">
              {mode === 'forgot_password' ? (
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setMessage('');
                  }}
                  className="text-xs font-bold text-emerald-900 hover:underline flex items-center justify-center gap-1 mx-auto"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Remember your password? Back to Sign in</span>
                </button>
              ) : (
                <>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      disabled={!email || busy || cooldownSeconds > 0}
                      onClick={handleResendVerification}
                      className="text-[11px] text-slate-500 hover:text-slate-800 disabled:opacity-40 underline block mx-auto"
                    >
                      Didn't receive verification email? Click to resend
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMode(mode === 'signin' ? 'signup' : 'signin');
                      setMessage('');
                    }}
                    className="w-full text-center text-xs font-bold text-emerald-900 hover:underline block"
                  >
                    {mode === 'signin'
                      ? "Don't have an account? Create one now"
                      : 'Already registered? Sign in to your account'}
                  </button>
                </>
              )}
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
