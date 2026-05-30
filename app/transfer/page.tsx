'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { TransactionService, UserService } from '@/lib/services';
import { User } from '@/lib/models';
import { ArrowLeftRight, Building2, FileText, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';

const BANKS = ['Access Bank','First Bank','GTBank','UBA','Zenith Bank','Fidelity Bank','FCMB','Sterling Bank','Polaris Bank','Wema Bank','Keystone Bank','Union Bank','Stanbic IBTC','OPay','Moniepoint MFB','Kuda Bank','PalmPay','Paga'];
const card  = { background: 'rgba(22,32,53,0.9)', border: '1px solid rgba(139,163,199,0.12)', borderRadius: '16px' };
const input = { width: '100%', boxSizing: 'border-box' as const, background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(139,163,199,0.18)', borderRadius: '12px', padding: '13px 16px 13px 42px', color: '#f0f4ff', fontSize: '14px', fontFamily: 'inherit', outline: 'none' };
const lbl   = { display: 'block', color: '#8ba3c7', fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: '8px' };

export default function TransferPage() {
  const [step, setStep] = useState<'form' | 'confirm' | 'success' | 'error'>('form');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState({ recipientAccountNumber: '', recipientBank: '', amount: '', narration: '' });
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    UserService.getInstance().getProfile().then(setUser);
  }, []);

  const sym = user?.currencySymbol ?? '₦';
  const cur = user?.currency ?? 'NGN';

  const fmtAmt = (n: string) => {
    if (!n) return `${sym}0.00`;
    const num = parseFloat(n);
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, minimumFractionDigits: 2 }).format(num);
    } catch {
      return `${sym}${num.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    }
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === 'form') { setStep('confirm'); return; }
    setLoading(true);
    const res = await TransactionService.getInstance().transfer(form.recipientAccountNumber, form.recipientBank, parseFloat(form.amount), form.narration || undefined);
    setLoading(false);
    setMessage(res.message);
    setStep(res.success ? 'success' : 'error');
  }

  if (step === 'success') return (
    <div style={{ maxWidth: 480, margin: '0 auto' }}>
      <div style={{ ...card, padding: '28px 24px', textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(16,185,129,0.12)', border: '2px solid rgba(16,185,129,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <CheckCircle size={30} color="#10b981" />
        </div>
        <h2 style={{ color: '#f0f4ff', fontSize: 20, fontWeight: 700, margin: '0 0 8px' }}>Transfer Submitted</h2>
        <p style={{ color: '#8ba3c7', fontSize: 14, margin: '0 0 24px' }}>{message}</p>
        <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 12, padding: 16, marginBottom: 24, textAlign: 'left' }}>
          {[['To', form.recipientAccountNumber], ['Bank', form.recipientBank], ['Amount', fmtAmt(form.amount)], ...(form.narration ? [['Note', form.narration]] : [])].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
              <span style={{ color: '#4a6080' }}>{k}</span><span style={{ color: '#f0f4ff' }}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => { setForm({ recipientAccountNumber: '', recipientBank: '', amount: '', narration: '' }); setStep('form'); }}
            style={{ flex: 1, padding: 13, borderRadius: 12, border: '1px solid rgba(139,163,199,0.15)', background: 'rgba(255,255,255,0.05)', color: '#8ba3c7', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            New Transfer
          </button>
          <Link href="/dashboard" style={{ flex: 1, padding: 13, borderRadius: 12, background: '#1a56db', color: 'white', fontSize: 14, fontWeight: 600, textDecoration: 'none', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Dashboard</Link>
        </div>
      </div>
    </div>
  );

  if (step === 'error') return (
    <div style={{ maxWidth: 480, margin: '0 auto' }}>
      <div style={{ ...card, padding: '28px 24px', textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(239,68,68,0.1)', border: '2px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <AlertCircle size={30} color="#ef4444" />
        </div>
        <h2 style={{ color: '#f0f4ff', fontSize: 20, fontWeight: 700, margin: '0 0 8px' }}>Transfer Failed</h2>
        <p style={{ color: '#8ba3c7', fontSize: 14, margin: '0 0 24px' }}>{message}</p>
        <button onClick={() => setStep('form')} style={{ width: '100%', padding: 14, borderRadius: 12, background: '#1a56db', color: 'white', fontSize: 14, fontWeight: 600, cursor: 'pointer', border: 'none', fontFamily: 'inherit' }}>Try Again</button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ color: '#f0f4ff', fontSize: 24, fontWeight: 700, margin: '0 0 4px' }}>Send Money</h1>
        <p style={{ color: '#8ba3c7', fontSize: 14, margin: 0 }}>Transfers are reviewed before processing</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
        {['Details', 'Confirm'].map((s, i) => {
          const active = (i === 0 && step === 'form') || (i === 1 && step === 'confirm');
          const done   = i === 0 && step === 'confirm';
          return (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, background: done ? '#10b981' : active ? '#1a56db' : 'rgba(255,255,255,0.06)', color: done || active ? 'white' : '#4a6080', border: active || done ? 'none' : '1px solid rgba(139,163,199,0.15)' }}>{done ? '✓' : i + 1}</div>
              <span style={{ fontSize: 13, fontWeight: 500, color: active ? '#f0f4ff' : '#4a6080' }}>{s}</span>
              {i < 1 && <div style={{ width: 40, height: 1, background: 'rgba(139,163,199,0.15)' }} />}
            </div>
          );
        })}
      </div>

      <div style={{ ...card, padding: '24px 20px' }}>
        {step === 'confirm' ? (
          <div>
            <h3 style={{ color: '#f0f4ff', fontSize: 16, fontWeight: 600, margin: '0 0 20px' }}>Confirm Transfer</h3>
            {[['Account Number', form.recipientAccountNumber, true], ['Bank', form.recipientBank, false], ['Amount', fmtAmt(form.amount), false, true], ...(form.narration ? [['Narration', form.narration, false]] : [])].map(([k, v, mono, hi]) => (
              <div key={String(k)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(139,163,199,0.08)' }}>
                <span style={{ color: '#8ba3c7', fontSize: 13 }}>{k}</span>
                <span style={{ color: hi ? '#60a5fa' : '#f0f4ff', fontSize: 13, fontWeight: 600, fontFamily: mono ? 'monospace' : 'inherit' }}>{v}</span>
              </div>
            ))}
            <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, padding: 12, margin: '20px 0', color: '#f59e0b', fontSize: 12 }}>
              ⚠ This transfer will be held for admin review before funds are released.
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setStep('form')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '12px 20px', borderRadius: 12, border: '1px solid rgba(139,163,199,0.15)', background: 'rgba(255,255,255,0.05)', color: '#8ba3c7', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                <ArrowLeft size={14} /> Edit
              </button>
              <button onClick={submit} disabled={loading} style={{ flex: 1, padding: 13, borderRadius: 12, background: loading ? 'rgba(26,86,219,0.5)' : '#1a56db', color: 'white', fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', border: 'none', fontFamily: 'inherit' }}>
                {loading ? 'Processing...' : 'Confirm & Send'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={lbl}>Recipient Account Number</label>
              <div style={{ position: 'relative' }}>
                <ArrowLeftRight size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
                <input type="text" inputMode="numeric" value={form.recipientAccountNumber} onChange={e => set('recipientAccountNumber', e.target.value.replace(/\D/, '').slice(0, 10))} placeholder="0000000000" maxLength={10} required style={{ ...input, fontFamily: 'monospace' }} />
              </div>
            </div>
            <div>
              <label style={lbl}>Recipient Bank</label>
              <div style={{ position: 'relative' }}>
                <Building2 size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
                <select value={form.recipientBank} onChange={e => set('recipientBank', e.target.value)} required style={{ ...input, appearance: 'none' }}>
                  <option value="">Select bank</option>
                  {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={lbl}>Amount ({cur})</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', fontSize: 14, fontWeight: 700, pointerEvents: 'none' }}>{sym}</span>
                <input type="number" min="1" step="0.01" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" required style={{ ...input, fontFamily: 'monospace' }} />
              </div>
            </div>
            <div>
              <label style={lbl}>Narration (optional)</label>
              <div style={{ position: 'relative' }}>
                <FileText size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
                <input type="text" value={form.narration} onChange={e => set('narration', e.target.value)} placeholder="e.g. Rent payment" style={input} />
              </div>
            </div>
            <button type="submit" style={{ padding: 14, borderRadius: 12, background: '#1a56db', color: 'white', fontSize: 14, fontWeight: 600, cursor: 'pointer', border: 'none', fontFamily: 'inherit' }}>Continue</button>
          </form>
        )}
      </div>
    </div>
  );
}
