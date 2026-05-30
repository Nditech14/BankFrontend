'use client';
import { useEffect, useState } from 'react';
import { TransactionService } from '@/lib/services';
import { Transaction } from '@/lib/models';
import { format } from 'date-fns';
import { Check, X, Search, ChevronDown } from 'lucide-react';

const card = { background: 'rgba(22,32,53,0.9)', border: '1px solid rgba(139,163,199,0.12)', borderRadius: '16px' };
const fmt  = (n: number) => `₦${n.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;

export default function AdminTransactionsPage() {
  const [all, setAll]           = useState<Transaction[]>([]);
  const [filtered, setFiltered] = useState<Transaction[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [statusFilter, setStatus] = useState('All');
  const [declineModal, setDeclineModal] = useState<Transaction | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [processing, setProcessing] = useState<number | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const svc = TransactionService.getInstance();

  useEffect(() => { svc.getAll().then(d => { setAll(d); setFiltered(d); setLoading(false); }); }, []);

  useEffect(() => {
    let data = all;
    if (statusFilter !== 'All') data = data.filter(t => t.status === statusFilter);
    if (search) data = data.filter(t => t.senderName.toLowerCase().includes(search.toLowerCase()) || t.recipientName.toLowerCase().includes(search.toLowerCase()) || t.senderAccountNumber.includes(search) || t.recipientAccountNumber.includes(search));
    setFiltered(data);
  }, [search, statusFilter, all]);

  function showToast(msg: string, ok: boolean) { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); }

  async function approve(id: number) {
    setProcessing(id);
    const res = await svc.review(id, true);
    setProcessing(null);
    if (res.success) {
      setAll(prev => prev.map(t => t.id === id ? new Transaction(t.id, t.senderName, t.senderAccountNumber, t.recipientAccountNumber, t.recipientName, t.recipientBank, t.amount, t.narration, 'Approved', t.type, t.declineReason, t.createdAt, new Date()) : t));
      showToast('Transaction approved.', true);
    } else showToast(res.message, false);
  }

  async function decline(t: Transaction) {
    if (!declineReason.trim()) return;
    setProcessing(t.id);
    const res = await svc.review(t.id, false, declineReason);
    setProcessing(null); setDeclineModal(null); setDeclineReason('');
    if (res.success) {
      setAll(prev => prev.map(x => x.id === t.id ? new Transaction(x.id, x.senderName, x.senderAccountNumber, x.recipientAccountNumber, x.recipientName, x.recipientBank, x.amount, x.narration, 'Declined', x.type, declineReason, x.createdAt, new Date()) : x));
      showToast('Transaction declined.', true);
    } else showToast(res.message, false);
  }

  const pending  = all.filter(t => t.isPending).length;
  const approved = all.filter(t => t.isApproved).length;
  const declined = all.filter(t => t.isDeclined).length;

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {[1,2,3,4,5].map(i => <div key={i} style={{ height: 64, borderRadius: 12, background: 'rgba(22,32,53,0.6)', animation: 'pulse 1.5s infinite' }} />)}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {toast && <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 100, padding: '12px 18px', borderRadius: 12, background: toast.ok ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', border: `1px solid ${toast.ok ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`, color: toast.ok ? '#10b981' : '#ef4444', fontSize: 13, fontWeight: 600 }}>{toast.msg}</div>}

      <div>
        <h1 style={{ color: '#f0f4ff', fontSize: 24, fontWeight: 700, margin: '0 0 4px' }}>Review Queue</h1>
        <p style={{ color: '#8ba3c7', fontSize: 14, margin: 0 }}>Manage all transactions</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
        {[['Pending', pending, '#f59e0b'], ['Approved', approved, '#10b981'], ['Declined', declined, '#ef4444']].map(([l, v, c]) => (
          <div key={String(l)} style={{ ...card, padding: '16px 20px', textAlign: 'center' }}>
            <p style={{ color: c as string, fontSize: 26, fontWeight: 700, fontFamily: 'monospace', margin: '0 0 4px' }}>{v}</p>
            <p style={{ color: '#4a6080', fontSize: 12, margin: 0 }}>{l}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search sender, recipient..." style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(139,163,199,0.18)', borderRadius: 12, color: '#f0f4ff', fontSize: 14, fontFamily: 'inherit', outline: 'none', padding: '10px 14px 10px 38px', width: '100%', boxSizing: 'border-box' as const }} />
        </div>
        <div style={{ position: 'relative' }}>
          <select value={statusFilter} onChange={e => setStatus(e.target.value)} style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(139,163,199,0.18)', borderRadius: 12, color: '#f0f4ff', fontSize: 14, fontFamily: 'inherit', outline: 'none', padding: '10px 36px 10px 14px', appearance: 'none' as const }}>
            {['All','Pending','Approved','Declined'].map(s => <option key={s}>{s}</option>)}
          </select>
          <ChevronDown size={12} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
        </div>
      </div>

      {/* List */}
      <div style={{ ...card, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '48px 0', textAlign: 'center', color: '#4a6080', fontSize: 14 }}>No transactions found</div>
        ) : filtered.map((t, i) => {
          const sc = t.isApproved ? '#10b981' : t.isPending ? '#f59e0b' : '#ef4444';
          return (
            <div key={t.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(139,163,199,0.08)' : 'none' }}>
              {/* Mobile layout */}
              <div style={{ padding: '14px 18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <p style={{ color: '#f0f4ff', fontSize: 13, fontWeight: 600, margin: '0 0 3px' }}>{t.senderName}</p>
                    <p style={{ color: '#4a6080', fontSize: 12, margin: '0 0 2px' }}>→ {t.recipientName} · {t.recipientBank}</p>
                    <p style={{ color: '#4a6080', fontSize: 11, margin: 0 }}>{format(t.createdAt, 'MMM d, h:mm a')}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ color: '#60a5fa', fontSize: 14, fontWeight: 700, fontFamily: 'monospace', margin: '0 0 5px' }}>{fmt(t.amount)}</p>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: `${sc}18`, color: sc, border: `1px solid ${sc}40` }}>{t.status}</span>
                  </div>
                </div>
                {t.isPending && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <button onClick={() => approve(t.id)} disabled={processing === t.id}
                      style={{ flex: 1, padding: '8px 0', borderRadius: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                      <Check size={13} />{processing === t.id ? '...' : 'Approve'}
                    </button>
                    <button onClick={() => setDeclineModal(t)}
                      style={{ flex: 1, padding: '8px 0', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                      <X size={13} />Decline
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Decline Modal */}
      {declineModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.65)' }} onClick={() => setDeclineModal(null)} />
          <div style={{ ...card, padding: 28, width: '100%', maxWidth: 400, position: 'relative', zIndex: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ color: '#f0f4ff', fontSize: 16, fontWeight: 600, margin: 0 }}>Decline Transaction</h3>
              <button onClick={() => setDeclineModal(null)} style={{ background: 'none', border: 'none', color: '#4a6080', cursor: 'pointer', display: 'flex' }}><X size={18} /></button>
            </div>
            <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 10, padding: 12, marginBottom: 16 }}>
              <p style={{ color: '#f0f4ff', fontSize: 13, fontWeight: 600, margin: '0 0 3px' }}>{declineModal.senderName}</p>
              <p style={{ color: '#4a6080', fontSize: 12, margin: 0 }}>→ {declineModal.recipientName} · {fmt(declineModal.amount)}</p>
            </div>
            <label style={{ display: 'block', color: '#8ba3c7', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: 8 }}>Reason for declining</label>
            <textarea value={declineReason} onChange={e => setDeclineReason(e.target.value)} rows={3} placeholder="Enter reason..."
              style={{ width: '100%', boxSizing: 'border-box' as const, background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(139,163,199,0.18)', borderRadius: 12, padding: 12, color: '#f0f4ff', fontSize: 14, fontFamily: 'inherit', outline: 'none', resize: 'none' as const, marginBottom: 20 }} />
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeclineModal(null)} style={{ flex: 1, padding: 12, borderRadius: 12, border: '1px solid rgba(139,163,199,0.15)', background: 'rgba(255,255,255,0.05)', color: '#8ba3c7', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
              <button onClick={() => decline(declineModal)} disabled={!declineReason.trim() || processing === declineModal.id}
                style={{ flex: 1, padding: 12, borderRadius: 12, background: !declineReason.trim() ? 'rgba(239,68,68,0.08)' : 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', fontSize: 13, fontWeight: 600, cursor: declineReason.trim() ? 'pointer' : 'not-allowed', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <X size={13} />Decline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
