import React, { useState } from 'react';
import { Crown, LayoutDashboard, Menu, Shield, Sparkles, Wand2, X } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { useWeddingAuth } from '../context/WeddingAuthContext.tsx';

export function WeddingAppShell({ children }: { children: React.ReactNode }) {
  const { path, lang, setLang, navigate } = useSite();
  const { customer } = useWeddingAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cleanPath = path.split('?')[0].replace(/\/+$/, '') || '/';

  const navItems = [
    {
      label: lang === 'hi' ? 'टेम्पलेट्स' : 'Templates',
      to: '/',
      active: cleanPath === '/' || cleanPath === '/wedding-invitations',
      icon: Sparkles,
    },
    {
      label: lang === 'hi' ? 'कार्ड बनाएं' : 'Card Builder',
      to: '/wedding-invitations/builder',
      active: cleanPath === '/wedding-invitations/builder' || cleanPath === '/builder',
      icon: Wand2,
    },
    {
      label: lang === 'hi' ? 'मेरे निमंत्रण' : 'My Invitations',
      to: '/wedding-invitations/dashboard',
      active: cleanPath === '/wedding-invitations/dashboard' || cleanPath === '/dashboard',
      icon: LayoutDashboard,
    },
  ];

  const handleGo = (to: string) => {
    setMobileOpen(false);
    navigate(to);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF8F3] text-[#1F1216]">
      <header className="sticky top-0 z-40 border-b border-[#E8D5B7]/70 bg-[#240710]/95 backdrop-blur-md text-[#FDF6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleGo('/')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#F3D58D] via-[#D4AF37] to-[#9E7820] text-[#240710] flex items-center justify-center shadow-md shadow-[#D4AF37]/20 shrink-0">
              <Crown className="w-5 h-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm sm:text-base font-bold tracking-wide text-[#FDF6EC] group-hover:text-[#F3D58D] transition-colors">
                HK Wedding Studio
              </p>
              <p className="text-[10px] tracking-[0.16em] uppercase text-[#E4C580]">
                {lang === 'hi' ? 'डिजिटल एवं प्रिंट विवाह निमंत्रण' : '3D Digital & Print Invitations'}
              </p>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => handleGo(item.to)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    item.active
                      ? 'bg-[#D4AF37]/20 text-[#F7DF9B] border border-[#D4AF37]/40'
                      : 'text-[#F5E6D3]/80 hover:text-white hover:bg-white/8'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-[#D4AF37] text-[#240710]' : 'text-white/75 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                  lang === 'hi' ? 'bg-[#D4AF37] text-[#240710]' : 'text-white/75 hover:text-white'
                }`}
              >
                हिंदी
              </button>
            </div>

            {customer && (
              <button
                type="button"
                onClick={() => handleGo('/wedding-invitations/dashboard')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#F7DF9B] cursor-pointer"
              >
                <span>{customer.fullName.split(' ')[0]}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleGo('/admin')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4AF37]/35 bg-[#D4AF37]/12 hover:bg-[#D4AF37]/22 text-xs font-semibold text-[#F7DF9B] transition-colors cursor-pointer"
              title="Open Wedding Admin & Template Code Studio"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-[#F7DF9B] hover:bg-white/10 cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#1B050C] px-4 py-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => handleGo(item.to)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold cursor-pointer ${
                    item.active
                      ? 'bg-[#D4AF37]/20 text-[#F7DF9B]'
                      : 'text-[#F5E6D3]/85 hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleGo('/admin')}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold text-[#F7DF9B] bg-white/5 hover:bg-white/10 cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              <span>Admin &amp; Template Code Studio</span>
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#E8D5B7]/80 bg-[#1A050C] text-[#E6D5BE]/80 py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <Crown className="w-4 h-4 text-[#D4AF37]" />
            <span className="font-semibold text-[#FDF6EC]">HK Wedding Invitation Studio</span>
            <span className="text-white/35">·</span>
            <span>3D Digital Invites, Hindi Patrika &amp; Print Export</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleGo('/')}
              className="hover:text-[#F3D58D] transition-colors cursor-pointer"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => handleGo('/wedding-invitations/builder')}
              className="hover:text-[#F3D58D] transition-colors cursor-pointer"
            >
              Builder
            </button>
            <button
              type="button"
              onClick={() => handleGo('/wedding-invitations/dashboard')}
              className="hover:text-[#F3D58D] transition-colors cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => handleGo('/admin')}
              className="hover:text-[#F3D58D] transition-colors cursor-pointer"
            >
              Admin Panel
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
