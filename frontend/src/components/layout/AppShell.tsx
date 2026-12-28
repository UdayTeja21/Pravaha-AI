import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Calendar,
  CheckSquare,
  ChevronDown,
  FileText,
  Home,
  Menu,
  Mic,
  Search,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { PravahaLogo } from './PravahaLogo';
import { api } from '@/services/api';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: dashboard } = useQuery({
    queryKey: ['dashboard'],
    queryFn: api.getDashboard,
    refetchInterval: 10000,
  });

  const pendingCount = dashboard?.pendingCount ?? 0;

  const navItems: NavItem[] = [
    { label: 'Dashboard', to: '/app', icon: Home },
    { label: 'AI Workspace', to: '/app/workspace', icon: Sparkles },
    { label: 'My Actions', to: '/app/actions', icon: CheckSquare, badge: pendingCount > 0 ? pendingCount : undefined },
    { label: 'Documents', to: '/app/documents', icon: FileText },
    { label: 'Voice Notes', to: '/app/voice', icon: Mic },
    { label: 'My Schedule', to: '/app/schedule', icon: Calendar },
    { label: 'Settings', to: '/app/settings', icon: Settings },
  ];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const quickCommands = [
    { label: 'Go to Dashboard', hint: '/app', action: () => navigate('/app') },
    { label: 'Open AI Workspace (Upload & Voice)', hint: '/app/workspace', action: () => navigate('/app/workspace') },
    { label: `Review Pending Actions (${pendingCount})`, hint: '/app/actions', action: () => navigate('/app/actions') },
    { label: 'Open Document Library', hint: '/app/documents', action: () => navigate('/app/documents') },
    { label: 'Record Telugu Voice Note', hint: '/app/voice', action: () => navigate('/app/voice') },
  ].filter((c) => c.label.toLowerCase().includes(searchQuery.toLowerCase()));

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between px-4 py-6 bg-[#F7F5EF] border-r border-[#E5E1D7] relative overflow-hidden">
      <svg
        viewBox="0 0 180 180"
        fill="none"
        className="pointer-events-none absolute -bottom-6 -left-6 w-44 h-44 opacity-[0.14]"
        aria-hidden="true"
      >
        <path d="M20 170C45 110 85 70 140 30" stroke="#59684B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M62 118C40 100 32 76 48 56C68 72 78 96 62 118Z" fill="#A9B49B" />
        <path d="M96 82C76 62 72 38 92 22C110 40 116 64 96 82Z" fill="#59684B" />
        <path d="M92 126C116 116 138 124 148 144C124 152 102 146 92 126Z" fill="#C97854" fillOpacity="0.65" />
      </svg>

      <div>
        <NavLink to="/" className="flex flex-col items-start px-2 mb-7 group">
          <div className="flex items-center gap-2.5">
            <PravahaLogo className="w-8 h-7" />
            <span className="font-editorial text-xl tracking-tight text-[#24251F] group-hover:text-[#59684B] transition-colors">
              PRAVAHA AI
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-[#59684B] pl-0.5">
            Your information has a next step.
          </p>
        </NavLink>

        <nav className="space-y-1" aria-label="Workspace navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.to === '/app'
                ? location.pathname === '/app'
                : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors"
              >
                {isActive && (
                  <motion.div
                    layoutId="pravaha-sidebar-active"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#35422B] shadow-sm"
                  />
                )}
                <span
                  className={`relative z-10 flex items-center gap-3 ${
                    isActive ? 'text-[#FFFEFA]' : 'text-[#24251F]/80 hover:text-[#24251F]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="relative z-10 px-1.5 py-0.5 text-[11px] font-semibold rounded-full bg-[#C97854] text-[#FFFEFA]">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="relative z-10 mt-6">
        <div className="paper-card rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="w-7 h-7 rounded-lg bg-[#F7F5EF] border border-[#E5E1D7] flex items-center justify-center text-[#59684B]"
          >
            <Sparkles className="w-4 h-4 text-[#C97854]" />
          </motion.div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#59684B] font-medium">Powered by</p>
            <p className="text-xs font-semibold text-[#24251F]">Sarvam AI</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#24251F] flex">
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-[#24251F]/35 backdrop-blur-xs flex"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-64 h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <SidebarContent />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#F7F5EF]/85 backdrop-blur-md border-b border-[#E5E1D7]/70 px-4 sm:px-7 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E5E1D7] bg-[#FFFEFA] text-[#24251F]"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] text-sm text-[#24251F]/55 hover:border-[#A9B49B] transition-colors text-left cursor-pointer"
            >
              <span className="flex items-center gap-2.5 truncate">
                <Search className="w-4 h-4 text-[#59684B] shrink-0" />
                <span className="truncate">Search your tasks, documents...</span>
              </span>
              <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono-meta bg-[#F7F5EF] border border-[#E5E1D7] rounded-md text-[#24251F]/65">
                Ctrl + K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#FFFEFA] border border-[#E5E1D7] text-[#59684B]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#59684B] animate-pulse" />
              Live • Sarvam AI Connected
            </span>

            <button
              type="button"
              onClick={() => navigate('/app/actions')}
              className="relative p-2 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] hover:border-[#A9B49B] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 text-[#24251F]" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C97854] text-[#FFFEFA] text-[10px] font-semibold flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('/app/settings')}
              className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl bg-[#FFFEFA] border border-[#E5E1D7] hover:border-[#A9B49B] transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[#35422B] text-[#FFFEFA] text-xs font-semibold flex items-center justify-center">
                UT
              </div>
              <span className="hidden sm:inline text-sm font-medium text-[#24251F]">Uday Teja</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#24251F]/60" />
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-7 py-6 max-w-[1380px] w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#24251F]/30 backdrop-blur-xs flex items-start justify-center pt-24 px-4"
            onClick={() => setCmdOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="w-full max-w-lg paper-card rounded-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E5E1D7]">
                <Search className="w-4 h-4 text-[#59684B]" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Jump to workspace, actions, documents..."
                  className="flex-1 bg-transparent text-sm outline-none text-[#24251F] placeholder:text-[#24251F]/45"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="p-1 rounded-md hover:bg-[#F7F5EF] text-[#24251F]/60"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-2 max-h-72 overflow-y-auto">
                {quickCommands.map((cmd) => (
                  <button
                    key={cmd.label}
                    type="button"
                    onClick={() => {
                      cmd.action();
                      setCmdOpen(false);
                      setSearchQuery('');
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm hover:bg-[#F7F5EF] transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-[#24251F]">{cmd.label}</span>
                    <span className="font-mono-meta text-[11px] text-[#59684B]">{cmd.hint}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
