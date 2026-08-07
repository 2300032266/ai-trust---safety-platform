import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  UserPlus,
  LogIn,
  AlertCircle,
  Building2,
  Store,
  UserCheck,
  Shield,
  Sparkles,
  Mail,
  Send,
  RefreshCw,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

interface RegisteredAccount extends User {
  password?: string;
  brandOrDept?: string;
  emailVerified?: boolean;
}

const DEFAULT_PRESETS: RegisteredAccount[] = [
  {
    id: 'USR_101',
    name: 'Sarah Connor',
    email: 'sarah.c@trustmarket.io',
    password: 'klu123',
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    brandOrDept: 'Global Infrastructure Governance',
    emailVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR_102',
    name: 'Alex Vance',
    email: 'alex.v@trustmarket.io',
    password: 'klu123',
    role: 'SAFETY_ANALYST',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    brandOrDept: 'Fraud & Risk Detection Division',
    emailVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'USR_103',
    name: 'Elena Rostova',
    email: 'elena@luxurystyle.store',
    password: 'klu123',
    role: 'SELLER',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    brandOrDept: 'LuxuryStyle Store',
    emailVerified: true,
    createdAt: new Date().toISOString()
  }
];

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [activeMode, setActiveMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  const [loginRole, setLoginRole] = useState<UserRole>('ADMIN');
  const [loginEmail, setLoginEmail] = useState('sarah.c@trustmarket.io');
  const [loginPassword, setLoginPassword] = useState('klu123');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Register Form States & OTP Flow
  const [regStep, setRegStep] = useState<'FORM' | 'OTP_VERIFICATION'>('FORM');
  const [verificationRequired, setVerificationRequired] = useState<boolean>(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('SELLER');
  const [regBrandOrDept, setRegBrandOrDept] = useState('');
  const [regPassword, setRegPassword] = useState('klu123');
  const [regConfirmPassword, setRegConfirmPassword] = useState('klu123');
  
  // OTP Verification States
  const [generatedOtp, setGeneratedOtp] = useState<string>('');
  const [inputOtp, setInputOtp] = useState<string>('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSuccessMsg, setOtpSuccessMsg] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [regError, setRegError] = useState<string | null>(null);

  /**
   * Mock API Endpoint Handler: /api/auth/verify-otp
   * Validates the 6-digit OTP code before finalizing account registration.
   */
  const mockVerifyOtpApiEndpoint = async (payload: {
    email: string;
    otp: string;
    expectedOtp: string;
  }): Promise<{ status: number; success: boolean; message: string }> => {
    // Simulate server latency
    await new Promise(resolve => setTimeout(resolve, 500));

    if (!payload.otp || payload.otp.trim().length !== 6) {
      return {
        status: 400,
        success: false,
        message: 'OTP verification error: Code must be exactly 6 digits.'
      };
    }

    if (payload.otp.trim() === payload.expectedOtp.trim()) {
      return {
        status: 200,
        success: true,
        message: 'Email OTP verified successfully! Finalizing account creation...'
      };
    } else {
      return {
        status: 401,
        success: false,
        message: 'Invalid OTP code. Please check the 6-digit code or click Resend.'
      };
    }
  };

  // Timer for OTP resend cooldown
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleSelectPreset = async (acc: RegisteredAccount) => {
    try {
      setIsLoggingIn(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: acc.email, password: acc.password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      onLogin(data.user);
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      onLogin(data.user);
    } catch (err: any) {
      setLoginError(err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const generateNewOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setResendCooldown(30);
    return code;
  };

  const handleRegisterFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setRegError('Please fill in all required fields.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match.');
      return;
    }

    generateNewOtp();
    setInputOtp('');
    setOtpError(null);
    setOtpSuccessMsg(null);
    setVerificationRequired(true);
    setRegStep('OTP_VERIFICATION');
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    setIsVerifyingOtp(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      if (!inputOtp || inputOtp.trim().length !== 6) {
        setOtpError('OTP verification error: Code must be exactly 6 digits.');
        setIsVerifyingOtp(false);
        return;
      }

      if (inputOtp.trim() !== generatedOtp.trim()) {
        setOtpError('Invalid OTP code. Please check the 6-digit code or click Resend.');
        setIsVerifyingOtp(false);
        return;
      }

      setOtpSuccessMsg('Email OTP verified successfully! Finalizing account creation...');
      setVerificationRequired(false);

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          role: regRole,
          password: regPassword,
          brandOrDept: regBrandOrDept
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');

      setTimeout(() => {
        onLogin(data.user);
      }, 800);
    } catch (err: any) {
      setOtpError(err.message);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0D] text-slate-100 flex flex-col justify-center items-center p-6 font-sans relative overflow-hidden">
      {/* Background Decorative Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#2d2d3a_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full space-y-8 z-10">
        {/* Branding Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-mono text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>TRUSTGUARD ENTERPRISE SECURITY PORTAL</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Role-Based Multi-Agent Security Platform
          </h1>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Authorized portal for Marketplace Sellers, Safety Analysts, and System Administrators. Registration requires email OTP verification.
          </p>
        </div>

        {/* Mode Selector Tabs (Sign In vs Register) */}
        <div className="flex justify-center">
          <div className="bg-[#141418] p-1.5 rounded-xl border border-white/10 flex items-center space-x-2 font-mono text-xs shadow-lg">
            <button
              onClick={() => {
                setActiveMode('LOGIN');
                setLoginError(null);
              }}
              className={`px-6 py-2 rounded-lg font-bold transition flex items-center gap-2 ${
                activeMode === 'LOGIN'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In (Registered Users)</span>
            </button>

            <button
              onClick={() => {
                setActiveMode('REGISTER');
                setRegStep('FORM');
                setRegError(null);
              }}
              className={`px-6 py-2 rounded-lg font-bold transition flex items-center gap-2 ${
                activeMode === 'REGISTER'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Register New Account</span>
            </button>
          </div>
        </div>

        {activeMode === 'LOGIN' ? (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Preset Role Quick Cards */}
            <div className="space-y-2">
              <div className="text-center font-mono text-xs text-slate-400 uppercase tracking-wider">
                Verified Pre-Registered Persona Accounts
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {DEFAULT_PRESETS.map(acc => {
                  const badgeColor =
                    acc.role === 'ADMIN'
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                      : acc.role === 'SAFETY_ANALYST'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40';

                  const scopes =
                    acc.role === 'ADMIN'
                      ? ['All Platform Dashboards', 'Global Overrides & Rules', 'System Security & MLOps']
                      : acc.role === 'SAFETY_ANALYST'
                      ? ['Risk Analysis & Fraud Agent', 'Counterfeit Listing Screening', 'Review Farm Graph Ring']
                      : ['Seller Risk Hub & Store Metrics', 'Product Listing Inspection', 'Store Rules & Reports'];

                  return (
                    <div
                      key={acc.id}
                      onClick={() => !isLoggingIn && handleSelectPreset(acc)}
                      className={`bg-[#141418] hover:bg-[#181820] border border-white/10 hover:border-indigo-500/50 rounded-xl p-5 cursor-pointer transition-all duration-200 group flex flex-col justify-between space-y-4 shadow-xl ${isLoggingIn ? 'opacity-50 pointer-events-none' : ''}`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${badgeColor}`}>
                            {acc.role}
                          </span>
                          <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 font-semibold">
                            <CheckCircle2 className="w-3 h-3" /> OTP VERIFIED
                          </span>
                        </div>

                        <div className="flex items-center space-x-3">
                          <img src={acc.avatar} alt={acc.name} className="w-10 h-10 rounded-full border border-white/10 object-cover" />
                          <div>
                            <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition">{acc.name}</h3>
                            <p className="text-[11px] text-slate-400 font-mono">{acc.email}</p>
                          </div>
                        </div>

                        <p className="text-xs text-slate-400 font-mono">
                          {acc.brandOrDept}
                        </p>
                      </div>

                      <div className="border-t border-white/5 pt-3 space-y-1">
                        <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Authorized Scope:</div>
                        <div className="space-y-1">
                          {scopes.map((s, idx) => (
                            <div key={idx} className="flex items-center space-x-1.5 text-[11px] text-slate-300 font-mono">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>{s}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isLoggingIn}
                        className="w-full py-2 bg-indigo-600/20 group-hover:bg-indigo-600 border border-indigo-500/30 group-hover:border-indigo-500 text-indigo-300 group-hover:text-white font-mono text-xs font-bold rounded transition text-center flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoggingIn ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Authenticating...</span>
                          </>
                        ) : (
                          <>
                            <span>Sign In as {acc.role}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Manual Sign In Box */}
            <div className="bg-[#141418] border border-white/10 rounded-xl p-6 max-w-md mx-auto space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center space-x-2">
                  <KeyRound className="w-4 h-4 text-indigo-400" />
                  <h2 className="text-xs font-mono font-bold uppercase text-slate-300 tracking-wider">
                    Registered Account Sign In
                  </h2>
                </div>
              </div>

              {loginError && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 text-rose-200 rounded-lg font-mono text-xs space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                  {loginError.includes('not registered') && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMode('REGISTER');
                        setRegStep('FORM');
                        setRegEmail(loginEmail);
                      }}
                      className="w-full mt-2 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded transition text-center text-[11px] flex items-center justify-center gap-1.5"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Register Account Now with '{loginEmail}'</span>
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-3 text-xs font-mono">
                <div>
                  <label className="text-slate-400 block mb-1">Select Persona Context</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['ADMIN', 'SAFETY_ANALYST', 'SELLER'] as UserRole[]).map(role => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          setLoginRole(role);
                          if (role === 'SELLER') {
                            setLoginEmail('elena@luxurystyle.store');
                          } else if (role === 'SAFETY_ANALYST') {
                            setLoginEmail('alex.v@trustmarket.io');
                          } else {
                            setLoginEmail('sarah.c@trustmarket.io');
                          }
                        }}
                        className={`py-1.5 px-2 rounded text-[10px] font-bold border transition ${
                          loginRole === role
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-black/40 text-slate-400 border-white/10 hover:text-white'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded transition font-mono flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoggingIn ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Authenticate & Open Authorized Views</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        ) : regStep === 'FORM' ? (
          /* Register Form Box */
          <div className="bg-[#141418] border border-white/10 rounded-xl p-6 max-w-lg mx-auto space-y-4 shadow-2xl animate-in fade-in duration-200">
            <div className="flex items-center space-x-2 border-b border-white/10 pb-3">
              <UserPlus className="w-5 h-5 text-indigo-400" />
              <div>
                <h2 className="text-sm font-mono font-bold uppercase text-white tracking-wider">
                  Register Account & Verify Email OTP
                </h2>
                <p className="text-[11px] text-slate-400 font-mono">
                  Create a new account as a Seller, Safety Analyst, or Admin. Email verification required.
                </p>
              </div>
            </div>

            {regError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded font-mono text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{regError}</span>
              </div>
            )}

            <form onSubmit={handleRegisterFormSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="text-slate-300 font-bold block mb-1">1. Choose Account Authorization Role</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole('SELLER')}
                    className={`p-3 rounded-lg border text-left transition flex flex-col justify-between space-y-1 ${
                      regRole === 'SELLER'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                        : 'bg-black/40 border-white/10 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center space-x-1">
                      <Store className="w-4 h-4 text-amber-400" />
                      <span className="text-[11px]">SELLER</span>
                    </div>
                    <span className="text-[9px] text-slate-400 leading-tight">Merchant store & listing checks</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegRole('SAFETY_ANALYST')}
                    className={`p-3 rounded-lg border text-left transition flex flex-col justify-between space-y-1 ${
                      regRole === 'SAFETY_ANALYST'
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                        : 'bg-black/40 border-white/10 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center space-x-1">
                      <UserCheck className="w-4 h-4 text-cyan-400" />
                      <span className="text-[11px]">ANALYST</span>
                    </div>
                    <span className="text-[9px] text-slate-400 leading-tight">Threat & review ring investigation</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegRole('ADMIN')}
                    className={`p-3 rounded-lg border text-left transition flex flex-col justify-between space-y-1 ${
                      regRole === 'ADMIN'
                        ? 'bg-purple-500/20 border-purple-500 text-purple-300 font-bold'
                        : 'bg-black/40 border-white/10 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center space-x-1">
                      <Shield className="w-4 h-4 text-purple-400" />
                      <span className="text-[11px]">ADMIN</span>
                    </div>
                    <span className="text-[9px] text-slate-400 leading-tight">Full system control & security</span>
                  </button>
                </div>
              </div>

              {/* Role Scope Notice */}
              <div className="p-2.5 bg-black/40 border border-white/5 rounded text-[11px] text-slate-300 space-y-1">
                <span className="text-indigo-400 font-bold uppercase text-[10px]">Role Authorization Scope:</span>
                <p className="text-slate-400">
                  {regRole === 'SELLER' && 'Sellers access: Merchant Store Portal, Product Listing Inspector, Store Policy Rules, Sales Reports.'}
                  {regRole === 'SAFETY_ANALYST' && 'Analysts access: Risk Analysis, Counterfeit Inspection, Review Moderation, GNN Ring Graph, Audit Logs.'}
                  {regRole === 'ADMIN' && 'Admins access: All Dashboards, System Security & Docker MLOps, Global Policy Overrides, Full Audit Trail.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jane Doe"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Work Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. jane@company.com"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">
                  {regRole === 'SELLER' ? 'Merchant / Store Brand Name' : 'Department / Division'}
                </label>
                <input
                  type="text"
                  placeholder={regRole === 'SELLER' ? 'e.g. Acme Apparel Global' : 'e.g. Trust & Safety Division'}
                  value={regBrandOrDept}
                  onChange={e => setRegBrandOrDept(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={regConfirmPassword}
                    onChange={e => setRegConfirmPassword(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded transition font-mono flex items-center justify-center gap-2 mt-2 shadow-lg"
              >
                <Send className="w-4 h-4" />
                <span>Send Email OTP Code & Proceed</span>
              </button>
            </form>
          </div>
        ) : (
          /* Step 2: OTP Verification Form Screen */
          <div className="bg-[#141418] border border-white/10 rounded-xl p-6 max-w-md mx-auto space-y-5 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-indigo-600/20 rounded-full border border-indigo-500/40 flex items-center justify-center text-indigo-400 mx-auto">
                <Mail className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-white font-mono uppercase tracking-wide">
                Verify Email Address OTP
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                We have dispatched a 6-digit verification code to <span className="text-indigo-300 font-bold">{regEmail}</span>.
              </p>
            </div>

            {/* Live Mail Inbox Toast / Banner */}
            <div className="bg-gradient-to-r from-amber-950/40 via-[#161622] to-indigo-950/80 border-2 border-amber-500/60 p-4 rounded-xl space-y-3 font-mono text-xs shadow-2xl animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between text-[11px] border-b border-amber-500/30 pb-2">
                <span className="text-amber-300 font-bold flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-amber-400 animate-bounce" /> Live Email Inbox Simulation (Instant OTP Delivery)
                </span>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> OTP DELIVERED HERE
                </span>
              </div>

              <div className="text-slate-300 text-[11px] space-y-1">
                <p><span className="text-slate-500">To Email:</span> <strong className="text-white">{regEmail}</strong></p>
                <p><span className="text-slate-500">Subject:</span> <strong className="text-indigo-200">Your TrustGuard Account Email Verification OTP Code</strong></p>
              </div>

              <div className="bg-black/80 p-3 rounded-lg border border-amber-500/40 flex items-center justify-between gap-3 shadow-inner">
                <div>
                  <div className="text-[10px] text-amber-400 uppercase tracking-wider font-bold">Your Verification OTP Code:</div>
                  <div className="text-3xl font-black text-amber-300 tracking-widest">{generatedOtp}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setInputOtp(generatedOtp);
                    setOtpSuccessMsg('OTP code auto-filled! Click "Verify OTP & Complete Registration" below.');
                  }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-black font-extrabold text-xs rounded-md shadow-lg transition flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-black" />
                  <span>Auto-Fill Code</span>
                </button>
              </div>
              <p className="text-[11px] text-amber-200/80 font-medium">
                💡 <strong>Note:</strong> In this live preview environment, outbound external emails are simulated in real-time. Use the 6-digit OTP code <span className="text-amber-300 font-bold">({generatedOtp})</span> displayed above or click <strong>Auto-Fill Code</strong> to verify!
              </p>
            </div>

            {otpError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded font-mono text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{otpError}</span>
              </div>
            )}

            {otpSuccessMsg && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded font-mono text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{otpSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOtpSubmit} className="space-y-4 font-mono text-xs">
              <div>
                <label className="text-slate-300 block mb-1 text-center font-bold">
                  Enter 6-Digit OTP Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="000000"
                  value={inputOtp}
                  onChange={e => setInputOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-black/60 border border-indigo-500/50 rounded-lg p-3 text-center text-2xl font-bold text-indigo-200 tracking-widest outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <button
                type="submit"
                disabled={isVerifyingOtp}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-bold rounded-lg transition font-mono flex items-center justify-center gap-2 shadow-lg"
              >
                {isVerifyingOtp ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Validating OTP Code...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify OTP & Complete Registration</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setRegStep('FORM');
                    setVerificationRequired(false);
                  }}
                  className="text-slate-400 hover:text-white transition"
                >
                  ← Edit Registration Info
                </button>

                <button
                  type="button"
                  disabled={resendCooldown > 0}
                  onClick={() => {
                    const newCode = generateNewOtp();
                    setOtpError(null);
                    setOtpSuccessMsg(`New OTP code sent! (${newCode})`);
                  }}
                  className={`flex items-center gap-1 ${
                    resendCooldown > 0 ? 'text-slate-600 cursor-not-allowed' : 'text-indigo-400 hover:text-indigo-300'
                  }`}
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Footer info */}
        <div className="text-center text-[11px] font-mono text-slate-500 space-y-1">
          <p>Protected by Gemini 3.6 Multi-Agent Trust Engine & End-to-End Encryption</p>
        </div>
      </div>
    </div>
  );
};
