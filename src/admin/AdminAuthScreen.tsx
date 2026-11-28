import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { BrandMark } from '../components/PublicLayout.tsx';
import {
  Button,
  FormField,
  Input,
  Loader,
  StatusBanner,
  useToast,
} from '../components/DesignSystem.tsx';

export function AdminAuthScreen() {
  const { navigate, setAdminSession } = useSite();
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
        setError('Unable to reach server authentication endpoint.');
      })
      .finally(() => setChecking(false));
  }, []);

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
        setError(data.error || 'Setup failed.');
      } else {
        pushToast('Owner admin account created and secured.', 'success');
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
        setError(data.error || 'Sign-in failed.');
      } else {
        pushToast(`Signed in to CMS as ${data.username}.`, 'success');
        setAdminSession(data.token, data.username);
      }
    } catch {
      setError('Network error during sign-in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden hk-hero-bg flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hk-grid-pattern opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 w-96 h-96 rounded-full bg-[#FF7A00]/16 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-[#1D4ED8]/18 blur-3xl"
      />

      <div className="relative z-10 max-w-md w-full mx-auto">
        <div className="mb-8 flex items-center justify-between gap-4">
          <BrandMark light />
          <Button
            variant="glass"
            size="xs"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#FF7A00]" />
            <span>Back to Website</span>
          </Button>
        </div>

        <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl border border-[#E5EAF2] dark:border-white/12 shadow-[var(--hk-shadow-ambient)] p-7 sm:p-8">
          {checking ? (
            <Loader label="Checking admin security status..." />
          ) : setupRequired ? (
            <>
              <div className="flex items-center gap-3 mb-2">
                <span className="w-10 h-10 rounded-xl bg-[#FF7A00]/12 dark:bg-[#FF7A00]/18 text-[#FF7A00] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-[0.12em] text-[#FF7A00]">
                    INITIAL PROVISIONING
                  </p>
                  <h1 className="text-xl font-extrabold text-[#0B1F4D] dark:text-white">First-Run Admin Setup</h1>
                </div>
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] leading-relaxed mb-6">
                Create the owner administrator credentials for HK COMPUTERS CMS. Once saved, setup locks permanently and public admin registration stays disabled.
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
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#CBD5E1] hover:text-[#0B1F4D] dark:hover:text-white cursor-pointer"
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
                  variant="secondary"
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
                <span className="w-10 h-10 rounded-xl bg-[#0B1F4D]/8 dark:bg-[#FF7A00]/18 text-[#FF7A00] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-[0.12em] text-[#FF7A00]">
                    PROTECTED WORKSPACE
                  </p>
                  <h1 className="text-xl font-extrabold text-[#0B1F4D] dark:text-white">Admin Panel Sign In</h1>
                </div>
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#CBD5E1] leading-relaxed mb-6">
                Authorized HK COMPUTERS administrators only.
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
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] dark:text-[#CBD5E1] hover:text-[#0B1F4D] dark:hover:text-white cursor-pointer"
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
                  {submitting ? 'Verifying...' : 'Sign In to CMS'}
                </Button>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-[11px] text-white/55">
          HK COMPUTERS · Runija, Badnagar, Ujjain (MP) · Encrypted Session Auth
        </p>
      </div>
    </div>
  );
}
