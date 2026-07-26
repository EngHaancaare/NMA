'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';

const translations = {
  en: {
    platform: 'Network Asset Management System',
    signIn: 'Sign in to your workspace',
    signInSub: 'Enter your credentials to access the management console.',
    username: 'Username or email',
    password: 'Password',
    forgotPassword: 'Forgot password?',
    signingIn: 'Signing in...',
    signInBtn: 'Sign In',
    footerNote: 'v4.2.1 · SOC 2 Type II · TLS 1.3 encrypted',
    liveStatus: 'LIVE STATUS',
    assetsOnline: '1,248 assets online',
    headline: 'Visibility across every device on the network.',
    headlineSub: 'Discover, monitor, and manage routers, switches, servers, and network infrastructure.',
    light: 'Light',
    dark: 'Dark',
  },
  so: {
    platform: 'Nidaamka Maamulka Hantida Shabakada',
    signIn: 'Soo gal shaqadaada',
    signInSub: 'Geli xogtaada si aad u gaadho Kontaroolka Maamulka.',
    username: 'Magaca isticmaale ama iimayl',
    password: 'Furaha',
    forgotPassword: 'Furaha illoobay?',
    signingIn: 'Soo galaya...',
    signInBtn: 'Gal',
    footerNote: 'v4.2.1 · SOC 2 Nooc II · TLS 1.3 si qarsoon',
    liveStatus: 'XAALADA TOOSKA',
    assetsOnline: '1,248 hanti oo khadka ah',
    headline: 'Aragti ku dhammaan qalabka shabakada.',
    headlineSub: 'Raadi, ilaali oo maamul darawalada, badhayaasha, kaarbiyayaasha, iyo kaabayaasha shabakada.',
    light: 'Madow',
    dark: 'Cad',
  },
};

