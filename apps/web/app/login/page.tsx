'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header, Button, PhoneInput } from '@ethioluck/ui';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<'BUYER' | 'SELLER'>('BUYER');
  const [phone, setPhone] = useState('911234567');
  const [step, setStep] = useState<'PHONE' | 'OTP' | 'LOGGED_IN'>('PHONE');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 9) {
      alert('Please enter a valid Ethiopian phone number (e.g. 911234567)');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('OTP');
    }, 800);
  };

  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    // Auto advance focus
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('LOGGED_IN');
      setTimeout(() => {
        if (role === 'SELLER') {
          router.push('/seller/register');
        } else {
          router.push('/');
        }
      }, 1500);
    }, 900);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-sans selection:bg-primary selection:text-surface">
      {/* Highland Vault Common Header */}
      <Header activeRoute="/login" appName="EthioLuck" />

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-8">
        <div className="w-full max-w-md bg-surface-container border border-outline-variant/30 rounded-2xl p-6 sm:p-8 shadow-elevation-2 space-y-6">
          
          {/* Heading */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
              <span>🇪🇹</span>
              <span>Official Secure Sign-In</span>
            </div>
            <h1 className="text-2xl font-extrabold text-on-surface pt-1">
              Welcome to EthioLuck
            </h1>
            <p className="text-xs text-on-surface-variant">
              {role === 'BUYER'
                ? 'Sign in to view your purchased tickets, draw results & claims'
                : 'Access your verified seller console and campaign distribution'}
            </p>
          </div>

          {/* Role Toggle Switch */}
          <div className="grid grid-cols-2 p-1 bg-surface-container-low rounded-xl text-xs font-bold border border-outline-variant/20">
            <button
              type="button"
              onClick={() => {
                setRole('BUYER');
                setStep('PHONE');
              }}
              className={`py-2.5 rounded-lg transition-all ${
                role === 'BUYER'
                  ? 'bg-primary text-surface font-extrabold shadow-glow-emerald'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Participant (Buyer)
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('SELLER');
                setStep('PHONE');
              }}
              className={`py-2.5 rounded-lg transition-all ${
                role === 'SELLER'
                  ? 'bg-tertiary text-surface font-extrabold shadow-glow-gold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Partner Seller
            </button>
          </div>

          {step === 'PHONE' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-on-surface-variant">
                  Ethiopian Phone Number
                </label>
                <PhoneInput
                  value={phone}
                  onChange={(val) => setPhone(val)}
                  placeholder="911 234 567"
                  required
                />
                <span className="block text-[11px] text-on-surface-variant pt-0.5">
                  Compatible with Ethio Telecom (Telebirr) & Safaricom Ethiopia
                </span>
              </div>

              <Button
                variant="primary"
                type="submit"
                disabled={loading}
                className="w-full py-3.5 text-sm font-extrabold shadow-glow-emerald flex items-center justify-center gap-2"
              >
                <span>{loading ? 'Sending OTP...' : 'Send SMS Verification Code'}</span>
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-outline-variant/20" />
                <span className="flex-shrink mx-3 text-[10px] text-on-surface-variant font-bold tracking-wider uppercase">OR FAST SIGN IN</span>
                <div className="flex-grow border-t border-outline-variant/20" />
              </div>

              <Button
                variant="secondary"
                type="button"
                onClick={() => {
                  setPhone('911234567');
                  setStep('OTP');
                }}
                className="w-full py-3 text-xs font-bold flex items-center justify-center gap-2"
              >
                <div className="w-4 h-4 rounded bg-primary text-surface font-black text-[9px] flex items-center justify-center">
                  TB
                </div>
                <span>Instant Sign in with Telebirr SuperApp</span>
              </Button>
            </form>
          )}

          {step === 'OTP' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5 animate-fade-in">
              <div className="text-center space-y-1">
                <span className="text-xs text-on-surface-variant block">
                  Enter the 6-digit code sent via SMS to:
                </span>
                <strong className="text-sm font-mono text-primary tabular-nums">
                  +251 {phone}
                </strong>
              </div>

              <div className="flex justify-center gap-2 py-2">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-input-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    className="w-11 h-12 text-center text-lg font-bold font-mono bg-surface-container-low border border-outline-variant/40 rounded-xl text-on-surface focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none tabular-nums"
                    required
                  />
                ))}
              </div>

              <Button
                variant="primary"
                type="submit"
                disabled={loading}
                className="w-full py-3.5 text-sm font-extrabold shadow-glow-emerald"
              >
                {loading ? 'Verifying Credentials...' : 'Verify & Continue'}
              </Button>

              <button
                type="button"
                onClick={() => setStep('PHONE')}
                className="w-full text-center text-xs text-on-surface-variant hover:text-on-surface pt-1"
              >
                Change Phone Number
              </button>
            </form>
          )}

          {step === 'LOGGED_IN' && (
            <div className="py-6 text-center space-y-3 animate-fade-in">
              <div className="w-12 h-12 rounded-full bg-primary text-surface flex items-center justify-center text-2xl font-black mx-auto shadow-glow-emerald">
                ✓
              </div>
              <h3 className="text-lg font-bold text-on-surface">
                Authentication Successful!
              </h3>
              <p className="text-xs text-on-surface-variant">
                Redirecting to your {role === 'SELLER' ? 'Seller Console' : 'Raffle Storefront'}...
              </p>
            </div>
          )}

          {/* Security Assurance Badge */}
          <div className="pt-2 text-center text-[10px] text-on-surface-variant space-y-1 border-t border-outline-variant/20">
            <div className="flex items-center justify-center gap-1.5 text-primary font-semibold">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Encrypted OTP via National Telecom Gateway</span>
            </div>
            <div>Protected under Ethiopian Cyber Security (INSA) standards</div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant/20 bg-surface-container-low py-6 text-xs text-on-surface-variant text-center">
        <div>© 2026 EthioLuck Platform. All rights reserved. Proclamation 505/2006 compliance.</div>
      </footer>
    </div>
  );
}
