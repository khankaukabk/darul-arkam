'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { authClient } from '@/lib/auth/client';
import { StaffRole } from "@/types/madrasha";
import {
  addAuthorizedStaffAction,
  listAuthorizedStaffAction,
  removeAuthorizedStaffAction,
} from '@/app/actions';

export function StaffAuthBox({
  title,
  staffLoading,
  isSignedIn,
  staffEmail,
  onAuthenticated,
  onSignOut,
}: {
  title: string;
  staffLoading: boolean;
  isSignedIn: boolean;
  staffEmail: string | null;
  onAuthenticated: () => Promise<void>;
  onSignOut: () => Promise<void>;
}) {
  const [usePassword, setUsePassword] = useState(false);
  const [pwMode, setPwMode] = useState<'signin' | 'signup'>('signin');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleGoogleSignIn() {
    setBusy(true);
    setError('');
    try {
      const res = await authClient.signIn.social({
        provider: 'google',
        callbackURL: window.location.origin,
      });
      if (res?.error) {
        setError(res.error.message || 'Could not start Google Sign-In.');
        setBusy(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
      setBusy(false);
    }
  }

  async function handleEmailOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (!otpSent) {
        const res = await fetch('/api/auth/email-otp/send-verification-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: email.trim(), type: 'sign-in' }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            data?.message || data?.error?.message || 'Could not send verification code.'
          );
        }
        setOtpSent(true);
      } else {
        const res = await fetch('/api/auth/sign-in/email-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: email.trim(), otp: otpCode.trim() }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.message || data?.error?.message || 'Invalid or expired code.');
        }

        // Verify the browser accepted the session cookie
        const sessionCheck = await authClient.getSession();
        if (!sessionCheck?.data?.user) {
          throw new Error(
            'Code accepted, but Safari blocked the localhost cookie over HTTP. Test in Chrome locally, or deploy to HTTPS.'
          );
        }
        await onAuthenticated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res =
        pwMode === 'signin'
          ? await authClient.signIn.email({ email: email.trim(), password })
          : await authClient.signUp.email({
              name: name.trim() || 'Madrasha Staff',
              email: email.trim(),
              password,
            });
      if (res.error) {
        setError(res.error.message || 'Invalid email or password.');
      } else {
        setPassword('');
        await onAuthenticated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Clean Institutional Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[11px] font-bold text-[#1D4ED8] tracking-wide uppercase">
          <ShieldCheck className="w-3.5 h-3.5" />
          Staff Portal
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B2545]">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
          Authorized access for Head Teachers, Faculty, and Office Staff.
        </p>
      </div>

      {staffLoading ? (
        <div className="py-6 flex flex-col items-center gap-2.5 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
          <span>Checking session...</span>
        </div>
      ) : !isSignedIn ? (
        <div className="space-y-5">
          {/* Primary 1-Tap Google Sign-In */}
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleSignIn}
            className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 hover:border-slate-400 text-[#0F172A] font-bold text-sm flex items-center justify-center gap-3 shadow-xs transition cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium">
            <div className="h-px bg-slate-200 flex-1" />
            <span>or continue with email</span>
            <div className="h-px bg-slate-200 flex-1" />
          </div>

          {/* Single Focused Form: Email Code OR Password */}
          {!usePassword ? (
            <form onSubmit={handleEmailOtpSubmit} className="space-y-3.5">
              {!otpSent ? (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Staff Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100 pl-10 pr-3.5 py-3 text-sm sm:text-base outline-none transition"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-100 flex items-start gap-2.5 text-xs text-[#0B2545]">
                    <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Code sent to {email}</span>
                      <span className="block text-slate-600 mt-0.5">
                        Enter the 6-digit code from your inbox below.
                      </span>
                    </div>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    required
                    maxLength={8}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="000000"
                    className="w-full rounded-xl bg-white border border-slate-300 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100 px-4 py-3.5 text-xl font-mono font-bold tracking-[0.4em] text-center outline-none transition"
                  />
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium leading-relaxed">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full bg-[#0B2545] hover:bg-[#133B6E] disabled:bg-slate-400 text-white font-bold py-3.5 rounded-xl text-sm shadow-xs transition cursor-pointer"
              >
                {busy
                  ? 'Please wait...'
                  : otpSent
                  ? 'Verify & Sign In'
                  : 'Send Sign-In Code'}
              </button>

              {otpSent && (
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    setError('');
                  }}
                  className="w-full py-1 text-xs font-semibold text-slate-500 hover:text-[#0B2545] inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Change email address
                </button>
              )}
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
              {pwMode === 'signup' && (
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Head Teacher"
                    className="w-full rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100 px-3.5 py-3 text-sm sm:text-base outline-none transition"
                  />
                </div>
              )}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Staff Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100 px-3.5 py-3 text-sm sm:text-base outline-none transition"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setPwMode(pwMode === 'signin' ? 'signup' : 'signin')}
                    className="text-[11px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    {pwMode === 'signin' ? 'Create password' : 'Already have one?'}
                  </button>
                </div>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl bg-slate-50/70 focus:bg-white border border-slate-300 focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100 px-3.5 py-3 text-sm sm:text-base outline-none transition"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium leading-relaxed">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full bg-[#0B2545] hover:bg-[#133B6E] disabled:bg-slate-400 text-white font-bold py-3.5 rounded-xl text-sm shadow-xs transition cursor-pointer"
              >
                {busy
                  ? 'Please wait...'
                  : pwMode === 'signin'
                  ? 'Sign In'
                  : 'Create Staff Account'}
              </button>
            </form>
          )}

          {/* Subtle Mode Toggle Footer */}
          <div className="pt-2 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => {
                setUsePassword(!usePassword);
                setOtpSent(false);
                setError('');
              }}
              className="text-xs font-semibold text-slate-500 hover:text-[#0B2545] transition cursor-pointer"
            >
              {usePassword
                ? 'Prefer a one-time email code instead?'
                : 'Sign in with a password instead'}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-center p-4 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-xs text-slate-600 leading-relaxed">
            Signed in as <strong className="text-[#0B2545]">{staffEmail}</strong>, which is not
            yet authorized for staff records. Ask the administrator to add this email under{' '}
            <strong>Authorized Staff Logins</strong>.
          </p>
          <button
            onClick={onSignOut}
            className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

/** Admin Card inside Accounts Tab to authorize Head Teachers & Computer Operator by Email */
export function StaffAccessCard() {
  const [list, setList] = useState<
    { identifier: string; roleLabel: StaffRole; createdAt: string }[]
  >([]);
  const [identifier, setIdentifier] = useState('');
  const [roleLabel, setRoleLabel] = useState<StaffRole>('Head Teacher');
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const rows = await listAuthorizedStaffAction();
      setList(rows);
    } catch {
      // Ignore if not staff
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier.trim()) return;
    setSaving(true);
    try {
      await addAuthorizedStaffAction({ identifier, roleLabel });
      setIdentifier('');
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(id: string) {
    await removeAuthorizedStaffAction(id);
    await load();
  }

  return (
    <div className="frosted-card rounded-2xl p-4 sm:p-6 space-y-4 no-print min-w-0">
      <div>
        <h3 className="font-extrabold text-[#0B2545] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
          Authorized Staff Logins (Google or Email)
        </h3>
        <p className="text-xs text-slate-600 mt-0.5">
          Add the Gmail or email address of the Government Head Teacher, Head Teacher, or
          Computer Operator so they can sign in with 1-tap Google Sign-In.
        </p>
      </div>

      <form onSubmit={handleAdd} className="grid sm:grid-cols-12 gap-2.5">
        <input
          type="email"
          required
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="teacher@gmail.com"
          className="sm:col-span-6 rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-base"
        />
        <select
          value={roleLabel}
          onChange={(e) => setRoleLabel(e.target.value as StaffRole)}
          className="sm:col-span-4 rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-base"
        >
          <option value="Admin / Director">Admin / Director</option>
          <option value="Government Head Teacher">Government Head Teacher</option>
          <option value="Head Teacher">Head Teacher</option>
          <option value="Computer Operator / Office">Computer Operator / Office</option>
          <option value="Teacher / Faculty">Teacher / Faculty</option>
        </select>
        <button
          type="submit"
          disabled={saving}
          className="sm:col-span-2 rounded-xl bg-[#0B2545] hover:bg-[#133B6E] text-white font-bold text-xs py-2.5 px-4 inline-flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Authorize
        </button>
      </form>

      {list.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {list.map((item) => (
            <div
              key={item.identifier}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 min-w-0"
            >
              <div className="min-w-0">
                <p className="font-bold text-xs text-[#0F172A] truncate">{item.identifier}</p>
                <p className="text-[11px] text-[#1D4ED8] font-semibold">{item.roleLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(item.identifier)}
                aria-label="Remove staff access"
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
