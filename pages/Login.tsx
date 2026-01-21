
import React, { useState, useEffect, useRef } from 'react';
import { StorageService } from '../store';
import { User } from '../types';
import { ArrowRight, Sparkles, Loader2, ShieldCheck, User as UserIcon, Mail, KeyRound, Timer, RefreshCcw, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

type LoginStep = 'identifier' | 'otp' | 'verifying';

export default function Login({ onLogin }: LoginProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<LoginStep>('identifier');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isNewUser, setIsNewUser] = useState(false);
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  const otpRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  useEffect(() => {
    let timer: number;
    if (step === 'otp' && timeLeft > 0) {
      timer = window.setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, timeLeft]);

  const handleIdentifierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSending(true);
    setError('');

    const user = StorageService.findUserByEmail(email);
    if (!user && (!firstName || !lastName)) {
      setIsNewUser(true);
      setIsSending(false);
      return;
    }

    setTimeout(() => {
      const result = StorageService.generateOTP(email);
      if (result.success) {
        setStep('otp');
        setTimeLeft(60);
        setOtp(['', '', '', '']);
      } else {
        setError(result.error || "An unexpected error occurred.");
      }
      setIsSending(false);
    }, 1200);
  };

  const handleOtpChange = (index: number, value: string) => {
    // Only allow numbers
    if (!/^\d*$/.test(value)) return;
    
    const char = value.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = char;
    setOtp(newOtp);

    // Auto-focus next
    if (char && index < 3) {
      otpRefs[index + 1].current?.focus();
    }

    // Check if complete
    if (newOtp.every(digit => digit !== '')) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const handleVerify = (code: string) => {
    setStep('verifying');
    setError('');

    setTimeout(() => {
      const result = StorageService.verifyOTP(email, code);
      if (result.success) {
        let user = StorageService.findUserByEmail(email);
        if (!user) {
          user = StorageService.registerUser(firstName, lastName, email);
        }
        onLogin(user);
      } else {
        setStep('otp');
        setError(result.error || "Verification failed.");
        setOtp(['', '', '', '']);
        setTimeout(() => otpRefs[0].current?.focus(), 100);
      }
    }, 1800);
  };

  const resendCode = () => {
    if (timeLeft > 0 || isSending) return;
    setIsSending(true);
    setError('');
    
    setTimeout(() => {
      const result = StorageService.generateOTP(email);
      if (result.success) {
        setTimeLeft(60);
        setOtp(['', '', '', '']);
        otpRefs[0].current?.focus();
      } else {
        setError(result.error || "Failed to resend.");
      }
      setIsSending(false);
    }, 800);
  };

  return (
    <div className="min-h-[90vh] flex flex-col items-center justify-center fade-in px-4 relative overflow-hidden">
      <div className="w-full max-w-2xl relative z-10">
        <div className="text-center mb-12 space-y-4">
          <div className="inline-flex p-4 bg-white/80 rounded-full mb-2 border border-amber-100 shadow-xl backdrop-blur-sm">
            <Sparkles className="text-amber-500" size={32} strokeWidth={1} />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-[0.25em] text-stone-800 serif italic">I.M.A.G.E.</h1>
          <p className="text-amber-600 font-bold text-xl md:text-2xl tracking-tight serif italic">
            Identity, Money, Access, Gifts, and Emotions
          </p>
        </div>

        <div className="bg-white/90 p-10 rounded-[3rem] shadow-2xl shadow-amber-200/20 border border-white/60 relative overflow-hidden backdrop-blur-md">
          <div className="absolute inset-0 gold-shimmer opacity-10"></div>
          
          {step === 'identifier' && (
            <form onSubmit={handleIdentifierSubmit} className="space-y-8 relative z-10 animate-in fade-in duration-500">
              <div className="space-y-6">
                <div className="text-center space-y-2 mb-4">
                  <h3 className="text-2xl font-bold text-stone-800 serif italic">
                    {isNewUser ? "Welcome to the Sanctuary" : "Welcome Back"}
                  </h3>
                  <p className="text-stone-400 text-xs uppercase tracking-[0.2em] font-bold">
                    {isNewUser ? "Please share your name to begin" : "Enter your email to receive access"}
                  </p>
                </div>

                {error && (
                  <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 text-rose-500 text-xs font-medium animate-in fade-in zoom-in-95">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                {isNewUser && (
                  <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-4 duration-500">
                    <div className="space-y-2">
                      <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-stone-400 px-1">First Name</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full px-5 py-4 bg-white/50 border border-amber-50 rounded-2xl focus:ring-4 focus:ring-amber-50 outline-none transition-all text-sm font-light text-stone-700 serif italic"
                        placeholder="Sarah"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-stone-400 px-1">Last Name</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full px-5 py-4 bg-white/50 border border-amber-50 rounded-2xl focus:ring-4 focus:ring-amber-50 outline-none transition-all text-sm font-light text-stone-700 serif italic"
                        placeholder="Chen"
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="block text-[9px] font-bold uppercase tracking-[0.2em] text-stone-400 px-1">Sacred Email</label>
                  <div className="relative">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-amber-200" size={18} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-5 py-4 pl-12 bg-white/50 border border-amber-50 rounded-2xl focus:ring-4 focus:ring-amber-50 outline-none transition-all text-sm font-light text-stone-700 serif italic"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full py-5 bg-stone-800 text-white rounded-[2rem] hover:bg-stone-900 transition-all font-bold shadow-xl flex items-center justify-center gap-3 group border border-stone-700 disabled:bg-stone-400"
              >
                {isSending ? (
                  <Loader2 className="animate-spin text-amber-300" size={20} />
                ) : (
                  <>
                    <span className="uppercase tracking-[0.3em] text-[10px]">Continue to Verification</span>
                    <ArrowRight className="group-hover:translate-x-1 transition-transform text-amber-300" size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {step === 'otp' && (
            <div className="space-y-10 relative z-10 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="text-center space-y-4">
                <div className="inline-flex p-3 bg-amber-50 rounded-full border border-amber-100 text-amber-600">
                  <KeyRound size={24} strokeWidth={1.5} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-stone-800 serif italic">Verify your presence</h3>
                  <p className="text-stone-400 text-xs font-medium">We sent a 4-digit code to <span className="text-stone-600 font-bold">{email}</span></p>
                </div>
              </div>

              <div className="flex justify-center gap-4">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={otpRefs[i]}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className="w-16 h-20 text-center text-4xl font-bold bg-stone-50 border border-amber-100 rounded-2xl focus:ring-4 focus:ring-amber-100 focus:bg-white focus:border-amber-300 outline-none transition-all serif italic text-stone-800 shadow-inner"
                  />
                ))}
              </div>

              {error && (
                <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-center justify-center gap-2 text-rose-500 text-[10px] font-bold uppercase tracking-wider animate-pulse">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              <div className="space-y-6 pt-4">
                <div className="flex items-center justify-center gap-2 text-stone-400">
                  <Timer size={16} className={timeLeft < 10 ? 'text-rose-400' : 'text-amber-300'} />
                  <span className="text-xs font-bold tabular-nums">Expires in {timeLeft}s</span>
                </div>
                
                <button
                  type="button"
                  onClick={resendCode}
                  disabled={timeLeft > 0 || isSending}
                  className={`w-full py-4 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] transition-all rounded-2xl border ${timeLeft > 0 || isSending ? 'text-stone-300 border-stone-100 cursor-not-allowed' : 'text-amber-600 border-amber-100 hover:bg-amber-50'}`}
                >
                  {isSending ? <Loader2 className="animate-spin" size={14} /> : <RefreshCcw size={14} />}
                  Resend Secure Code
                </button>
              </div>
            </div>
          )}

          {step === 'verifying' && (
            <div className="py-20 flex flex-col items-center justify-center space-y-8 animate-in fade-in zoom-in-95 duration-700">
              <div className="relative">
                <Loader2 className="animate-spin text-amber-400" size={80} strokeWidth={1} />
                <ShieldCheck className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-stone-800" size={32} />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold text-stone-800 serif italic">Sanctifying Entry</h3>
                <p className="text-stone-400 text-[10px] uppercase tracking-widest font-extrabold opacity-60">Please wait a moment...</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-[10px] text-stone-300 uppercase font-bold tracking-[0.5em] leading-relaxed">
            SECURE ACCESS PORTAL
          </p>
        </div>
      </div>
    </div>
  );
}
