import React, { useState, useEffect } from 'react';
import {
  X,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import { supabase } from '../../services/supabaseClient';
import { parseRecoveryUrl, cleanRecoveryUrl } from '../../utils/authRecovery';

export const ResetPasswordModal = ({
  isOpen,
  onClose,
  onSuccess,
  onRequestNewLink,
}) => {
  const { authUser, updatePassword, signOut } = useRestaurant();

  // Recovery state machine: 'verifying' | 'ready' | 'submitting' | 'success' | 'error'
  const [recoveryStatus, setRecoveryStatus] = useState('verifying');
  const [errorMessage, setErrorMessage] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');

  // Password fields state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setRecoveryStatus('verifying');
      setErrorMessage('');
      setNewPassword('');
      setConfirmPassword('');
      setValidationError('');
      return;
    }

    let isMounted = true;
    let authSubscription = null;
    let fallbackTimer = null;

    const checkAndEstablishRecoverySession = async () => {
      // 1. First, inspect URL for explicit error parameters (e.g. otp_expired)
      const urlInfo = parseRecoveryUrl();
      if (urlInfo.urlError) {
        if (!isMounted) return;
        setRecoveryStatus('error');
        setErrorMessage(urlInfo.urlError);
        return;
      }

      // 2. Check if authUser is already established in context
      if (authUser?.email) {
        if (!isMounted) return;
        setRecoveryEmail(authUser.email);
        setRecoveryStatus('ready');
        return;
      }

      // 3. Check if supabase client has an active session
      if (supabase) {
        try {
          const { data: { session }, error } = await supabase.auth.getSession();
          if (!isMounted) return;
          if (error) {
            setRecoveryStatus('error');
            setErrorMessage(error.message || 'Could not verify recovery session.');
            return;
          }
          if (session?.user) {
            setRecoveryEmail(session.user.email || '');
            setRecoveryStatus('ready');
            return;
          }
        } catch (err) {
          console.warn('Error reading recovery session:', err);
        }
      }

      // 4. Set up an active onAuthStateChange listener to catch PASSWORD_RECOVERY
      if (supabase) {
        const { data } = supabase.auth.onAuthStateChange((event, session) => {
          if (!isMounted) return;
          if (event === 'PASSWORD_RECOVERY' || (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION'))) {
            if (authSubscription) {
              authSubscription.unsubscribe();
              authSubscription = null;
            }
            if (fallbackTimer) {
              clearTimeout(fallbackTimer);
              fallbackTimer = null;
            }
            setRecoveryEmail(session?.user?.email || '');
            setRecoveryStatus('ready');
          }
        });
        authSubscription = data?.subscription;
      }

      // 5. Fallback timer: allow up to 2 seconds for asynchronous URL token detection/PKCE
      fallbackTimer = setTimeout(async () => {
        if (!isMounted) return;
        if (authSubscription) {
          authSubscription.unsubscribe();
          authSubscription = null;
        }

        // Final check before showing error
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            setRecoveryEmail(session.user.email || '');
            setRecoveryStatus('ready');
            return;
          }
        }

        setRecoveryStatus('error');
        setErrorMessage(
          'Password recovery link is invalid, has expired, or was already used. Please request a fresh reset link.'
        );
      }, 2000);
    };

    checkAndEstablishRecoverySession();

    return () => {
      isMounted = false;
      if (authSubscription) {
        authSubscription.unsubscribe();
      }
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
      }
    };
  }, [isOpen, authUser]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (newPassword.length < 8) {
      setValidationError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setValidationError('Passwords do not match. Please verify and re-type.');
      return;
    }

    setRecoveryStatus('submitting');

    try {
      await updatePassword(newPassword);
      setRecoveryStatus('success');

      // Safely sign out the temporary recovery session and transition to sign-in
      setTimeout(async () => {
        try {
          await signOut();
        } catch {
          // ignore signout errors
        }
        cleanRecoveryUrl();
        if (onSuccess) {
          onSuccess(recoveryEmail || authUser?.email || '');
        } else if (onClose) {
          onClose();
        }
      }, 1600);
    } catch (error) {
      const errText = error?.message || 'Could not update password.';
      if (
        errText.toLowerCase().includes('session') ||
        errText.toLowerCase().includes('expired') ||
        errText.toLowerCase().includes('invalid') ||
        errText.toLowerCase().includes('jwt')
      ) {
        setRecoveryStatus('error');
        setErrorMessage(
          'Your password reset session has expired or is invalid. Please request a fresh reset link.'
        );
      } else {
        setRecoveryStatus('ready');
        setValidationError(errText);
      }
    }
  };

  const handleRequestFreshLink = () => {
    cleanRecoveryUrl();
    if (onRequestNewLink) {
      onRequestNewLink();
    } else if (onClose) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <section className="w-full max-w-md overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-2xl animate-scale-up">
        {/* Header */}
        <header className="flex items-center justify-between bg-[#14452F] p-5 text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-900/90 flex items-center justify-center text-amber-300">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold">Reset Your Password</h2>
              <p className="text-xs text-amber-200">Sri Devi Hotel • Customer Account Recovery</p>
            </div>
          </div>
          <button
            onClick={() => {
              cleanRecoveryUrl();
              onClose();
            }}
            aria-label="Close modal"
            className="rounded-full bg-emerald-950/60 p-2 text-amber-200 hover:bg-emerald-950 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Modal Body */}
        <div className="p-6">
          {/* 1. Verifying State */}
          {recoveryStatus === 'verifying' && (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full border-4 border-amber-200 border-t-[#14452F] animate-spin mx-auto" />
              <div className="space-y-1">
                <h3 className="font-serif text-base font-bold text-slate-800">
                  Verifying Security Link…
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Please wait a moment while Sri Devi Hotel establishes your secure recovery session.
                </p>
              </div>
            </div>
          )}

          {/* 2. Expired / Invalid Error State */}
          {recoveryStatus === 'error' && (
            <div className="space-y-4 text-center py-2">
              <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto shadow-inner">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif text-base font-bold text-slate-800">
                  Password Reset Link Expired or Invalid
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                  {errorMessage ||
                    'For your security, Supabase password recovery links expire after a short time and can only be used once. Please request a fresh reset link.'}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleRequestFreshLink}
                  className="w-full py-3 rounded-xl bg-[#14452F] hover:bg-emerald-950 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 active:scale-98 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                  <span>Request a Fresh Reset Link</span>
                </button>
              </div>
            </div>
          )}

          {/* 3. Password Updated Successfully State */}
          {recoveryStatus === 'success' && (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-slate-800">
                  Password Updated Successfully!
                </h3>
                <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                  Your new password is now active. Redirecting you to sign in with your new credentials…
                </p>
              </div>
            </div>
          )}

          {/* 4. Active Form (Ready or Submitting) */}
          {(recoveryStatus === 'ready' || recoveryStatus === 'submitting') && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {recoveryEmail && (
                <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                  <span className="truncate">
                    Account: <strong>{recoveryEmail}</strong>
                  </span>
                </div>
              )}

              {/* New Password */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    required
                    minLength={8}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter at least 8 characters"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    disabled={recoveryStatus === 'submitting'}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#14452F] outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <input
                    required
                    minLength={8}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Re-type new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (validationError) setValidationError('');
                    }}
                    disabled={recoveryStatus === 'submitting'}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#14452F] outline-none pr-10"
                  />
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <span className="text-[11px] text-rose-600 font-semibold block">
                    Passwords do not match yet.
                  </span>
                )}
                {confirmPassword && newPassword === confirmPassword && (
                  <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Passwords match!
                  </span>
                )}
              </div>

              {/* Error Alert */}
              {validationError && (
                <div className="p-3 rounded-xl text-xs bg-rose-50 text-rose-950 border border-rose-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <p className="leading-snug">{validationError}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={
                  recoveryStatus === 'submitting' ||
                  !newPassword ||
                  !confirmPassword ||
                  newPassword !== confirmPassword ||
                  newPassword.length < 8
                }
                className="w-full rounded-xl bg-[#14452F] hover:bg-emerald-950 px-4 py-3 text-sm font-bold text-white transition active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                {recoveryStatus === 'submitting' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    <span>Updating Password…</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4 text-amber-300" />
                    <span>Save New Password & Sign In</span>
                  </>
                )}
              </button>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={handleRequestFreshLink}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Need a fresh reset link? Click here
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
