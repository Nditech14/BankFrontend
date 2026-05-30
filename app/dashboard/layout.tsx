'use client';
import { CurrencyProvider } from '@/lib/context/CurrencyContext';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { AuthService } from '@/lib/services/AuthService';
import { AuthSession } from '@/lib/models';
import { LayoutDashboard, ArrowLeftRight, Bell, LogOut, Users, ClipboardList, Shield, Menu, X, ChevronRight } from 'lucide-react';

const NAV = [
  { label: 'Dashboard',     href: '/dashboard',          icon: LayoutDashboard, adminOnly: false },
  { label: 'Transfer',      href: '/transfer',           icon: ArrowLeftRight,  adminOnly: false },
  { label: 'Transactions',  href: '/transactions',       icon: ClipboardList,   adminOnly: false },
  { label: 'Notifications', href: '/notifications',      icon: Bell,            adminOnly: false },
  { label: 'Admin Overview',href: '/admin',              icon: Shield,          adminOnly: true  },
  { label: 'All Users',     href: '/admin/users',        icon: Users,           adminOnly: true  },
  { label: 'Review Queue',  href: '/admin/transactions', icon: ClipboardList,   adminOnly: true  },
];

const S = {
  sidebar: {
    width: '256px',
    background: '#111827',
    borderRight: '1px solid rgba(139,163,199,0.1)',
    display: 'flex',
    flexDirection: 'column' as const,
    height: '100vh',
    position: 'sticky' as const,
    top: 0,
    overflowY: 'auto' as const,
  },
  logo: { padding: '24px 20px', borderBottom: '1px solid rgba(139,163,199,0.1)', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 },
  logoIcon: { width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg,#1a56db,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  userCard: { margin: '12px', padding: '12px', borderRadius: '12px', background: 'rgba(26,86,219,0.08)', border: '1px solid rgba(26,86,219,0.15)', flexShrink: 0 },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg,#1a56db,#60a5fa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: 'white', flexShrink: 0 },
  nav: { flex: 1, padding: '8px 12px', display: 'flex', flexDirection: 'column' as const, gap: '2px', overflowY: 'auto' as const },
  navItem: (active: boolean) => ({ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderRadius: '10px', fontSize: '14px', fontWeight: 500, cursor: 'pointer', textDecoration: 'none', borderLeft: `3px solid ${active ? '#1a56db' : 'transparent'}`, background: active ? 'rgba(26,86,219,0.15)' : 'transparent', color: active ? '#60a5fa' : '#8ba3c7', transition: 'all 0.15s' }),
  topbar: { background: '#111827', borderBottom: '1px solid rgba(139,163,199,0.1)', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const s = AuthService.getInstance().getSession();
    if (!s) { router.push('/login'); return; }
    setSession(s);
  }, []);

  // ── logout clears session then redirects ──────────────────────────────────
  function handleLogout() {
    AuthService.getInstance().logout();
    router.push('/login');
  }

  if (!session) return (
    <div style={{ minHeight: '100vh', background: '#0a1628', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid #1a56db', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const visible = NAV.filter(n => !n.adminOnly || session.isAdmin);

  const SidebarContent = () => (
    <div style={S.sidebar}>
      {/* Logo */}
      <div style={S.logo}>
        <div style={S.logoIcon}><Shield size={18} color="white" /></div>
        <div>
          <div style={{ color: '#f0f4ff', fontWeight: 700, fontSize: '14px' }}>BankApp</div>
          <div style={{ color: '#4a6080', fontSize: '12px' }}>Digital Banking</div>
        </div>
      </div>

      {/* User card */}
      <div style={S.userCard}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={S.avatar}>{session.fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ color: '#f0f4ff', fontSize: '13px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{session.fullName}</div>
            <div style={{ color: '#4a6080', fontSize: '11px', fontFamily: 'monospace' }}>{session.accountNumber}</div>
          </div>
        </div>
        {session.isAdmin && (
          <div style={{ marginTop: '8px', display: 'inline-block', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>Admin</div>
        )}
      </div>

      {/* Nav links */}
      <nav style={S.nav}>
        {visible.map(item => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)} style={S.navItem(active)}>
              <Icon size={17} />
              {item.label}
              {active && <ChevronRight size={13} style={{ marginLeft: 'auto' }} />}
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div style={{ padding: '12px', flexShrink: 0 }}>
        <button
          onClick={handleLogout}
          style={{
            width: '100%', margin: 0, padding: '10px 14px', borderRadius: '10px',
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)',
            color: '#ef4444', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'inherit',
          }}
        >
          <LogOut size={16} />Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#0a1628', display: 'flex', fontFamily: "'Sora',sans-serif" }}>

      {/* Desktop sidebar */}
      <div className="lg-sidebar" style={{ width: '256px', flexShrink: 0, position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 30 }}>
        <SidebarContent />
      </div>
      <style>{`.lg-sidebar{display:none}@media(min-width:1024px){.lg-sidebar{display:flex!important;flex-direction:column}}`}</style>

      {/* Mobile overlay */}
      {open && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)' }} onClick={() => setOpen(false)} />
          <div style={{ position: 'relative', zIndex: 10, width: '256px', display: 'flex', flexDirection: 'column' }}>
            <button onClick={() => setOpen(false)} style={{ position: 'absolute', top: 12, right: 12, zIndex: 20, background: 'none', border: 'none', color: '#8ba3c7', cursor: 'pointer' }}>
              <X size={20} />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="main-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <style>{`@media(min-width:1024px){.main-content{margin-left:256px}.mobile-topbar{display:none!important}}`}</style>

        {/* Mobile topbar */}
        <div className="mobile-topbar" style={{ ...S.topbar, display: 'flex' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ ...S.logoIcon, width: 28, height: 28, borderRadius: '8px' }}><Shield size={14} color="white" /></div>
            <span style={{ color: '#f0f4ff', fontWeight: 700, fontSize: '14px' }}>BankApp</span>
          </div>
          <button onClick={() => setOpen(true)} style={{ background: 'none', border: 'none', color: '#8ba3c7', cursor: 'pointer' }}>
            <Menu size={22} />
          </button>
        </div>

        <main className="main-pad" style={{ flex: 1, padding: '24px 16px', maxWidth: '1100px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
          <style>{`@media(min-width:1024px){.main-pad{padding:32px 40px!important}}`}</style>
          <CurrencyProvider>
            {children}
          </CurrencyProvider>
        </main>
      </div>
    </div>
  );
}