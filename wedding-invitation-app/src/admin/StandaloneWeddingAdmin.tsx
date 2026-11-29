import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Crown, Eye, EyeOff, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import {
  Button,
  FormField,
  Input,
  Loader,
  StatusBanner,
  useToast,
} from '../components/DesignSystem.tsx';
import { WeddingAdminView } from './wedding/WeddingAdminView.tsx';

export function StandaloneWeddingAdmin() {
  const { navigate, adminToken, adminUsername, setAdminSession, clearAdminSession } = useSite();
  const { pushToast } = useToast();

  const [checking, setChecking] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envOverrideActive, setEnvOverrideActive] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/auth/status')
      .then((r) => r.json())
      .then((data) => {
        setSetupRequired(Boolean(data.setupRequired));
        setEnvOverrideActive(Boolean(data.envOverrideActive));
        if (data.usernameHint) setUsername(data.usernameHint);
      })
      .catch(() => {
        setError('Unable to reach authentication server.');
      })
      .finally(() => setChecking(false));
  }, []);

  const api = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      if (adminToken) {
        headers.set('Authorization', `Bearer ${adminToken}`);
      }
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...options, headers });
      if (res.status === 401) {
        clearAdminSession();
        pushToast('Admin session expired. Please sign in again.', 'error');
      }
      return res;
    },
    [adminToken, clearAdminSession, pushToast]
  );

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Admin setup failed.');
      } else {
        pushToast('Wedding Studio Admin account secured.', 'success');
        setAdminSession(data.token, data.username);
      }
    } catch {
      setError('Network error during setup.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid credentials.');
      } else {
        pushToast(`Signed in as ${data.username}.`, 'success');
        setAdminSession(data.token, data.username);
      }
    } catch {
      setError('Network error during sign-in.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!adminToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1C050C] via-[#2F0A16] to-[#120408] flex flex-col justify-center py-12 px-4 sm:px-6">
        <div className="max-w-md w-full mx-auto">
          <div className="mb-7 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-white">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F3D58D] to-[#B6892B] text-[#240710] flex items-center justify-center shadow-lg">
                <Crown className="w-5 h-5" />
              </span>
              <div>
                <p className="text-sm font-bold tracking-wide">HK Wedding Studio</p>
                <p className="text-[10px] tracking-[0.16em] uppercase text-[#E4C580]">
                  Admin &amp; Template Code Studio
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-white/8 hover:bg-white/14 text-xs font-semibold text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#F3D58D]" />
              <span>Back</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#E8D5B7] shadow-2xl p-7 sm:p-8">
            {checking ? (
              <Loader label="Checking admin security status..." />
            ) : setupRequired ? (
              <>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.12em] text-amber-700 uppercase">
                      First-Run Provisioning
                    </p>
                    <h1 className="text-xl font-extrabold text-[#240710]">
                      Create Admin Account
                    </h1>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-6">
                  Set your administrator username and strong password for HK Wedding Invitation Studio. Once saved, setup locks automatically.
                </p>
                <form onSubmit={handleSetup} className="space-y-4">
                  <FormField label="Admin Username">
                    <Input
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                    />
                  </FormField>
                  <FormField label="New Strong Password (min 8 chars)">
                    <div className="relative">
                      <Input
                        required
                        type={showPass ? 'text' : 'password'}
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </FormField>
                  <FormField label="Confirm Password">
                    <Input
                      required
                      type={showPass ? 'text' : 'password'}
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                    />
                  </FormField>
                  {error && <StatusBanner tone="error" message={error} />}
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={submitting}
                    className="w-full"
                  >
                    {submitting ? 'Securing Account...' : 'Create Admin Account & Sign In'}
                  </Button>
                </form>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-10 h-10 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.12em] text-rose-800 uppercase">
                      Protected Workspace
                    </p>
                    <h1 className="text-xl font-extrabold text-[#240710]">
                      Wedding Admin Sign In
                    </h1>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-6">
                  Manage wedding templates, Template Code Studio, orders, payments, invitations, and settings.
                  {envOverrideActive ? ' Environment passcode protection is active.' : ''}
                </p>
                <form onSubmit={handleLogin} className="space-y-4">
                  <FormField label="Username">
                    <Input
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                    />
                  </FormField>
                  <FormField label="Password">
                    <div className="relative">
                      <Input
                        required
                        type={showPass ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </FormField>
                  {error && <StatusBanner tone="error" message={error} />}
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={submitting}
                    className="w-full"
                  >
                    {submitting ? 'Verifying...' : 'Sign In to Admin Panel'}
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#1F0710] text-white px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F3D58D] to-[#B6892B] text-[#240710] flex items-center justify-center">
            <Crown className="w-4 h-4" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-bold">HK Wedding Studio Admin</p>
            <p className="text-[10px] text-[#E4C580]">
              Signed in as {adminUsername || 'admin'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#F3D58D]" />
            <span>View Storefront</span>
          </button>
          <button
            type="button"
            onClick={() => {
              clearAdminSession();
              pushToast('Signed out of Admin Panel.', 'info');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-400/35 bg-rose-500/15 hover:bg-rose-500/25 text-xs font-semibold text-rose-100 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6">
        <WeddingAdminView api={api} onNavigate={navigate} />
      </main>
    </div>
  );
}
