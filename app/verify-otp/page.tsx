'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/lib/services/AuthService';
import { Shield, ArrowLeft, Mail } from 'lucide-react';

export default function VerifyOtpPage() {
  const router = useRouter();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const e = sessionStorage.getItem('otp_email');
    if (!e) { router.push('/login'); return; }
    setEmail(e);
    inputs.current[0]?.focus();
  }, []);

  function handleChange(i: number, val: string) {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) inputs.current[i + 1]?.focus();
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputs.current[i - 1]?.focus();
  }

  function handlePaste(e: React.ClipboardEvent) {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (text.length === 6) { setOtp(text.split('')); inputs.current[5]?.focus(); }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) { setError('Enter all 6 digits.'); return; }
    setError('');
    setLoading(true);
    const res = await AuthService.getInstance().verifyOtp(email, code);
    setLoading(false);
    if (res.success) {
      router.push('/dashboard');
    } else {
      setError(res.message);
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    }
  }

  const maskedEmail = email
    ? email.replace(/(.{2})(.*)(@.*)/, (_, a, b, c) => a + '*'.repeat(b.length) + c)
    : '';

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-4"
      style={{ background: 'var(--navy)' }}
    >
      <div className="fixed top-1/3 right-1/3 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(26,86,219,0.07) 0%, transparent 70%)' }} />

      <div className="w-full fade-in" style={{ maxWidth: '420px' }}>
        <button
          onClick={() => router.push('/login')}
          className="flex items-center gap-2 text-sm mb-7 hover:opacity-80 transition-opacity"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft size={16} /> Back to login
        </button>

        <div
          className="rounded-2xl p-8 card-glow"
          style={{
            background: 'rgba(22,32,53,0.85)',
            border: '1px solid var(--border)',
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Icon */}
          <div
            className="flex items-center justify-center w-13 h-13 rounded-xl mb-5"
            style={{
              width: '52px', height: '52px',
              background: 'rgba(26,86,219,0.15)',
              border: '1px solid rgba(26,86,219,0.3)',
            }}
          >
            <Mail size={24} style={{ color: '#60a5fa' }} />
          </div>

          <h2 className="text-xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            Check your email
          </h2>
          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
            We sent a 6-digit code to
          </p>
          <p className="text-sm font-semibold mb-7 mono" style={{ color: '#60a5fa' }}>
            {maskedEmail}
          </p>

          {error && (
            <div
              className="mb-5 px-4 py-3 rounded-xl text-sm slide-in"
              style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)',
                color: '#ef4444',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="flex gap-2 justify-between mb-7" onPaste={handlePaste}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => { inputs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  className="otp-box rounded-xl flex-1"
                  style={{ minWidth: 0, height: '56px' }}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || otp.join('').length < 6}
              className="btn-primary w-full py-3.5 rounded-xl text-sm font-semibold"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"
                      strokeDasharray="32" strokeDashoffset="8" />
                  </svg>
                  Verifying...
                </span>
              ) : 'Verify & Login'}
            </button>
          </form>

          <p className="text-center text-xs mt-5" style={{ color: 'var(--text-muted)' }}>
            Didn't receive it? Check your spam folder or try logging in again.
          </p>
        </div>
      </div>
    </div>
  );
}
