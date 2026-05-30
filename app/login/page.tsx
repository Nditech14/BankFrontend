'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/lib/services/AuthService';
import { Eye, EyeOff, Shield, Lock, Mail } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await AuthService.getInstance().login(email, password);
    setLoading(false);
    if (res.success) {
      sessionStorage.setItem('otp_email', email);
      router.push('/verify-otp');
    } else {
      setError(res.message);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      background: '#0a1628',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      fontFamily: "'Sora', sans-serif",
    }}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '56px', height: '56px', borderRadius: '16px', marginBottom: '16px',
          background: 'linear-gradient(135deg, #1a56db, #2563eb)',
        }}>
          <Shield size={26} color="white" />
        </div>
        <h1 style={{ color: '#f0f4ff', fontSize: '28px', fontWeight: 700, margin: '0 0 4px' }}>BankApp</h1>
        <p style={{ color: '#8ba3c7', fontSize: '14px', margin: 0 }}>Secure Digital Banking</p>
      </div>

      {/* Card */}
      <div style={{
        width: '100%',
        maxWidth: '420px',
        background: 'rgba(22,32,53,0.95)',
        border: '1px solid rgba(139,163,199,0.15)',
        borderRadius: '20px',
        padding: '36px 32px',
        boxShadow: '0 0 40px rgba(26,86,219,0.12)',
      }}>
        <h2 style={{ color: '#f0f4ff', fontSize: '20px', fontWeight: 600, margin: '0 0 6px' }}>
          Log in to your account
        </h2>
        <p style={{ color: '#8ba3c7', fontSize: '14px', margin: '0 0 28px' }}>
          Enter your credentials to continue
        </p>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.35)',
            color: '#ef4444', borderRadius: '12px', padding: '12px 16px',
            fontSize: '13px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <Lock size={14} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', color: '#8ba3c7', fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" required
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(139,163,199,0.18)',
                  borderRadius: '12px', padding: '13px 16px 13px 42px',
                  color: '#f0f4ff', fontSize: '14px', fontFamily: 'inherit', outline: 'none',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = '#1a56db'}
                onBlur={e => e.target.style.borderColor = 'rgba(139,163,199,0.18)'}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', color: '#8ba3c7', fontSize: '11px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#4a6080', pointerEvents: 'none' }} />
              <input
                type={showPass ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(139,163,199,0.18)',
                  borderRadius: '12px', padding: '13px 48px 13px 42px',
                  color: '#f0f4ff', fontSize: '14px', fontFamily: 'inherit', outline: 'none',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = '#1a56db'}
                onBlur={e => e.target.style.borderColor = 'rgba(139,163,199,0.18)'}
              />
              <button
                type="button" onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#4a6080', padding: 0, display: 'flex',
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', padding: '14px', borderRadius: '12px', border: 'none',
              background: loading ? 'rgba(26,86,219,0.5)' : '#1a56db',
              color: 'white', fontSize: '14px', fontWeight: 600, fontFamily: 'inherit',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}
          >
            {loading ? (
              <>
                <svg style={{ animation: 'spin 1s linear infinite', width: 16, height: 16 }} viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeDashoffset="8" />
                </svg>
                Verifying...
              </>
            ) : 'Continue'}
          </button>
        </form>
      </div>

      <p style={{ color: '#4a6080', fontSize: '12px', marginTop: '20px', textAlign: 'center' }}>
        Licensed by the Central Bank of Nigeria · NDIC Insured
      </p>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
