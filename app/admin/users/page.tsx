'use client';
import { useEffect, useState } from 'react';
import { UserService } from '@/lib/services';
import { AppSettingsService } from '@/lib/services/AppSettingsService';
import { AdminUserResponse } from '@/lib/models';
import { useCurrency, fmtCurrency } from '@/lib/context/CurrencyContext';
import { Search, DollarSign, TrendingUp, ToggleLeft, ToggleRight, X, Check, Pencil, Globe } from 'lucide-react';

const card = { background: 'rgba(22,32,53,0.9)', border: '1px solid rgba(139,163,199,0.12)', borderRadius: '16px' };
const inputBase = { background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(139,163,199,0.18)', borderRadius: '12px', color: '#f0f4ff', fontSize: '14px', fontFamily: 'inherit', outline: 'none' };

type ModalType = 'balance' | 'limit' | 'username' | 'currency';

export default function AdminUsersPage() {
  const currency = useCurrency();
  const fmt = (n: number) => fmtCurrency(currency.symbol, n);

  const [users, setUsers] = useState<AdminUserResponse[]>([]);
  const [filtered, setFiltered] = useState<AdminUserResponse[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: ModalType; user: AdminUserResponse } | null>(null);
  const [inputVal, setInputVal] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [supported, setSupported] = useState<{ code: string; symbol: string }[]>([]);
  const [globalCurrencyCode, setGlobalCurrencyCode] = useState(currency.code);

  const svc = UserService.getInstance();
  const appSvc = AppSettingsService.getInstance();

  useEffect(() => {
    svc.getAllUsers().then(d => { setUsers(d); setFiltered(d); setLoading(false); });
    appSvc.getSupportedCurrencies().then(setSupported);
    appSvc.getGlobalCurrency().then(c => setGlobalCurrencyCode(c.code));
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(users.filter(u =>
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.accountNumber.includes(q)
    ));
  }, [search, users]);

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000); }

  function openModal(type: ModalType, user: AdminUserResponse) {
    setModal({ type, user });
    if (type === 'balance') setInputVal(String(user.balance));
    if (type === 'limit') setInputVal(String(user.dailyTransactionLimit));
    if (type === 'username') setInputVal(user.fullName);
    if (type === 'currency') setInputVal(user.currency ?? globalCurrencyCode);
  }

  // ── single PATCH call for all field updates ──────────────────────────────
  async function saveModal() {
    if (!modal) return;
    setSaving(true);

    let patch: Record<string, unknown> = {};
    if (modal.type === 'balance')   patch = { balance: parseFloat(inputVal) };
    if (modal.type === 'limit')     patch = { dailyTransactionLimit: parseFloat(inputVal) };
    if (modal.type === 'username')  patch = { fullName: inputVal };
    if (modal.type === 'currency')  patch = { currencyCode: inputVal };

    const res = await svc.patchUser(modal.user.id, patch);
    setSaving(false);

    if (res.success) {
      setUsers(prev => prev.map(x => {
        if (x.id !== modal.user.id) return x;
        if (modal.type === 'balance')  return { ...x, balance: parseFloat(inputVal) };
        if (modal.type === 'limit')    return { ...x, dailyTransactionLimit: parseFloat(inputVal) };
        if (modal.type === 'username') return { ...x, fullName: inputVal };
        if (modal.type === 'currency') {
          const sym = supported.find(c => c.code === inputVal)?.symbol ?? currency.symbol;
          return { ...x, currency: inputVal, currencySymbol: sym };
        }
        return x;
      }));
      showToast(res.message);
      setModal(null);
    } else {
      showToast(res.message);
    }
  }

  // ── toggle active/inactive via PATCH ────────────────────────────────────
  async function toggleStatus(u: AdminUserResponse) {
    const res = await svc.patchUser(u.id, { isActive: !u.isActive });
    if (res.success) {
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, isActive: !x.isActive } : x));
      showToast(res.message);
    } else {
      showToast(res.message);
    }
  }

  async function setGlobalCurrency(code: string) {
    const res = await appSvc.setGlobalCurrency(code);
    if (res.success) { setGlobalCurrencyCode(code); showToast(res.message); }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 1200, margin: '0 auto' }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} style={{ height: 72, borderRadius: 12, background: 'rgba(22,32,53,0.6)', animation: 'pulse 1.5s infinite' }} />
        ))}
        <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', width: '100%', padding: '20px 16px', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 1400, width: '100%' }}>
        {toast && (
          <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 100, padding: '12px 18px', borderRadius: 12, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', fontSize: 13, fontWeight: 600 }}>
            {toast}
          </div>
        )}

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <h1 style={{ color: '#f0f4ff', fontSize: 24, fontWeight: 700, margin: '0 0 4px' }}>All Users</h1>
            <p style={{ color: '#8ba3c7', fontSize: 14, margin: 0 }}>{users.filter(u => u.role !== 'Admin').length} registered users</p>
          </div>
          <div style={{ position: 'relative', width: 260 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search users..."
              style={{ ...inputBase, padding: '10px 14px 10px 38px', width: '100%', boxSizing: 'border-box' as const }}
            />
          </div>
        </div>

        {/* Global currency banner */}
        <div style={{ ...card, padding: '14px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Globe size={16} color="#60a5fa" />
            <span style={{ color: '#8ba3c7', fontSize: 13 }}>Global default currency:</span>
            <span style={{ color: '#f0f4ff', fontSize: 13, fontWeight: 700 }}>
              {supported.find(c => c.code === globalCurrencyCode)?.symbol} {globalCurrencyCode}
            </span>
          </div>
          <select
            value={globalCurrencyCode}
            onChange={e => setGlobalCurrency(e.target.value)}
            style={{ ...inputBase, padding: '8px 14px', fontSize: 13, cursor: 'pointer' }}
          >
            {supported.map(c => (
              <option key={c.code} value={c.code}>{c.symbol} {c.code}</option>
            ))}
          </select>
        </div>

        {/* Mobile cards */}
        <div className="user-cards" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <style>{`@media(min-width:900px){.user-cards{display:none!important}.user-table{display:block!important}}`}</style>
          {filtered.map(u => (
            <div key={u.id} style={{ ...card, padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#1a56db,#60a5fa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                    {u.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p style={{ color: '#f0f4ff', fontSize: 14, fontWeight: 600, margin: '0 0 2px' }}>{u.fullName}</p>
                    <p style={{ color: '#4a6080', fontSize: 11, fontFamily: 'monospace', margin: 0 }}>{u.accountNumber}</p>
                    {u.currency && (
                      <p style={{ color: '#60a5fa', fontSize: 10, margin: '2px 0 0', fontWeight: 600 }}>
                        {u.currencySymbol} {u.currency}
                      </p>
                    )}
                  </div>
                </div>
                <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 20, background: u.isActive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: u.isActive ? '#10b981' : '#ef4444', border: `1px solid ${u.isActive ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
                  {u.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 12 }}>
                <span style={{ color: '#4a6080' }}>Balance</span>
                <span style={{ color: '#60a5fa', fontFamily: 'monospace', fontWeight: 600 }}>{fmt(u.balance)}</span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button onClick={() => openModal('balance', u)} style={{ flex: 1, minWidth: 60, padding: '7px 0', borderRadius: 10, background: '#60a5fa18', border: '1px solid #60a5fa33', color: '#60a5fa', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Balance</button>
                <button onClick={() => openModal('limit', u)} style={{ flex: 1, minWidth: 60, padding: '7px 0', borderRadius: 10, background: '#f59e0b18', border: '1px solid #f59e0b33', color: '#f59e0b', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Limit</button>
                <button onClick={() => openModal('username', u)} style={{ flex: 1, minWidth: 60, padding: '7px 0', borderRadius: 10, background: '#a78bfa18', border: '1px solid #a78bfa33', color: '#a78bfa', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Username</button>
                <button onClick={() => openModal('currency', u)} style={{ flex: 1, minWidth: 60, padding: '7px 0', borderRadius: 10, background: '#34d39918', border: '1px solid #34d39933', color: '#34d399', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Currency</button>
                <button onClick={() => toggleStatus(u)} style={{ flex: 1, minWidth: 60, padding: '7px 0', borderRadius: 10, background: u.isActive ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)', border: `1px solid ${u.isActive ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`, color: u.isActive ? '#ef4444' : '#10b981', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="user-table" style={{ display: 'none', overflowX: 'auto', ...card }}>
          <div style={{ minWidth: 800 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(10,22,40,0.4)', borderBottom: '1px solid rgba(139,163,199,0.1)' }}>
                  <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#4a6080', textTransform: 'uppercase', letterSpacing: '0.07em' }}>User</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#4a6080', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Account</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#4a6080', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Currency</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#4a6080', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Balance</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#4a6080', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Daily Limit</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#4a6080', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Status</th>
                  <th style={{ padding: '14px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: '#4a6080', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <tr key={u.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(139,163,199,0.08)' : 'none' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#1a56db,#60a5fa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'white', flexShrink: 0 }}>
                          {u.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <p style={{ color: '#f0f4ff', fontSize: 13, fontWeight: 500, margin: '0 0 2px' }}>{u.fullName}</p>
                          <p style={{ color: '#4a6080', fontSize: 11, margin: 0 }}>{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 13, color: '#8ba3c7' }}>{u.accountNumber}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 12, padding: '3px 8px', borderRadius: 6, background: 'rgba(96,165,250,0.1)', color: '#60a5fa', fontWeight: 600 }}>
                        {u.currencySymbol ?? currency.symbol} {u.currency ?? globalCurrencyCode}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 13, fontWeight: 600, color: '#60a5fa' }}>{fmt(u.balance)}</td>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 13, color: '#8ba3c7' }}>{fmt(u.dailyTransactionLimit)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 11, padding: '3px 9px', borderRadius: 20, background: u.isActive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: u.isActive ? '#10b981' : '#ef4444', border: `1px solid ${u.isActive ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button onClick={() => openModal('balance', u)} title="Set Balance" style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.2)', color: '#60a5fa', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <DollarSign size={12} />
                        </button>
                        <button onClick={() => openModal('limit', u)} title="Set Limit" style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <TrendingUp size={12} />
                        </button>
                        <button onClick={() => openModal('username', u)} title="Edit Username" style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.2)', color: '#a78bfa', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Pencil size={12} />
                        </button>
                        <button onClick={() => openModal('currency', u)} title="Set Currency" style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)', color: '#34d399', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Globe size={12} />
                        </button>
                        <button onClick={() => toggleStatus(u)} title="Toggle Status" style={{ width: 28, height: 28, borderRadius: 7, background: u.isActive ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)', border: `1px solid ${u.isActive ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`, color: u.isActive ? '#ef4444' : '#10b981', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {u.isActive ? <ToggleRight size={12} /> : <ToggleLeft size={12} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {modal && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.65)' }} onClick={() => setModal(null)} />
            <div style={{ ...card, padding: 28, width: '100%', maxWidth: 400, position: 'relative', zIndex: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ color: '#f0f4ff', fontSize: 16, fontWeight: 600, margin: 0 }}>
                  {modal.type === 'balance'  && 'Set Balance'}
                  {modal.type === 'limit'    && 'Set Daily Limit'}
                  {modal.type === 'username' && 'Edit Username'}
                  {modal.type === 'currency' && 'Set Currency'}
                </h3>
                <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', color: '#4a6080', cursor: 'pointer' }}>
                  <X size={18} />
                </button>
              </div>
              <p style={{ color: '#8ba3c7', fontSize: 13, margin: '0 0 16px' }}>{modal.user.fullName} · {modal.user.accountNumber}</p>

              {(modal.type === 'balance' || modal.type === 'limit') && (
                <div style={{ position: 'relative', marginBottom: 20 }}>
                  <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', fontSize: 14, fontWeight: 700 }}>{currency.symbol}</span>
                  <input
                    type="number"
                    value={inputVal}
                    onChange={e => setInputVal(e.target.value)}
                    min="0"
                    step="0.01"
                    style={{ width: '100%', boxSizing: 'border-box' as const, ...inputBase, padding: '13px 16px 13px 36px', fontFamily: 'monospace' }}
                  />
                </div>
              )}

              {modal.type === 'username' && (
                <input
                  type="text"
                  value={inputVal}
                  onChange={e => setInputVal(e.target.value)}
                  placeholder="Full name"
                  style={{ width: '100%', boxSizing: 'border-box' as const, ...inputBase, padding: '13px 16px', marginBottom: 20 }}
                />
              )}

              {modal.type === 'currency' && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                    {supported.map(c => (
                      <button
                        key={c.code}
                        onClick={() => setInputVal(c.code)}
                        style={{ padding: '10px 8px', borderRadius: 10, border: `1px solid ${inputVal === c.code ? '#1a56db' : 'rgba(139,163,199,0.18)'}`, background: inputVal === c.code ? 'rgba(26,86,219,0.2)' : 'rgba(10,22,40,0.6)', color: inputVal === c.code ? '#60a5fa' : '#8ba3c7', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                        {c.symbol} {c.code}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setModal(null)} style={{ flex: 1, padding: 12, borderRadius: 12, border: '1px solid rgba(139,163,199,0.15)', background: 'rgba(255,255,255,0.05)', color: '#8ba3c7', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Cancel
                </button>
                <button onClick={saveModal} disabled={saving} style={{ flex: 1, padding: 12, borderRadius: 12, background: saving ? 'rgba(26,86,219,0.5)' : '#1a56db', color: 'white', fontSize: 13, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', border: 'none', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  {saving ? 'Saving...' : <><Check size={14} />Save</>}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}