export default function LoginPage() {
  const [lang, setLang] = useState<'en' | 'so'>('en');
  const [isDark, setIsDark] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { login } = useAuthStore();

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.style.background = isDark ? '#060a12' : '#f6f8fb';
    return () => { document.documentElement.style.background = ''; };
  }, [isDark]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    const success = await login(username, password);
    if (success) {
      router.push('/dashboard');
    } else {
      setLoading(false);
      setError(true);
    }
  };

  return (
    <div className="login-app" data-dark={isDark}>
      <style jsx global>{`
        .login-app {
          --cyan: #22d3ee;
          --cyan-dim: #0891b2;
          --magenta: #d946ef;
          --stage-bg-0: #060a12;
          --stage-bg-1: #0b1420;
          --panel-bg: #f6f8fb;
          --panel-surface: #ffffff;
          --panel-border: rgba(15, 23, 42, 0.1);
          --panel-text: #101826;
          --panel-muted: #5e7392;
          --panel-input-bg: #ffffff;
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          height: 100dvh;
          height: 100vh;
          width: 100%;
          overflow: hidden;
          background: var(--panel-bg);
          transition: background-color 0.25s ease;
        }
        .login-app[data-dark="true"] {
          --panel-bg: #0b1220;
          --panel-surface: #101a2c;
          --panel-border: rgba(148, 163, 184, 0.14);
          --panel-text: #e7ecf3;
          --panel-muted: #8194ad;
          --panel-input-bg: #0c1524;
        }
        .login-stage {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 40px 48px;
          background:
            radial-gradient(circle at 78% 12%, rgba(217, 70, 239, 0.10), transparent 45%),
            radial-gradient(circle at 20% 85%, rgba(34, 211, 238, 0.10), transparent 50%),
            linear-gradient(160deg, var(--stage-bg-0), var(--stage-bg-1) 60%, var(--stage-bg-0));
          color: #e7ecf3;
          overflow: hidden;
        }
        .brand-row { display: flex; align-items: center; gap: 10px; font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600; letter-spacing: 0.08em; color: #e7ecf3; z-index: 2; }
        .topology-wrap { position: relative; flex: 1; display: flex; align-items: center; justify-content: center; min-height: 0; margin: 8px -12px; }
        .telemetry { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; z-index: 2; }
        .telemetry .col { display: flex; flex-direction: column; gap: 8px; max-width: 360px; }
        .telemetry h1 { margin: 0; font-size: 21px; line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; color: #f4f7fb; }
        .telemetry .lede { margin: 0; font-size: 13px; line-height: 1.55; color: #7d90ab; }
        .telemetry .hd { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; letter-spacing: 0.14em; color: #5e7392; margin-bottom: 4px; }
        .telemetry .stat-line { display: flex; align-items: center; gap: 8px; font-family: 'JetBrains Mono', monospace; font-size: 12.5px; color: #cbe8f2; }
        .telemetry .dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.18), 0 0 8px rgba(52, 211, 153, 0.7); flex-shrink: 0; }
        .login-panel-r { display: flex; flex-direction: column; justify-content: center; align-items: center; position: relative; padding: 28px 56px 40px; background: var(--panel-bg); color: var(--panel-text); transition: background-color 0.25s ease, color 0.25s ease; }
        .login-top-bar { position: absolute; top: 28px; right: 56px; display: flex; justify-content: flex-end; align-items: center; gap: 10px; z-index: 2; }
        .login-lang-wrap { position: relative; }
        .login-lang-btn { display: flex; align-items: center; gap: 6px; padding: 7px 11px; border-radius: 8px; border: 1px solid var(--panel-border); background: var(--panel-surface); color: var(--panel-muted); font-size: 12.5px; font-weight: 600; letter-spacing: 0.02em; cursor: pointer; }
        .login-lang-btn:hover { color: var(--panel-text); border-color: var(--cyan-dim); }
        .login-lang-dropdown { position: absolute; top: calc(100% + 6px); right: 0; min-width: 140px; background: var(--panel-surface); border: 1px solid var(--panel-border); border-radius: 10px; box-shadow: 0 12px 28px rgba(2, 8, 20, 0.18); overflow: hidden; z-index: 10; display: none; }
        .login-lang-dropdown.open { display: block; }
        .login-lang-option { display: block; width: 100%; text-align: left; padding: 9px 12px; font-size: 12.5px; color: var(--panel-muted); background: transparent; border: none; cursor: pointer; }
        .login-lang-option:hover { background: rgba(34, 211, 238, 0.08); color: var(--panel-text); }
        .login-lang-option.active { color: var(--cyan-dim); font-weight: 600; }
        .login-app[data-dark="true"] .login-lang-option.active { color: var(--cyan); }
        .login-theme-toggle { display: flex; align-items: center; gap: 8px; padding: 7px 11px; border-radius: 8px; border: 1px solid var(--panel-border); background: var(--panel-surface); color: var(--panel-muted); font-size: 12.5px; font-weight: 600; cursor: pointer; }
        .login-switch { width: 30px; height: 17px; border-radius: 999px; background: rgba(94, 115, 146, 0.35); padding: 2px; transition: background-color 0.2s ease; }
        .login-switch.on { background: var(--cyan-dim); }
        .login-switch-thumb { width: 13px; height: 13px; border-radius: 50%; background: #fff; transition: transform 0.2s ease; }
        .login-switch.on .login-switch-thumb { transform: translateX(13px); }
        .login-card { width: 100%; max-width: 380px; }
        .login-logo-row { display: flex; align-items: center; gap: 10px; margin-bottom: 36px; }
        .login-logo-mark { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9px; background: linear-gradient(135deg, var(--cyan), var(--cyan-dim)); box-shadow: 0 6px 16px rgba(8, 145, 178, 0.35); }
        .login-logo-text { display: flex; flex-direction: column; font-size: 15px; font-weight: 700; letter-spacing: 0.01em; color: var(--panel-text); }
        .login-logo-text small { font-family: 'JetBrains Mono', monospace; font-size: 9.5px; font-weight: 500; letter-spacing: 0.1em; color: var(--panel-muted); }
        .login-card h1 { margin: 0 0 8px; font-size: 24px; font-weight: 700; letter-spacing: -0.01em; color: var(--panel-text); }
        .login-sub { margin: 0 0 28px; font-size: 13.5px; line-height: 1.5; color: var(--panel-muted); }
        .login-error { margin-bottom: 18px; padding: 10px 13px; border-radius: 8px; border: 1px solid rgba(244, 63, 94, 0.35); background: rgba(244, 63, 94, 0.08); color: #f43f5e; font-size: 13px; display: none; }
        .login-error.show { display: block; }
        .login-field { margin-bottom: 20px; }
        .login-field label { display: block; margin-bottom: 8px; font-size: 13px; font-weight: 600; color: var(--panel-muted); letter-spacing: 0.01em; }
        .login-input-wrap { position: relative; display: flex; align-items: center; }
        .login-input-wrap .input-icon { position: absolute; left: 14px; width: 16px; height: 16px; color: var(--panel-muted); pointer-events: none; }
        .login-input-wrap input { width: 100%; height: 44px; padding: 0 14px 0 40px; border-radius: 9px; border: 1px solid var(--panel-border); background: var(--panel-input-bg); color: var(--panel-text); font-size: 14px; outline: none; transition: border-color 0.15s ease, box-shadow 0.15s ease; }
        .login-input-wrap input::placeholder { color: rgba(94, 115, 146, 0.55); }
        .login-input-wrap input:focus { border-color: var(--cyan-dim); box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.14); }
        .login-toggle-eye { position: absolute; right: 14px; width: 17px; height: 17px; color: var(--panel-muted); cursor: pointer; }
        .login-toggle-eye:hover { color: var(--panel-text); }
        .login-row-between { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        .login-forgot { font-size: 12.5px; font-weight: 600; color: var(--cyan-dim); }
        .login-forgot:hover { color: var(--cyan); text-decoration: underline; }
        .login-btn-signin { width: 100%; height: 44px; border: none; border-radius: 9px; background: linear-gradient(135deg, var(--cyan), var(--cyan-dim)); color: #04141a; font-size: 14px; font-weight: 700; letter-spacing: 0.01em; cursor: pointer; box-shadow: 0 10px 24px rgba(8, 145, 178, 0.28); transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease; }
        .login-btn-signin:hover { transform: translateY(-1px); box-shadow: 0 14px 30px rgba(8, 145, 178, 0.36); }
        .login-btn-signin:disabled { opacity: 0.65; cursor: not-allowed; transform: none; }
        .login-footer-note { margin: 28px 0 0; text-align: center; font-family: 'JetBrains Mono', monospace; font-size: 10.5px; letter-spacing: 0.04em; color: var(--panel-muted); }
        @keyframes pulse-ring { 0%, 100% { opacity: 0.15; transform: scale(0.95); } 50% { opacity: 0.4; transform: scale(1.03); } }
        @keyframes data-dot { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.8; } }
        .pulse-ring { animation: pulse-ring 3s ease-in-out infinite; }
        .pulse-ring:nth-child(2) { animation-delay: 0.8s; }
        .data-dot { animation: data-dot 2.5s ease-in-out infinite; }
        .data-dot:nth-child(2) { animation-delay: 0.3s; }
        .data-dot:nth-child(3) { animation-delay: 0.6s; }
        .data-dot:nth-child(4) { animation-delay: 0.9s; }
        .data-dot:nth-child(5) { animation-delay: 1.2s; }
        .data-dot:nth-child(6) { animation-delay: 1.5s; }
        .data-dot:nth-child(7) { animation-delay: 1.8s; }
        .data-dot:nth-child(8) { animation-delay: 2.1s; }
        @media (max-width: 980px) {
          .login-app { grid-template-columns: 1fr; }
          .login-stage { display: none; }
          .login-panel-r { padding: 60px 24px 32px; min-height: 100vh; min-height: 100dvh; }
          .login-top-bar { top: 16px; right: 24px; }
        }
        @media (max-width: 420px) { .login-panel-r { padding: 60px 18px 28px; } .login-top-bar { top: 14px; right: 18px; } }
      `}</style>

      <section className="login-stage">
        <div className="brand-row">
          <span className="mark">
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
              <circle cx="13" cy="13" r="12" stroke="#22d3ee" strokeWidth="1.4" opacity="0.5" />
              <circle cx="13" cy="13" r="3.4" fill="url(#gmarkL)" />
              <circle cx="13" cy="4" r="1.6" fill="#22d3ee" />
              <circle cx="22" cy="17" r="1.6" fill="#22d3ee" />
              <circle cx="4" cy="17" r="1.6" fill="#22d3ee" />
              <line x1="13" y1="13" x2="13" y2="4" stroke="#22d3ee" strokeWidth="1" />
              <line x1="13" y1="13" x2="22" y2="17" stroke="#22d3ee" strokeWidth="1" />
              <line x1="13" y1="13" x2="4" y2="17" stroke="#22d3ee" strokeWidth="1" />
              <defs>
                <linearGradient id="gmarkL" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#22d3ee" />
                  <stop offset="1" stopColor="#0891b2" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          NAMS&nbsp;<span style={{ color: '#5E7392', fontWeight: 400 }}>| {t.platform}</span>
        </div>

        <div className="topology-wrap">
          <svg viewBox="0 0 620 600" preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height: '100%', display: 'block' }}>
            <defs>
              <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
                <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#0891b2" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="magentaGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#d946ef" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#d946ef" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cyanLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.1" />
                <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="magentaLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#d946ef" stopOpacity="0.1" />
                <stop offset="50%" stopColor="#d946ef" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#d946ef" stopOpacity="0.1" />
              </linearGradient>
              <filter id="glowCyan"><feGaussianBlur stdDeviation="4" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              <filter id="glowMagenta"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>

            <g opacity="0.08" id="grid">
              {Array.from({ length: 18 }, (_, i) => (
                <line key={`v${i}`} x1={i * 36} y1={0} x2={i * 36} y2={600} stroke="#64748b" strokeWidth="0.5" />
              ))}
              {Array.from({ length: 17 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 36} x2={620} y2={i * 36} stroke="#64748b" strokeWidth="0.5" />
              ))}
            </g>

            <circle cx="310" cy="300" r="120" fill="url(#globeGlow)" />

            <g filter="url(#glowCyan)" opacity="0.9">
              <circle cx="310" cy="300" r="72" fill="none" stroke="#22d3ee" strokeWidth="1.2" />
              <ellipse cx="310" cy="300" rx="72" ry="28" fill="none" stroke="#22d3ee" strokeWidth="0.8" opacity="0.5" />
              <ellipse cx="310" cy="300" rx="72" ry="52" fill="none" stroke="#22d3ee" strokeWidth="0.6" opacity="0.3" transform="rotate(30 310 300)" />
              <ellipse cx="310" cy="300" rx="72" ry="52" fill="none" stroke="#22d3ee" strokeWidth="0.6" opacity="0.3" transform="rotate(-30 310 300)" />
              <ellipse cx="310" cy="300" rx="28" ry="72" fill="none" stroke="#22d3ee" strokeWidth="0.7" opacity="0.4" />
              <ellipse cx="310" cy="300" rx="52" ry="72" fill="none" stroke="#22d3ee" strokeWidth="0.5" opacity="0.25" transform="rotate(20 310 300)" />
              <ellipse cx="310" cy="300" rx="52" ry="72" fill="none" stroke="#22d3ee" strokeWidth="0.5" opacity="0.25" transform="rotate(-20 310 300)" />
              <circle cx="310" cy="300" r="4" fill="#22d3ee" opacity="0.9" />
            </g>

            <circle className="pulse-ring" cx="310" cy="300" r="82" fill="none" stroke="#22d3ee" strokeWidth="0.6" opacity="0.2" />
            <circle className="pulse-ring" cx="310" cy="300" r="95" fill="none" stroke="#06b6d4" strokeWidth="0.4" opacity="0.15" />

            <g stroke="url(#cyanLine)" strokeWidth="1.5" fill="none">
              <line x1="310" y1="300" x2="490" y2="130" />
              <line x1="310" y1="300" x2="520" y2="290" />
              <line x1="310" y1="300" x2="440" y2="480" />
              <line x1="310" y1="300" x2="150" y2="400" />
              <line x1="310" y1="300" x2="200" y2="180" />
            </g>
            <g stroke="url(#magentaLine)" strokeWidth="1.5" fill="none" filter="url(#glowMagenta)">
              <line x1="310" y1="300" x2="130" y2="200" />
              <line x1="310" y1="300" x2="380" y2="150" />
              <line x1="310" y1="300" x2="490" y2="380" />
              <line x1="310" y1="300" x2="160" y2="310" />
            </g>
            <g stroke="#22d3ee" strokeWidth="0.6" opacity="0.3" fill="none">
              <line x1="490" y1="130" x2="560" y2="80" />
              <line x1="150" y1="400" x2="80" y2="470" />
              <line x1="440" y1="480" x2="520" y2="530" />
              <line x1="200" y1="180" x2="100" y2="120" />
            </g>

            <g transform="translate(490,130)">
              <circle r="22" fill="url(#nodeGlow)" opacity="0.6" />
              <rect x="-16" y="-14" width="32" height="28" rx="4" fill="none" stroke="#22d3ee" strokeWidth="1.2" />
              <line x1="-10" y1="-4" x2="-10" y2="6" stroke="#22d3ee" strokeWidth="1.5" />
              <line x1="-2" y1="-4" x2="-2" y2="6" stroke="#22d3ee" strokeWidth="1.5" />
              <line x1="6" y1="-4" x2="6" y2="6" stroke="#22d3ee" strokeWidth="1.5" />
              <text x="0" y="26" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#22d3ee" fontWeight="600">SWITCH</text>
            </g>
            <g transform="translate(560,80)">
              <circle r="20" fill="url(#magentaGlow)" opacity="0.5" />
              <rect x="-14" y="-18" width="28" height="36" rx="3" fill="none" stroke="#d946ef" strokeWidth="1.2" />
              <line x1="-8" y1="-10" x2="8" y2="-10" stroke="#d946ef" strokeWidth="0.8" />
              <line x1="-8" y1="-2" x2="8" y2="-2" stroke="#d946ef" strokeWidth="0.8" />
              <line x1="-8" y1="6" x2="8" y2="6" stroke="#d946ef" strokeWidth="0.8" />
              <line x1="-8" y1="14" x2="8" y2="14" stroke="#d946ef" strokeWidth="0.8" />
              <text x="0" y="28" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#d946ef" fontWeight="600">RACK</text>
            </g>
            <g transform="translate(520,290)">
              <circle r="20" fill="url(#magentaGlow)" opacity="0.5" />
              <polygon points="0,-14 12,-7 12,7 0,14 -12,7 -12,-7" fill="none" stroke="#d946ef" strokeWidth="1.2" />
              <circle cx="-4" cy="-2" r="2" fill="#d946ef" opacity="0.8" />
              <circle cx="4" cy="2" r="2" fill="#d946ef" opacity="0.8" />
              <text x="0" y="26" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#d946ef" fontWeight="600">ROUTER</text>
            </g>
            <g transform="translate(490,380)">
              <circle r="20" fill="url(#nodeGlow)" opacity="0.5" />
              <path d="M-12,2 a5,5 0 0,1 5,-5 a6,6 0 0,1 6,1 a4,4 0 0,1 4,-1 a5,5 0 0,1 5,5 v3 a3,3 0 0,1 -3,3 h-14 a3,3 0 0,1 -3,-3 z" fill="none" stroke="#22d3ee" strokeWidth="1.2" />
              <text x="0" y="26" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#22d3ee" fontWeight="600">INTERNET</text>
            </g>
            <g transform="translate(440,480)">
              <circle r="22" fill="url(#magentaGlow)" opacity="0.5" />
              <path d="M0,-14 C-3,-10 -8,-4 -8,4 C-8,10 -3,14 0,14 C3,14 8,10 8,4 C8,-4 3,-10 0,-14Z" fill="none" stroke="#d946ef" strokeWidth="1.2" />
              <path d="M0,-6 C-2,-3 -4,0 -4,3 C-4,6 -2,8 0,8 C2,8 4,6 4,3 C4,0 2,-3 0,-6Z" fill="none" stroke="#d946ef" strokeWidth="0.8" opacity="0.6" />
              <text x="0" y="28" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#d946ef" fontWeight="600">FIREWALL</text>
            </g>

            <g opacity="0.55">
              <g transform="translate(200,180)"><rect x="-8" y="-8" width="16" height="16" rx="2" fill="none" stroke="#22d3ee" strokeWidth="0.8" transform="rotate(15)" /></g>
              <g transform="translate(130,200)"><rect x="-6" y="-6" width="12" height="12" rx="1.5" fill="none" stroke="#22d3ee" strokeWidth="0.7" transform="rotate(-10)" /></g>
              <g transform="translate(160,310)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="none" stroke="#06b6d4" strokeWidth="0.7" transform="rotate(20)" /></g>
              <g transform="translate(100,120)"><rect x="-5" y="-5" width="10" height="10" rx="1.5" fill="none" stroke="#22d3ee" strokeWidth="0.6" transform="rotate(-5)" /></g>
              <g transform="translate(80,470)"><rect x="-6" y="-6" width="12" height="12" rx="1.5" fill="none" stroke="#22d3ee" strokeWidth="0.7" transform="rotate(8)" /></g>
              <g transform="translate(520,530)"><rect x="-6" y="-6" width="12" height="12" rx="1.5" fill="none" stroke="#06b6d4" strokeWidth="0.7" transform="rotate(-12)" /></g>
            </g>

            <circle className="data-dot" cx="170" cy="250" r="1.5" fill="#22d3ee" opacity="0.5" />
            <circle className="data-dot" cx="420" cy="200" r="1.5" fill="#d946ef" opacity="0.4" />
            <circle className="data-dot" cx="260" cy="430" r="1.5" fill="#22d3ee" opacity="0.3" />
            <circle className="data-dot" cx="550" cy="210" r="1.5" fill="#06b6d4" opacity="0.4" />
            <circle className="data-dot" cx="380" cy="350" r="1.5" fill="#d946ef" opacity="0.3" />
            <circle className="data-dot" cx="120" cy="380" r="1.5" fill="#22d3ee" opacity="0.4" />
            <circle className="data-dot" cx="350" cy="140" r="1" fill="#22d3ee" opacity="0.5" />
            <circle className="data-dot" cx="220" cy="500" r="1" fill="#06b6d4" opacity="0.3" />
          </svg>
        </div>

        <div className="telemetry">
          <div className="col">
            <h1>{t.headline}</h1>
            <p className="lede">{t.headlineSub}</p>
          </div>
          <div className="col" style={{ alignItems: 'flex-end' }}>
            <div className="hd">{t.liveStatus}</div>
            <div className="stat-line"><span className="dot" /> <span>{t.assetsOnline}</span></div>
          </div>
        </div>
      </section>

      <section className="login-panel-r">
        <div className="login-top-bar">
          <div className="login-lang-wrap" onClick={(e) => e.stopPropagation()}>
            <button className="login-lang-btn" onClick={() => setLangOpen(!langOpen)} type="button">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span>{lang === 'en' ? 'EN' : 'SO'}</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            <div className={`login-lang-dropdown ${langOpen ? 'open' : ''}`}>
              <button className={`login-lang-option ${lang === 'en' ? 'active' : ''}`} onClick={() => { setLang('en'); setLangOpen(false); }} type="button">English</button>
              <button className={`login-lang-option ${lang === 'so' ? 'active' : ''}`} onClick={() => { setLang('so'); setLangOpen(false); }} type="button">Soomaali</button>
            </div>
          </div>

          <button className="login-theme-toggle" onClick={() => setIsDark(!isDark)} type="button">
            <span>{isDark ? t.dark : t.light}</span>
            <div className={`login-switch ${isDark ? 'on' : ''}`}><div className="login-switch-thumb" /></div>
          </button>
        </div>

        <div className="login-card">
          <div className="login-logo-row">
            <div className="login-logo-mark">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="9" r="2.4" fill="#fff" />
                <circle cx="9" cy="2.5" r="1.4" fill="#fff" opacity="0.9" />
                <circle cx="15" cy="12" r="1.4" fill="#fff" opacity="0.9" />
                <circle cx="3" cy="12" r="1.4" fill="#fff" opacity="0.9" />
                <line x1="9" y1="9" x2="9" y2="2.5" stroke="#fff" strokeWidth="1" />
                <line x1="9" y1="9" x2="15" y2="12" stroke="#fff" strokeWidth="1" />
                <line x1="9" y1="9" x2="3" y2="12" stroke="#fff" strokeWidth="1" />
              </svg>
            </div>
            <div className="login-logo-text">NAMS<small>NETWORK ASSET MANAGEMENT SYSTEM</small></div>
          </div>

          <h1>{t.signIn}</h1>
          <p className="login-sub">{t.signInSub}</p>

          <div className={`login-error ${error ? 'show' : ''}`}>Invalid username or password</div>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label>{t.username}</label>
              <div className="login-input-wrap">
                <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M4.5 20c1.2-3.6 4.1-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
                </svg>
                <input type="text" placeholder="Enter username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
              </div>
            </div>

            <div className="login-field">
              <label>{t.password}</label>
              <div className="login-input-wrap">
                <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="5" y="10.5" width="14" height="9" rx="2" />
                  <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                </svg>
                <input type={showPassword ? 'text' : 'password'} placeholder="Enter password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                <svg className="login-toggle-eye" onClick={() => setShowPassword(!showPassword)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </div>
            </div>

            <div className="login-row-between">
              <div />
              <span className="login-forgot" style={{ cursor: 'default', opacity: 0.5 }}>{t.forgotPassword}</span>
            </div>

            <button type="submit" className="login-btn-signin" disabled={loading}>
              {loading ? t.signingIn : t.signInBtn}
            </button>
          </form>

          <p className="login-footer-note">{t.footerNote}</p>
        </div>
      </section>
    </div>
  );
}
