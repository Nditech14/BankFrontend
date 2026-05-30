'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { UserService, TransactionService } from '@/lib/services';
import { Transaction, AdminUserResponse } from '@/lib/models';
import { format } from 'date-fns';
import { Users, Clock, CheckCircle, XCircle, TrendingUp, Shield, AlertTriangle, ArrowRight } from 'lucide-react';

const card = { background: 'rgba(22,32,53,0.9)', border: '1px solid rgba(139,163,199,0.12)', borderRadius: '16px' };

// Helper to format amount with user's currency
const formatAmount = (amount: number, currencySymbol?: string, currencyCode?: string) => {
  if (currencySymbol) {
    return `${currencySymbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  }
  const code = currencyCode || 'NGN';
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: code, minimumFractionDigits: 2 }).format(amount);
};

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<AdminUserResponse[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([UserService.getInstance().getAllUsers(), TransactionService.getInstance().getAll()])
      .then(([u, t]) => { setUsers(u); setTransactions(t); setLoading(false); });
  }, []);

  const totalUsers  = users.filter(u => u.role !== 'Admin').length;
  const activeUsers = users.filter(u => u.isActive && u.role !== 'Admin').length;
  const pending     = transactions.filter(t => t.isPending).length;
  const approved    = transactions.filter(t => t.isApproved).length;
  const declined    = transactions.filter(t => t.isDeclined).length;
  const volume      = transactions.filter(t => t.isApproved).reduce((s, t) => s + t.amount, 0);

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }}>
        {[1,2,3,4].map(i => <div key={i} style={{ height: 110, borderRadius: 14, background: 'rgba(22,32,53,0.6)', animation: 'pulse 1.5s infinite' }} />)}
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Shield size={18} color="#f59e0b" />
            <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 6, background: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.25)', letterSpacing: '0.07em', textTransform: 'uppercase' as const }}>Admin Panel</span>
          </div>
          <h1 style={{ color: '#f0f4ff', fontSize: 24, fontWeight: 700, margin: '0 0 4px' }}>Overview</h1>
          <p style={{ color: '#8ba3c7', fontSize: 14, margin: 0 }}>{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>
        {pending > 0 && (
          <Link href="/admin/transactions" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 12, background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)', textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
            <AlertTriangle size={15} />{pending} pending<ArrowRight size={13} />
          </Link>
        )}
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }} className="stats-grid">
        <style>{`@media(min-width:640px){.stats-grid{grid-template-columns:repeat(4,1fr)!important}}`}</style>
        {[
          { label: 'Total Users', value: totalUsers, sub: `${activeUsers} active`, icon: <Users size={18} />, color: '#60a5fa', bg: 'rgba(96,165,250,0.1)' },
          { label: 'Pending',     value: pending,    sub: 'Awaiting review',       icon: <Clock size={18} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          { label: 'Approved',    value: approved,   sub: 'Total approved',        icon: <CheckCircle size={18} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Declined',    value: declined,   sub: 'Total declined',        icon: <XCircle size={18} />,    color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
        ].map(s => (
          <div key={s.label} style={{ ...card, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <p style={{ color: '#4a6080', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>{s.label}</p>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.icon}</div>
            </div>
            <p style={{ color: s.color, fontSize: 28, fontWeight: 700, fontFamily: 'monospace', margin: '0 0 2px' }}>{s.value}</p>
            <p style={{ color: '#4a6080', fontSize: 12, margin: 0 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Volume - Use NGN for total volume since it's aggregated */}
      <div style={{ ...card, padding: 24, background: 'linear-gradient(135deg,rgba(26,86,219,0.15) 0%,rgba(10,22,40,0.8) 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <p style={{ color: '#4a6080', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 8px' }}>Total Approved Volume</p>
            <p style={{ color: '#f0f4ff', fontSize: 32, fontWeight: 700, fontFamily: 'monospace', margin: '0 0 6px' }}>
              ₦{volume.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <p style={{ color: '#8ba3c7', fontSize: 14, margin: 0 }}>Across {approved} approved transactions</p>
          </div>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(26,86,219,0.2)', border: '1px solid rgba(26,86,219,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendingUp size={24} color="#60a5fa" />
          </div>
        </div>
      </div>

      {/* Bottom panels */}
      <div style={{ display: 'grid', gap: 20 }} className="bottom-grid">
        <style>{`@media(min-width:768px){.bottom-grid{grid-template-columns:1fr 1fr!important}}`}</style>

        {/* Pending transactions - use transaction's own currency */}
        <div style={{ ...card, overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid rgba(139,163,199,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={15} color="#f59e0b" />
              <h3 style={{ color: '#f0f4ff', fontSize: 14, fontWeight: 600, margin: 0 }}>Pending Transactions</h3>
              {pending > 0 && <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>{pending}</span>}
            </div>
            <Link href="/admin/transactions" style={{ color: '#60a5fa', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>View all →</Link>
          </div>
          {transactions.filter(t => t.isPending).slice(0, 5).length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center' }}>
              <CheckCircle size={26} style={{ color: '#4a6080', margin: '0 auto 8px', display: 'block' }} />
              <p style={{ color: '#4a6080', fontSize: 13, margin: 0 }}>No pending transactions</p>
            </div>
          ) : transactions.filter(t => t.isPending).slice(0, 5).map((t, i, arr) => (
            <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderBottom: i < arr.length - 1 ? '1px solid rgba(139,163,199,0.08)' : 'none' }}>
              <div>
                <p style={{ color: '#f0f4ff', fontSize: 13, fontWeight: 500, margin: '0 0 2px' }}>{t.senderName}</p>
                <p style={{ color: '#4a6080', fontSize: 11, margin: 0 }}>→ {t.recipientName}</p>
              </div>
              <p style={{ color: '#f59e0b', fontSize: 13, fontWeight: 700, fontFamily: 'monospace', margin: 0 }}>
                {formatAmount(t.amount, t.currencySymbol, t.currency)}
              </p>
            </div>
          ))}
        </div>

        {/* Recent users - use each user's currency */}
        <div style={{ ...card, overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid rgba(139,163,199,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={15} color="#60a5fa" />
              <h3 style={{ color: '#f0f4ff', fontSize: 14, fontWeight: 600, margin: 0 }}>Recent Users</h3>
            </div>
            <Link href="/admin/users" style={{ color: '#60a5fa', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>View all →</Link>
          </div>
          {users.filter(u => u.role !== 'Admin').slice(0, 5).map((u, i, arr) => (
            <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderBottom: i < arr.length - 1 ? '1px solid rgba(139,163,199,0.08)' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#1a56db,#60a5fa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                  {u.fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <p style={{ color: '#f0f4ff', fontSize: 13, fontWeight: 500, margin: '0 0 2px' }}>{u.fullName}</p>
                  <p style={{ color: '#4a6080', fontSize: 11, fontFamily: 'monospace', margin: 0 }}>{u.accountNumber}</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#60a5fa', fontSize: 12, fontWeight: 700, fontFamily: 'monospace', margin: '0 0 3px' }}>
                  {formatAmount(u.balance, u.currencySymbol, u.currency)}
                </p>
                <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 20, background: u.isActive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: u.isActive ? '#10b981' : '#ef4444', border: `1px solid ${u.isActive ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}` }}>{u.isActive ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}