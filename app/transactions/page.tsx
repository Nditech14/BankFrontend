'use client';
import { useEffect, useState } from 'react';
import { TransactionService } from '@/lib/services';
import { Transaction } from '@/lib/models';
import { format } from 'date-fns';
import { ArrowUpRight, Search, ChevronDown } from 'lucide-react';

const card = { background: 'rgba(22,32,53,0.9)', border: '1px solid rgba(139,163,199,0.12)', borderRadius: '16px' };
const inputStyle = { background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(139,163,199,0.18)', borderRadius: '12px', color: '#f0f4ff', fontSize: '14px', fontFamily: 'inherit', outline: 'none', padding: '10px 14px 10px 38px' };

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filtered, setFiltered] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    TransactionService.getInstance().getMyTransactions().then(d => { setTransactions(d); setFiltered(d); setLoading(false); });
  }, []);

  useEffect(() => {
    let data = transactions;
    if (statusFilter !== 'All') data = data.filter(t => t.status === statusFilter);
    if (search) data = data.filter(t => t.recipientName.toLowerCase().includes(search.toLowerCase()) || t.recipientAccountNumber.includes(search) || t.recipientBank.toLowerCase().includes(search.toLowerCase()));
    setFiltered(data);
  }, [search, statusFilter, transactions]);

  const grouped = filtered.reduce((acc, t) => {
    const key = format(t.createdAt, 'EEEE, MMMM d, yyyy');
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {} as Record<string, Transaction[]>);

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 700, margin: '0 auto' }}>
      {[1,2,3,4,5].map(i => <div key={i} style={{ height: 64, borderRadius: 12, background: 'rgba(22,32,53,0.6)', animation: 'pulse 1.5s infinite' }} />)}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  );

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: '#f0f4ff', fontSize: 24, fontWeight: 700, margin: '0 0 4px' }}>Transactions</h1>
        <p style={{ color: '#8ba3c7', fontSize: 14, margin: 0 }}>{transactions.length} total transactions</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search recipient, bank..." style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' as const }} />
        </div>
        <div style={{ position: 'relative' }}>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ ...inputStyle, paddingLeft: 14, paddingRight: 32, appearance: 'none' as const }}>
            {['All','Pending','Approved','Declined'].map(s => <option key={s}>{s}</option>)}
          </select>
          <ChevronDown size={12} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
        </div>
      </div>

      {/* List */}
      {Object.keys(grouped).length === 0 ? (
        <div style={{ ...card, padding: '60px 0', textAlign: 'center', color: '#4a6080', fontSize: 14 }}>No transactions found</div>
      ) : Object.entries(grouped).map(([date, txns]) => (
        <div key={date}>
          <p style={{ color: '#4a6080', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 10px' }}>{date}</p>
          <div style={{ ...card, overflow: 'hidden' }}>
            {txns.map((t, i) => {
              const sc = t.isApproved ? '#10b981' : t.isPending ? '#f59e0b' : '#ef4444';
              const isOpen = selected === t.id;
              return (
                <div key={t.id} style={{ borderBottom: i < txns.length - 1 ? '1px solid rgba(139,163,199,0.08)' : 'none' }}>
                  <div onClick={() => setSelected(isOpen ? null : t.id)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: `${sc}18`, color: sc, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><ArrowUpRight size={15} /></div>
                      <div>
                        <div style={{ color: '#f0f4ff', fontSize: 14, fontWeight: 500 }}>{t.recipientName}</div>
                        <div style={{ color: '#4a6080', fontSize: 12 }}>{t.recipientBank} · {format(t.createdAt, 'h:mm a')}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#f0f4ff', fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>-{t.formattedAmount}</div>
                      <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: `${sc}18`, color: sc, border: `1px solid ${sc}40` }}>{t.status}</span>
                    </div>
                  </div>
                  {isOpen && (
                    <div style={{ padding: '0 20px 16px' }}>
                      <div style={{ background: 'rgba(10,22,40,0.5)', border: '1px solid rgba(139,163,199,0.1)', borderRadius: 10, padding: 14 }}>
                        {[['Account No.', t.recipientAccountNumber], ['Narration', t.narration ?? 'N/A'], ['Type', t.type], ...(t.declineReason ? [['Decline Reason', t.declineReason]] : []), ['Date', format(t.createdAt, 'MMM d, yyyy · h:mm a')]].map(([k, v]) => (
                          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                            <span style={{ color: '#4a6080' }}>{k}</span>
                            <span style={{ color: '#8ba3c7', fontFamily: 'monospace' }}>{v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
