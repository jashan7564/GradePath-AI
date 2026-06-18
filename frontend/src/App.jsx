import { useEffect, useMemo, useState } from 'react';
import './index.css';

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const tokenKey = 'gradepath-token';

function dateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

const defaultProfile = {
  Hours_Studied: 22, Attendance: 86, Sleep_Hours: 7,
  Previous_Scores: 68, Target_Score: 85, Focus_Score: 72,
  Assignment_Completion: 76, Motivation_Level: 'Medium', Internet_Access: 'Yes'
};

const PROFILE_LIMITS = {
  Hours_Studied: { min: 0, max: 84, hint: 'Recommended: 10-42 hours/week' },
  Attendance: { min: 0, max: 100, hint: 'Enter percentage from 0 to 100' },
  Sleep_Hours: { min: 3, max: 10, hint: 'Healthy range: 7-9 hours/night' },
  Previous_Scores: { min: 0, max: 100, hint: 'Previous exam score percentage' },
  Target_Score: { min: 0, max: 100, hint: 'Target exam score percentage' },
  Focus_Score: { min: 0, max: 100, hint: 'Self-rated focus percentage' },
  Assignment_Completion: { min: 0, max: 100, hint: 'Assignment completion percentage' }
};

function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(Math.max(number, min), max);
}
function studyHealth(hours) {
  return clampNumber((Number(hours) / 42) * 100, 0, 100);
}

function sleepHealth(hours) {
  const sleep = Number(hours);

  if (sleep >= 7 && sleep <= 9) return 100;
  if (sleep < 7) return clampNumber((sleep / 7) * 100, 0, 100);

  return clampNumber(100 - ((sleep - 9) * 20), 0, 100);
}

const starterSubjects = [
  { id: crypto.randomUUID(), name: 'Mathematics', weakness: 82, examDate: dateAfter(14), color: 'violet' },
  { id: crypto.randomUUID(), name: 'Science', weakness: 70, examDate: dateAfter(21), color: 'blue' },
  { id: crypto.randomUUID(), name: 'English', weakness: 45, examDate: dateAfter(28), color: 'green' }
];

const starterTasks = [
  { id: crypto.randomUUID(), title: 'Complete algebra worksheet', subject: 'Mathematics', due: 'Today', done: false, priority: 'High' },
  { id: crypto.randomUUID(), title: 'Revise photosynthesis diagram', subject: 'Science', due: 'Tomorrow', done: false, priority: 'Medium' },
  { id: crypto.randomUUID(), title: 'Write English essay draft', subject: 'English', due: 'Friday', done: true, priority: 'Low' }
];

function useLocalStorage(key, init) {
  const [value, setValue] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; }
    catch { return init; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}

/* ─── APP BACKGROUND SVG ─── */
function AppSvgBg() {
  return (
    <div className="svg-bg" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="ab1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.13"/>
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0"/>
          </radialGradient>
          <radialGradient id="ab2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.10"/>
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0"/>
          </radialGradient>
          <filter id="bblur"><feGaussianBlur stdDeviation="30"/></filter>
        </defs>
        <ellipse cx="180" cy="180" rx="360" ry="320" fill="url(#ab1)" filter="url(#bblur)" style={{animation:'blobFloat 9s ease-in-out infinite'}}/>
        <ellipse cx="1300" cy="720" rx="400" ry="340" fill="url(#ab2)" filter="url(#bblur)" style={{animation:'blobFloat 13s ease-in-out infinite reverse'}}/>
        <pattern id="appDots" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#4f46e5" fillOpacity="0.055"/>
        </pattern>
        <rect width="100%" height="100%" fill="url(#appDots)"/>
        <circle cx="1400" cy="60" r="55" fill="none" stroke="#818cf8" strokeOpacity="0.09" strokeWidth="1.5"/>
        <circle cx="1400" cy="60" r="95" fill="none" stroke="#818cf8" strokeOpacity="0.05" strokeWidth="1"/>
        <circle cx="50" cy="840" r="45" fill="none" stroke="#0ea5e9" strokeOpacity="0.09" strokeWidth="1.5"/>
      </svg>
    </div>
  );
}

/* ─── LANDING SVG HERO ILLUSTRATION ─── */
function HeroIllustration() {
  return (
    <svg viewBox="0 0 520 440" fill="none" xmlns="http://www.w3.org/2000/svg" className="hero-illustration">
      <defs>
        <linearGradient id="cardGrad1" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#6366f1"/>
          <stop offset="1" stopColor="#0ea5e9"/>
        </linearGradient>
        <linearGradient id="cardGrad2" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8b5cf6"/>
          <stop offset="1" stopColor="#6366f1"/>
        </linearGradient>
        <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#6366f1"/>
          <stop offset="1" stopColor="#0ea5e9"/>
        </linearGradient>
        <filter id="cardShadow">
          <feDropShadow dx="0" dy="8" stdDeviation="16" floodColor="#6366f1" floodOpacity="0.18"/>
        </filter>
        <filter id="softShadow">
          <feDropShadow dx="0" dy="4" stdDeviation="10" floodColor="#0f172a" floodOpacity="0.10"/>
        </filter>
        <clipPath id="cardClip">
          <rect x="0" y="0" width="380" height="300" rx="24"/>
        </clipPath>
      </defs>

      {/* Floating background blobs */}
      <ellipse cx="420" cy="80" rx="90" ry="75" fill="#818cf8" fillOpacity="0.09" style={{animation:'blobFloat 8s ease-in-out infinite'}}/>
      <ellipse cx="80" cy="380" rx="70" ry="60" fill="#0ea5e9" fillOpacity="0.09" style={{animation:'blobFloat 11s ease-in-out 1s infinite reverse'}}/>

      {/* Main dashboard card */}
      <g style={{animation:'floatCard 6s ease-in-out infinite'}} filter="url(#cardShadow)">
        <rect x="50" y="60" width="380" height="300" rx="24" fill="white" fillOpacity="0.97"/>

        {/* Card header */}
        <rect x="50" y="60" width="380" height="56" rx="24" fill="url(#cardGrad1)" fillOpacity="0.08"/>
        <rect x="50" y="88" width="380" height="28" fill="url(#cardGrad1)" fillOpacity="0.08"/>
        <circle cx="80" cy="88" r="14" fill="url(#cardGrad1)"/>
        <text x="77" y="93" fill="white" fontSize="13" fontWeight="900" fontFamily="sans-serif">G</text>
        <text x="104" y="84" fill="#0f172a" fontSize="12" fontWeight="800" fontFamily="sans-serif">GradePath AI</text>
        <text x="104" y="98" fill="#64748b" fontSize="10" fontFamily="sans-serif">Smart study planner</text>

        {/* Score prediction section */}
        <text x="76" y="140" fill="#6366f1" fontSize="9" fontWeight="700" fontFamily="sans-serif" letterSpacing="1">PREDICTION ENGINE</text>
        <text x="76" y="172" fill="#0f172a" fontSize="40" fontWeight="900" fontFamily="sans-serif">74%</text>
        <text x="160" y="172" fill="#64748b" fontSize="11" fontFamily="sans-serif">Expected exam</text>
        <text x="160" y="186" fill="#64748b" fontSize="11" fontFamily="sans-serif">score</text>

        {/* Mini ring */}
        <circle cx="380" cy="155" r="38" stroke="#e2e8f0" strokeWidth="7" fill="none"/>
        <circle cx="380" cy="155" r="38" stroke="url(#cardGrad1)" strokeWidth="7" fill="none"
          strokeLinecap="round" strokeDasharray="239" strokeDashoffset="60"
          transform="rotate(-90 380 155)" style={{animation:'ringDraw 2s ease forwards'}}/>
        <text x="375" y="152" fill="#0f172a" fontSize="10" fontWeight="800" fontFamily="sans-serif" textAnchor="middle">AI</text>
        <text x="375" y="163" fill="#64748b" fontSize="8" fontFamily="sans-serif" textAnchor="middle">Grade</text>

        {/* Subject bars */}
        <text x="76" y="210" fill="#334155" fontSize="10" fontWeight="700" fontFamily="sans-serif">Mathematics</text>
        <rect x="76" y="215" width="200" height="7" rx="3.5" fill="#e2e8f0"/>
        <rect x="76" y="215" width="164" height="7" rx="3.5" fill="url(#barGrad)" style={{animation:'barFill 1.5s 0.5s ease both'}}/>
        <text x="284" y="223" fill="#6366f1" fontSize="9" fontWeight="800" fontFamily="sans-serif">82%</text>

        <text x="76" y="239" fill="#334155" fontSize="10" fontWeight="700" fontFamily="sans-serif">Science</text>
        <rect x="76" y="244" width="200" height="7" rx="3.5" fill="#e2e8f0"/>
        <rect x="76" y="244" width="140" height="7" rx="3.5" fill="url(#barGrad)" style={{animation:'barFill 1.5s 0.7s ease both'}}/>
        <text x="284" y="252" fill="#6366f1" fontSize="9" fontWeight="800" fontFamily="sans-serif">70%</text>

        <text x="76" y="268" fill="#334155" fontSize="10" fontWeight="700" fontFamily="sans-serif">English</text>
        <rect x="76" y="273" width="200" height="7" rx="3.5" fill="#e2e8f0"/>
        <rect x="76" y="273" width="90" height="7" rx="3.5" fill="url(#barGrad)" style={{animation:'barFill 1.5s 0.9s ease both'}}/>
        <text x="284" y="281" fill="#6366f1" fontSize="9" fontWeight="800" fontFamily="sans-serif">45%</text>

        {/* Bottom badges */}
        <rect x="76" y="296" width="72" height="22" rx="11" fill="#eef2ff"/>
        <text x="112" y="311" fill="#4f46e5" fontSize="9" fontWeight="800" fontFamily="sans-serif" textAnchor="middle">🔥 6d streak</text>
        <rect x="156" y="296" width="80" height="22" rx="11" fill="#f0fdf4"/>
        <text x="196" y="311" fill="#16a34a" fontSize="9" fontWeight="800" fontFamily="sans-serif" textAnchor="middle">✅ 2/3 tasks</text>
        <rect x="244" y="296" width="80" height="22" rx="11" fill="#fffbeb"/>
        <text x="284" y="311" fill="#d97706" fontSize="9" fontWeight="800" fontFamily="sans-serif" textAnchor="middle">🎯 85% target</text>
      </g>

      {/* Floating AI chip */}
      <g style={{animation:'chipFloat 5s ease-in-out 1s infinite'}}>
        <rect x="330" y="30" width="140" height="42" rx="21" fill="white" filter="url(#softShadow)"/>
        <rect x="340" y="39" width="24" height="24" rx="8" fill="url(#cardGrad1)"/>
        <text x="352" y="54" fill="white" fontSize="13" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">✦</text>
        <text x="374" y="48" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="sans-serif">AI Plan Ready</text>
        <text x="374" y="62" fill="#64748b" fontSize="9" fontFamily="sans-serif">Study plan generated</text>
      </g>

      {/* Floating streak badge */}
      <g style={{animation:'chipFloat 5s ease-in-out 2s infinite'}}>
        <rect x="14" y="170" width="110" height="40" rx="20" fill="white" filter="url(#softShadow)"/>
        <text x="69" y="186" fill="#f59e0b" fontSize="16" textAnchor="middle">🔥</text>
        <text x="69" y="202" fill="#0f172a" fontSize="10" fontWeight="800" fontFamily="sans-serif" textAnchor="middle">6 Day Streak</text>
      </g>

      {/* Floating score chip */}
      <g style={{animation:'chipFloat 5s ease-in-out 0.5s infinite'}}>
        <rect x="370" y="340" width="128" height="40" rx="20" fill="white" filter="url(#softShadow)"/>
        <text x="434" y="356" fill="#10b981" fontSize="16" textAnchor="middle">📈</text>
        <text x="434" y="372" fill="#0f172a" fontSize="10" fontWeight="800" fontFamily="sans-serif" textAnchor="middle">Score +12%</text>
      </g>

      {/* Decorative dots grid */}
      <pattern id="ldots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="1.2" fill="#6366f1" fillOpacity="0.12"/>
      </pattern>
      <rect x="440" y="200" width="80" height="80" fill="url(#ldots)" rx="4"/>
      <rect x="0" y="60" width="50" height="50" fill="url(#ldots)" rx="4"/>

      {/* Pencil decoration */}
      <g transform="translate(470, 300) rotate(-25)" opacity="0.18">
        <rect x="0" y="0" width="12" height="48" rx="3" fill="#f59e0b"/>
        <polygon points="0,48 12,48 6,60" fill="#fde68a"/>
        <rect x="2" y="2" width="8" height="8" rx="1" fill="#fbbf24" fillOpacity="0.5"/>
      </g>

      {/* Star sparkles */}
      <g opacity="0.5" style={{animation:'sparkle 3s ease-in-out infinite'}}>
        <path d="M460 140 L463 150 L473 153 L463 156 L460 166 L457 156 L447 153 L457 150Z" fill="#818cf8"/>
      </g>
      <g opacity="0.35" style={{animation:'sparkle 3s ease-in-out 1.5s infinite'}}>
        <path d="M30 320 L32 327 L39 329 L32 331 L30 338 L28 331 L21 329 L28 327Z" fill="#0ea5e9"/>
      </g>
    </svg>
  );
}

/* ─── LANDING PAGE ─── */
function LandingPage({ onEnter }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [notice, setNotice] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  async function submitAuth(e) {
    e.preventDefault();
    setNotice('Connecting securely…');
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const res = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok || !data.token) throw new Error(data.message || 'Authentication failed.');
      localStorage.setItem(tokenKey, data.token);
      localStorage.setItem('gradepath-user', JSON.stringify(data.user));
      setNotice(mode === 'login' ? 'Welcome back! Opening your dashboard…' : 'Account created! Preparing your workspace…');
      setTimeout(() => onEnter(data), 350);
    } catch (error) {
      setNotice(error.message || 'Unable to connect. Please check the backend server.');
    }
  }

  const features = [
    { icon: '📅', title: 'Habit-Based Scheduling', desc: 'Learns your energy patterns, completion habits, and best focus hours to build realistic study plans.' },
    { icon: '🤖', title: 'AI Assignment Help', desc: 'Get outlines, topic breakdowns, practice questions, and improvement support — instantly.' },
    { icon: '📈', title: 'Progress Tracking', desc: 'Visualize study hours, weak subjects, completion rates, and predicted mark improvements.' },
    { icon: '🎓', title: 'Smart Exam Prep', desc: 'Creates revision schedules, mock-test days, and memory boosters based on your exam date.' },
  ];

  const stats = [
    { num: '10K+', label: 'Plans Created', icon: '👥' },
    { num: '85%', label: 'Improved Consistency', icon: '🎯' },
    { num: '24/7', label: 'AI Always Ready', icon: '⚡' },
    { num: '95%', label: 'Goal Achievement', icon: '🚩' },
  ];

  return (
    <div className={`landing ${visible ? 'landing-visible' : ''}`}>
      {/* Landing SVG background */}
      <div className="landing-svg-bg" aria-hidden="true">
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="lg1" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.18"/>
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0"/>
            </radialGradient>
            <radialGradient id="lg2" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.14"/>
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0"/>
            </radialGradient>
            <radialGradient id="lg3" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.12"/>
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0"/>
            </radialGradient>
            <filter id="lb"><feGaussianBlur stdDeviation="40"/></filter>
          </defs>
          <ellipse cx="200" cy="250" rx="450" ry="400" fill="url(#lg1)" filter="url(#lb)" style={{animation:'blobFloat 10s ease-in-out infinite'}}/>
          <ellipse cx="1300" cy="150" rx="380" ry="320" fill="url(#lg2)" filter="url(#lb)" style={{animation:'blobFloat 14s ease-in-out infinite reverse'}}/>
          <ellipse cx="800" cy="750" rx="320" ry="260" fill="url(#lg3)" filter="url(#lb)" style={{animation:'blobFloat 12s ease-in-out 3s infinite'}}/>
          {/* Dot grid */}
          <pattern id="ldots2" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.5" fill="#6366f1" fillOpacity="0.07"/>
          </pattern>
          <rect width="100%" height="100%" fill="url(#ldots2)"/>
          {/* Decorative rings */}
          <circle cx="1380" cy="880" r="80" fill="none" stroke="#6366f1" strokeOpacity="0.08" strokeWidth="1.5"/>
          <circle cx="1380" cy="880" r="140" fill="none" stroke="#6366f1" strokeOpacity="0.04" strokeWidth="1"/>
          <circle cx="60" cy="60" r="60" fill="none" stroke="#0ea5e9" strokeOpacity="0.08" strokeWidth="1.5"/>
          <circle cx="60" cy="60" r="110" fill="none" stroke="#0ea5e9" strokeOpacity="0.04" strokeWidth="1"/>
          {/* Book icon */}
          <g opacity="0.09" transform="translate(1340,140)">
            <rect x="0" y="12" width="44" height="56" rx="4" fill="none" stroke="#6366f1" strokeWidth="2.5"/>
            <rect x="10" y="0" width="44" height="56" rx="4" fill="none" stroke="#6366f1" strokeWidth="2.5"/>
            <line x1="20" y1="16" x2="44" y2="16" stroke="#6366f1" strokeWidth="2"/>
            <line x1="20" y1="24" x2="44" y2="24" stroke="#6366f1" strokeWidth="2"/>
            <line x1="20" y1="32" x2="38" y2="32" stroke="#6366f1" strokeWidth="2"/>
          </g>
          {/* Star */}
          <g opacity="0.10" transform="translate(80,780)">
            <path d="M20 0 L24 14 L38 14 L27 23 L31 37 L20 28 L9 37 L13 23 L2 14 L16 14Z" fill="#0ea5e9"/>
          </g>
          {/* Checkmark circle */}
          <g opacity="0.08" transform="translate(1350,420)">
            <circle cx="22" cy="22" r="22" fill="none" stroke="#10b981" strokeWidth="3"/>
            <path d="M12 22 L19 29 L32 16" stroke="#10b981" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          </g>
          {/* Pencil */}
          <g opacity="0.07" transform="translate(100,400) rotate(-35)">
            <rect x="0" y="0" width="14" height="52" rx="3" fill="#f59e0b"/>
            <polygon points="0,52 14,52 7,66" fill="#fde68a"/>
            <rect x="2" y="2" width="10" height="10" fill="#fbbf24" fillOpacity="0.5" rx="1"/>
          </g>
        </svg>
      </div>

      {/* NAV */}
      <header className="l-nav">
        <div className="l-brand">
          <div className="l-logo">G</div>
          <span>GradePath <strong>AI</strong></span>
        </div>
        <nav className="l-links">
          <a href="#features">Features</a>
          <a href="#stats">Impact</a>
          <a href="#auth">Get Started</a>
        </nav>
        <div className="l-nav-actions">
          <button className="l-btn-ghost" onClick={() => { setMode('login'); document.getElementById('auth')?.scrollIntoView({behavior:'smooth'}); }}>Log in</button>
          <button className="l-btn-pill" onClick={() => { setMode('signup'); document.getElementById('auth')?.scrollIntoView({behavior:'smooth'}); }}>Sign up free</button>
        </div>
      </header>

      {/* HERO */}
      <section className="l-hero">
        <div className="l-hero-copy">
          <div className="l-kicker">
            <span className="l-kicker-dot"/>
            AI-powered study planning
          </div>
          <h1 className="l-headline">
            Plan smarter.<br/>
            <span className="l-headline-gradient">Study better.</span><br/>
            Score higher.
          </h1>
          <p className="l-sub">
            GradePath AI learns your habits, weak subjects, deadlines, and target marks to build a study schedule that actually works for your routine.
          </p>
          <div className="l-hero-actions">
            <button className="l-btn-primary" onClick={() => { setMode('signup'); document.getElementById('auth')?.scrollIntoView({behavior:'smooth'}); }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
              Start for free
            </button>
            <button className="l-btn-outline" onClick={() => { setMode('login'); document.getElementById('auth')?.scrollIntoView({behavior:'smooth'}); }}>
              Log in to dashboard →
            </button>
          </div>
          <div className="l-trust">
            <div className="l-avatars">
              <div className="l-av">MK</div>
              <div className="l-av">AS</div>
              <div className="l-av">RJ</div>
              <div className="l-av">+</div>
            </div>
            <div className="l-trust-text">
              <div className="l-stars">★★★★★</div>
              <div>Trusted by focused students</div>
            </div>
          </div>
        </div>
        <div className="l-hero-visual">
          <HeroIllustration />
        </div>
      </section>

      {/* FEATURES */}
      <section className="l-section" id="features">
        <div className="l-section-head">
          <div className="l-tag">Features</div>
          <h2>Everything you need to study smarter</h2>
          <p>Built for students who want to study efficiently, track progress, and hit their target scores.</p>
        </div>
        <div className="l-features">
          {features.map(({ icon, title, desc }, i) => (
            <div className="l-feat" key={title} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="l-feat-icon">{icon}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* STATS */}
      <section className="l-section l-stats-section" id="stats">
        <div className="l-stats-inner">
          <div className="l-section-head" style={{color:'#fff'}}>
            <div className="l-tag" style={{background:'rgba(255,255,255,0.12)',color:'#c7d2fe'}}>Impact</div>
            <h2 style={{color:'#fff'}}>Results that speak for themselves</h2>
            <p style={{color:'rgba(255,255,255,0.65)'}}>Built to make study planning clear, measurable, and motivating.</p>
          </div>
          <div className="l-stats">
            {stats.map(({ num, label, icon }, i) => (
              <div className="l-stat" key={label} style={{ animationDelay: `${i * 0.12}s` }}>
                <div className="l-stat-icon">{icon}</div>
                <div className="l-stat-num">{num}</div>
                <div className="l-stat-label">{label}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Decorative SVG inside stats */}
        <svg className="l-stats-deco" viewBox="0 0 800 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle cx="740" cy="40" r="60" stroke="white" strokeOpacity="0.06" strokeWidth="1.5"/>
          <circle cx="740" cy="40" r="100" stroke="white" strokeOpacity="0.03" strokeWidth="1"/>
          <circle cx="60" cy="160" r="50" stroke="white" strokeOpacity="0.06" strokeWidth="1.5"/>
          <pattern id="wdots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="white" fillOpacity="0.06"/>
          </pattern>
          <rect width="800" height="200" fill="url(#wdots)"/>
        </svg>
      </section>

      {/* AUTH */}
      <section className="l-auth-section" id="auth">
        <div className="l-auth-copy">
          <div className="l-tag">Get Started</div>
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your workspace'}</h2>
          <p>Your profile, subjects, tasks, and plans are protected with secure login and saved to the backend database.</p>
          <div className="l-auth-perks">
            {['Personalized AI study plans', 'Score prediction engine', 'Subject weakness tracker', 'Pomodoro focus timer'].map(p => (
              <div key={p} className="l-perk">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                {p}
              </div>
            ))}
          </div>
        </div>
        <form className="l-auth-card" onSubmit={submitAuth}>
          <div className="l-auth-tabs">
            <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Log in</button>
            <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>Sign up</button>
          </div>
          {mode === 'signup' && (
            <div className="l-field">
              <label>Full Name</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Mohit Kumar" autoFocus/>
            </div>
          )}
          <div className="l-field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="student@example.com"/>
          </div>
          <div className="l-field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="••••••••"/>
          </div>
          <button className="l-auth-submit" type="submit">
            {mode === 'login' ? 'Log in & open app →' : 'Create account →'}
          </button>
          {notice && <div className="l-notice">{notice}</div>}
          <p className="l-auth-switch">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </form>
      </section>

      {/* FOOTER */}
      <footer className="l-footer">
        <div className="l-footer-brand">
          <div className="l-logo" style={{width:32,height:32,fontSize:16}}>G</div>
          <div>
            <strong>GradePath AI</strong>
            <span>Smarter planning. Better habits. Higher scores.</span>
          </div>
        </div>
        <div className="l-footer-links">
          <a href="#features">Features</a>
          <a href="#stats">Impact</a>
          <a href="#auth">Get Started</a>
        </div>
      </footer>
    </div>
  );
}

/* ─── NAV ICONS ─── */
const icons = {
  dashboard: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  planner: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  habits: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  assignments: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  subjects: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  focus: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  settings: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
};

function StatCard({ label, value, helper, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-helper">{helper}</div>
    </div>
  );
}

function ProgressBar({ label, value, max = 100 }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="progress">
      <div className="progress-header"><span>{label}</span><b>{value}{max === 100 ? '%' : ''}</b></div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function ScoreRing({ score, band }) {
  const circ = 376;
  const offset = circ - Math.min(score / 100, 1) * circ;
  return (
    <div className="score-ring-wrap">
      <svg className="score-ring-svg" viewBox="0 0 136 136">
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4f46e5"/><stop offset="100%" stopColor="#0ea5e9"/>
          </linearGradient>
        </defs>
        <circle className="ring-bg" cx="68" cy="68" r="60"/>
        <circle className="ring-fill" cx="68" cy="68" r="60"
          style={{ '--ring-offset': offset, strokeDashoffset: offset }}/>
      </svg>
      <div className="ring-label">
        <strong>{band || '—'}</strong>
        <small>Grade</small>
      </div>
    </div>
  );
}

function getPredictionExplanation(profile, prediction) {
  if (!prediction) {
    return 'Generate a smart plan to see how your habits affect your predicted score.';
  }

  const points = [];

  if (Number(profile.Attendance) >= 85) points.push('strong attendance');
  if (Number(profile.Previous_Scores) >= 75) points.push('good previous performance');
  if (Number(profile.Sleep_Hours) >= 7 && Number(profile.Sleep_Hours) <= 9) points.push('healthy sleep');
  if (Number(profile.Focus_Score) < 70) points.push('focus score needs improvement');
  if (Number(profile.Assignment_Completion) < 75) points.push('assignment completion is pulling the score down');

  return points.length
    ? `Your prediction is mainly influenced by ${points.join(', ')}.`
    : 'Your prediction is based on study hours, attendance, sleep, focus, assignments, and subject weakness.';
}

/* ─── MAIN APP ─── */
function App() {
  const [active, setActive] = useState('dashboard');
  const [authToken, setAuthToken] = useState(() => localStorage.getItem(tokenKey) || '');
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('gradepath-user')) || null; }
    catch { return null; }
  });
  const [enteredApp, setEnteredApp] = useState(() => Boolean(localStorage.getItem(tokenKey)));
  const [profile, setProfile] = useLocalStorage('gradepath-profile', defaultProfile);
  const [subjects, setSubjects] = useLocalStorage('gradepath-subjects', []);
  const [tasks, setTasks] = useLocalStorage('gradepath-tasks', []);
  const [appSettings, setAppSettings] = useLocalStorage('gradepath-app-settings', {
    preferredStudyTime: 'Evening', notifications: true
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [assignment, setAssignment] = useState({ topic: '', subject: 'General', output: null });
  const [assignLoading, setAssignLoading] = useState(false);
  const [timer, setTimer] = useState({ seconds: 25 * 60, running: false, mode: 'Focus' });
  const [planHistory, setPlanHistory] = useLocalStorage('gradepath-plan-history', []);
  const [focusSessions, setFocusSessions] = useLocalStorage('gradepath-focus-sessions', 0);
  const [toast, setToast] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useLocalStorage('gradepath-chat-messages', [
    { id: 'welcome', role: 'assistant', content: 'Hi! I’m your GradePath AI assistant. Ask me about study plans, weak subjects, tasks, revision, or assignment ideas.' }
  ]);
  const [newSubject, setNewSubject] = useState({ name: '', weakness: 60, examDate: '' });
  const [newTask, setNewTask] = useState({ title: '', subject: 'General', due: '', priority: 'Medium' });
  const [serverSynced, setServerSynced] = useState(false);

function updateProfileField(key, value) {
  const limits = PROFILE_LIMITS[key];

  if (limits) {
    setProfile((prev) => ({
      ...prev,
      [key]: clampNumber(value, limits.min, limits.max)
    }));
    return;
  }

  setProfile((prev) => ({
    ...prev,
    [key]: value
  }));
}

  function showToast(message, type = 'success') {
    setToast({ message, type });
    window.clearTimeout(window.__gradepathToastTimer);
    window.__gradepathToastTimer = window.setTimeout(() => setToast(null), 2600);
  }

  function authHeaders(extra = {}) {
    return {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...extra
    };
  }

  async function apiRequest(path, options = {}) {
    const res = await fetch(`${apiBase}${path}`, {
      ...options,
      headers: authHeaders(options.headers || {})
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Request failed: ${res.status}`);
    return data;
  }

  async function loadDashboardData() {
    try {
      const [profileRes, subjectRes, taskRes, historyRes] = await Promise.all([
        apiRequest('/api/profile'),
        apiRequest('/api/subjects'),
        apiRequest('/api/tasks'),
        apiRequest('/api/plan/history')
      ]);
      if (profileRes.profile) setProfile({ ...defaultProfile, ...profileRes.profile });
      if (Array.isArray(subjectRes.subjects)) setSubjects(subjectRes.subjects);
      if (Array.isArray(taskRes.tasks)) setTasks(taskRes.tasks);
      if (Array.isArray(historyRes.history)) setPlanHistory(historyRes.history);
      setServerSynced(true);
    } catch (error) {
      showToast(error.message || 'Unable to load saved workspace.', 'warning');
    }
  }

  const completedTasks = tasks.filter(t => t.done).length;
  const averageWeakness = Math.round(subjects.reduce((s, sub) => s + Number(sub.weakness), 0) / Math.max(subjects.length, 1));
  const streak = Number(localStorage.getItem('gradepath-streak') || 6);
  const pendingTasks = tasks.filter((t) => !t.done).length;
const weakSubjects = subjects.filter((s) => Number(s.weakness) >= 70).length;

const profileCompletionItems = [
  profile.Hours_Studied,
  profile.Attendance,
  profile.Sleep_Hours,
  profile.Previous_Scores,
  profile.Target_Score,
  subjects.length,
  tasks.length
];

const profileCompletion = Math.round(
  (profileCompletionItems.filter(Boolean).length / profileCompletionItems.length) * 100
);

  useEffect(() => {
    if (enteredApp && authToken) {
      loadDashboardData();
      generatePlan(false);
    }
  }, [enteredApp, authToken]);

  useEffect(() => {
    if (!enteredApp || !authToken || !serverSynced) return;
    const id = setTimeout(() => {
      apiRequest('/api/profile', { method: 'PUT', body: JSON.stringify({ profile, settings: appSettings }) })
        .catch(() => {});
    }, 600);
    return () => clearTimeout(id);
  }, [profile, appSettings, enteredApp, authToken, serverSynced]);

  useEffect(() => {
    if (!timer.running) return;
    const id = setInterval(() => {
      setTimer(t => {
        if (t.seconds <= 1) {
          if (t.mode === 'Focus') {
            setFocusSessions(count => Number(count || 0) + 1);
            showToast('Focus session completed. Great work!');
          } else {
            showToast('Break finished. Ready for the next focus round?');
          }
          return { ...t, seconds: t.mode === 'Focus' ? 5 * 60 : 25 * 60, running: false, mode: t.mode === 'Focus' ? 'Break' : 'Focus' };
        }
        return { ...t, seconds: t.seconds - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timer.running]);

  const minutes = String(Math.floor(timer.seconds / 60)).padStart(2, '0');
  const seconds = String(timer.seconds % 60).padStart(2, '0');
  const sortedSubjects = useMemo(() => [...subjects].sort((a, b) => b.weakness - a.weakness), [subjects]);

  function buildLocalPlan(list) {
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const ranked = [...list].sort((a, b) => b.weakness - a.weakness);
    return days.map((day, i) => ({
      day,
      blocks: [
        { time: '17:00–18:00', title: `Deep work: ${ranked[i % ranked.length]?.name || 'Main subject'}`, subject: ranked[i % ranked.length]?.name || 'Subject', type: 'Deep Work' },
        { time: '21:00–21:20', title: 'Recall revision', subject: 'Mixed', type: 'Revision' }
      ]
    }));
  }

  async function generatePlan(showLoading = true) {
    if (!authToken) {
      if (showLoading) showToast('Please log in first.', 'warning');
      return;
    }
    if (showLoading) setLoading(true);
    try {
      const data = await apiRequest('/api/plan', {
        method: 'POST',
        body: JSON.stringify({ ...profile, subjects })
      });
      setPrediction(data);
      setPlanHistory(history => [{ id: crypto.randomUUID(), createdAt: new Date().toISOString(), score: data.predicted_score, source: data.prediction_source || 'Backend', gap: data.target_gap }, ...history].slice(0, 8));
      if (showLoading) showToast('Study plan generated successfully.');
    } catch (error) {
      if (showLoading) showToast(error.message || 'Unable to generate plan. Check the backend.', 'warning');
    } finally { setLoading(false); }
  }

  async function askAssignmentAI() {
    if (!assignment.topic.trim()) return;
    if (!authToken) return showToast('Please log in first.', 'warning');
    setAssignLoading(true);
    try {
      const out = await apiRequest('/api/assignment', {
        method: 'POST',
        body: JSON.stringify({ topic: assignment.topic, subject: assignment.subject })
      });
      setAssignment(a => ({ ...a, output: out }));
      showToast('Assignment helper generated output.');
    } catch (error) {
      showToast(error.message || 'Unable to generate assignment output.', 'warning');
    } finally { setAssignLoading(false); }
  }

  async function sendChatMessage(event) {
    event?.preventDefault();
    const text = chatInput.trim();
    if (!text || chatLoading) return;
    if (!authToken) return showToast('Please log in first.', 'warning');

    const userMessage = { id: crypto.randomUUID(), role: 'user', content: text };
    const nextMessages = [...chatMessages, userMessage];
    setChatMessages(nextMessages);
    setChatInput('');
    setChatLoading(true);

    try {
      const data = await apiRequest('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
          profile,
          subjects,
          tasks,
          prediction
        })
      });

      setChatMessages(messages => [
        ...messages,
        { id: crypto.randomUUID(), role: 'assistant', content: data.reply || 'I could not generate a response.' }
      ]);
    } catch (error) {
      setChatMessages(messages => [
        ...messages,
        { id: crypto.randomUUID(), role: 'assistant', content: error.message || 'OpenRouter chatbot is not available right now. Check your server .env key.' }
      ]);
      showToast(error.message || 'Chatbot failed. Check OpenRouter setup.', 'warning');
    } finally {
      setChatLoading(false);
    }
  }

  function clearChat() {
    setChatMessages([
      { id: 'welcome-' + Date.now(), role: 'assistant', content: 'Chat cleared. Ask me anything about your study plan, tasks, subjects, or revision schedule.' }
    ]);
  }

  async function addSubject() {
    if (!newSubject.name.trim()) return showToast('Please enter a subject name.', 'warning');
    try {
      const data = await apiRequest('/api/subjects', {
        method: 'POST',
        body: JSON.stringify({ ...newSubject, weakness: Number(newSubject.weakness), color: 'purple' })
      });
      setSubjects([...subjects, data.subject]);
      setNewSubject({ name: '', weakness: 60, examDate: '' });
      showToast('Subject saved. Generate a new plan to include it.');
    } catch (error) {
      showToast(error.message || 'Unable to save subject.', 'warning');
    }
  }

  async function addTask() {
    if (!newTask.title.trim()) return showToast('Please enter a task title.', 'warning');
    try {
      const data = await apiRequest('/api/tasks', { method: 'POST', body: JSON.stringify({ ...newTask, done: false }) });
      setTasks([data.task, ...tasks]);
      setNewTask({ title: '', subject: 'General', due: '', priority: 'Medium' });
      showToast('Task saved successfully.');
    } catch (error) {
      showToast(error.message || 'Unable to save task.', 'warning');
    }
  }

  async function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const nextDone = !task.done;
    setTasks(tasks.map(t => t.id === id ? { ...t, done: nextDone } : t));
    try {
      await apiRequest(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify({ done: nextDone }) });
    } catch {
      setTasks(tasks);
      showToast('Unable to update task.', 'warning');
    }
  }
  async function removeTask(id) {
    const oldTasks = tasks;
    setTasks(tasks.filter(t => t.id !== id));
    try { await apiRequest(`/api/tasks/${id}`, { method: 'DELETE' }); showToast('Task removed.'); }
    catch { setTasks(oldTasks); showToast('Unable to remove task.', 'warning'); }
  }
  async function removeSubject(id) {
    const oldSubjects = subjects;
    setSubjects(subjects.filter(s => s.id !== id));
    try { await apiRequest(`/api/subjects/${id}`, { method: 'DELETE' }); showToast('Subject removed.'); }
    catch { setSubjects(oldSubjects); showToast('Unable to remove subject.', 'warning'); }
  }
  async function updateSubject(id, updates) {
    const oldSubjects = subjects;
    setSubjects(subjects.map(s => s.id === id ? { ...s, ...updates } : s));
    try { await apiRequest(`/api/subjects/${id}`, { method: 'PUT', body: JSON.stringify(updates) }); }
    catch { setSubjects(oldSubjects); showToast('Unable to save subject change.', 'warning'); }
  }
  async function clearCompletedTasks() {
    const oldTasks = tasks;
    const next = tasks.filter(t => !t.done);
    setTasks(next);
    try { await apiRequest('/api/tasks/completed/all', { method: 'DELETE' }); showToast('Completed tasks cleared.'); }
    catch { setTasks(oldTasks); showToast('Unable to clear completed tasks.', 'warning'); }
  }
  function copyAssignmentOutput() {
    if (!assignment.output) return showToast('Generate assignment output first.', 'warning');
    const out = assignment.output;
    const text = `${out.title}

Starter:
${out.starter}

Outline:
${(out.outline || []).map((x, i) => `${i + 1}. ${x}`).join('\n')}

Checklist:
${(out.checklist || []).map(x => `- ${x}`).join('\n')}`;
    navigator.clipboard?.writeText(text);
    showToast('Assignment output copied.');
  }
  function downloadPlan() {
  const plan = prediction?.plan ?? buildLocalPlan(subjects);

  const html = `
    <html>
      <head>
        <title>GradePath AI Study Plan</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #111827; }
          h1 { color: #4f46e5; margin-bottom: 6px; }
          .meta { color: #64748b; margin-bottom: 24px; }
          .day { border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 14px; }
          .block { margin: 8px 0; }
          .time { font-weight: bold; color: #2563eb; }
        </style>
      </head>
      <body>
        <h1>GradePath AI Weekly Study Plan</h1>
        <div class="meta">
          Predicted Score: ${prediction?.predicted_score ?? '--'}% |
          Target Score: ${profile.Target_Score}% |
          Generated: ${new Date().toLocaleString()}
        </div>
        ${plan.map(day => `
          <div class="day">
            <h2>${day.day}</h2>
            ${day.blocks.map(block => `
              <div class="block">
                <span class="time">${block.time}</span> — ${block.title}
                <br/>
                <small>${block.type}</small>
              </div>
            `).join('')}
          </div>
        `).join('')}
      </body>
    </html>
  `;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  win.print();
}
  async function testBackendConnection() {
    try {
      const res = await fetch(`${apiBase}/api/health`);
      const data = await res.json();
      showToast(data.ok ? 'Backend connection working.' : 'Backend responded but returned an issue.', data.ok ? 'success' : 'warning');
    } catch {
      showToast('Backend not reachable. Start server with npm run dev.', 'warning');
    }
  }

  const navItems = [['dashboard','Dashboard'],['planner','Smart Planner'],['habits','Habits'],['assignments','Assignments'],['subjects','Subjects'],['focus','Focus Timer'],['settings','Settings']];

  const timerProgress = (() => {
    const total = timer.mode === 'Focus' ? 25 * 60 : 5 * 60;
    return ((total - timer.seconds) / total) * 100;
  })();

  if (!enteredApp) {
    return <LandingPage onEnter={(data) => {
      setAuthToken(data.token);
      setCurrentUser(data.user);
      setEnteredApp(true);
    }} />;
  }

  return (
    <>
      <AppSvgBg />
      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
      {chatOpen && (
        <div className="chatbot-backdrop" onClick={() => setChatOpen(false)}>
          <section className="chatbot-panel" onClick={(event) => event.stopPropagation()} aria-label="GradePath AI chatbot">
            <div className="chatbot-header">
              <div>
                <span className="eyebrow">OpenRouter powered</span>
                <h3>GradePath AI Chatbot</h3>
                <p>Ask for revision plans, weak-topic help, task priority, or assignment guidance.</p>
              </div>
              <button className="icon-btn" onClick={() => setChatOpen(false)} aria-label="Close chatbot">×</button>
            </div>

            <div className="chatbot-messages">
              {chatMessages.map((message) => (
                <div key={message.id} className={`chat-message ${message.role === 'user' ? 'chat-user' : 'chat-assistant'}`}>
                  <div className="chat-bubble">{message.content}</div>
                </div>
              ))}
              {chatLoading && (
                <div className="chat-message chat-assistant">
                  <div className="chat-bubble chat-typing"><span className="spinner" style={{width:14,height:14,borderWidth:2}}/>Thinking…</div>
                </div>
              )}
            </div>

            <form className="chatbot-input-row" onSubmit={sendChatMessage}>
              <input
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                placeholder="Ask: Make a 3-day maths revision plan..."
                disabled={chatLoading}
              />
              <button className="primary" type="submit" disabled={chatLoading || !chatInput.trim()}>Send</button>
            </form>

            <div className="chatbot-footer">
              <button className="ghost small" onClick={clearChat} type="button">Clear chat</button>
              <span>Your OpenRouter key stays on the backend only.</span>
            </div>
          </section>
        </div>
      )}
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <div className="logo">G</div>
            <div><h1>GradePath AI</h1><p>Smart study planner</p></div>
          </div>
          <div className="nav-section-label">Navigation</div>
          <nav>
            {navItems.map(([id, label]) => (
              <button key={id} className={active === id ? 'active' : ''} onClick={() => setActive(id)}>
                {icons[id]}{label}
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="sidebar-card">
              <p>Target Score</p>
              <h2>{profile.Target_Score}%</h2>
              <span>{prediction ? `${prediction.target_gap} marks to go` : 'Run analysis'}</span>
            </div>
          </div>
        </aside>

        <main>
          <header className="topbar">
            <div className="topbar-left">
              <span className="eyebrow">Student success workspace</span>
              <h2>{navItems.find(([id]) => id === active)?.[1]}</h2>
            </div>
            <div style={{display:'flex',gap:10}}>
              <button className="primary" onClick={() => setChatOpen(true)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8"/><path d="M8 13h5"/></svg>
                AI Chatbot
              </button>
              <button className="ghost" onClick={() => {
                localStorage.removeItem(tokenKey);
                localStorage.removeItem('gradepath-user');
                setAuthToken('');
                setCurrentUser(null);
                setEnteredApp(false);
                setServerSynced(false);
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M21 3v18"/></svg>
                Logout
              </button>
            </div>
          </header>

          {active === 'dashboard' && (
            <section className="page-grid page-enter">
              <div className="hero-card">
                <div className="hero-card-content">
                  <span className="eyebrow">Prediction Engine</span>
                  <div className="hero-score">{prediction?.predicted_score ?? '--'}%</div>
                  <p>Expected exam score based on study hours, attendance, focus, sleep, and subject weakness levels.</p>
                  <p className="prediction-explanation">
  {getPredictionExplanation(profile, prediction)}
</p>
                  {prediction && (
                    <div style={{marginTop:14,display:'flex',gap:8,flexWrap:'wrap'}}>
                      <span className="badge badge-info">Gap: {prediction.target_gap} marks</span>
                      <span className="badge badge-success">Streak: {streak} days</span>
                     <span className="badge badge-info">
                      {                    prediction.python_model_ok ? 'ML Prediction Active' : 'AI Prediction Engine'}
                        </span>
                    </div>
                  )}
                </div>
                <ScoreRing score={prediction?.predicted_score ?? 0} band={prediction?.band ?? 'Ready'}/>
              </div>
              <div className="stats-row">
                <StatCard label="Predicted Score" value={`${prediction?.predicted_score ?? '--'}%`} helper="Latest AI estimate" icon="🎯"/>
  <StatCard label="Target Score" value={`${profile.Target_Score}%`} helper="Your goal" icon="🏁"/>
  <StatCard label="Pending Tasks" value={pendingTasks} helper="Remaining work" icon="📝"/>
  <StatCard label="Weak Subjects" value={weakSubjects} helper="Need more attention" icon="⚠️"/>
  <StatCard label="Profile Complete" value={`${profileCompletion}%`} helper="Data quality" icon="📌"/>
              </div>
              <div className="two-col">
                <div className="panel">
                  <h3><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>AI Insights</h3>
                  <div className="insight-list">
                    {(prediction?.insights ?? ['Update your study profile to generate personalized AI insights.']).map((item, i) => (
                      <div className="insight-item" key={i}><div className="insight-dot"/>{item}</div>
                    ))}
                  </div>
                </div>
                <div className="panel">
                  <h3><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>Today's Tasks</h3>
                  {tasks.slice(0,5).map(task => (
                    <div className={`task${task.done?' task-done':''}`} key={task.id}>
                      <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)}/>
                      <div className="task-content"><b>{task.title}</b><small>{task.subject} · {task.due}</small></div>
                      <span className={`priority-badge p${task.priority}`}>{task.priority}</span>
                    </div>
                  ))}
                  {tasks.length === 0 && (
  <div className="empty-state">
    <div className="empty-icon">📝</div>
    <b>No tasks added yet</b>
    <p>Create your first study task from the Assignments page.</p>
  </div>
)}
                </div>
              </div>
            </section>
          )}

          {active === 'planner' && (
            <section className="page-grid page-enter">
              <div className="panel wide">
                <h3><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/></svg>Weekly AI Study Plan</h3>
                <p className="muted" style={{marginBottom:20}}>Generated from weakness levels, target score, and your habit profile.</p>
                <div className="button-row" style={{justifyContent:'flex-start',marginBottom:16}}>
                  <button className="primary" onClick={() => generatePlan(true)}>Regenerate Plan</button>
                  <button className="secondary" onClick={downloadPlan}>Download Plan</button>
                  <button className="secondary" onClick={downloadPlan}>Export PDF</button>
                </div>
                <div className="calendar-grid">
                  {(prediction?.plan ?? buildLocalPlan(subjects)).map(day => (
                    <div className="day-card" key={day.day}>
                      <h4>{day.day}</h4>
                      {day.blocks.map((block, i) => (
                        <div className="block" key={i}><span>{block.time}</span><b>{block.title}</b><small>{block.type}</small></div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="panel wide">
                <h3>Recent Plan History</h3>
                {planHistory.length ? <div className="history-list">{planHistory.map(item => (
                  <div className="history-item" key={item.id}>
                    <b>{new Date(item.createdAt).toLocaleString()}</b>
                    <span>Score: {item.score}% · Gap: {item.gap} · {item.source}</span>
                  </div>
                ))}</div> : <p className="muted">No plan history yet. Generate a plan to save one.</p>}
              </div>
            </section>
          )}

          {active === 'habits' && (
            <section className="two-col page-enter">
              <div className="panel">
                <h3>Habit Inputs</h3>
                <div className="form-grid">
                 {[
                   ['Hours_Studied', 'Weekly Study Hours'],
                   ['Attendance', 'Attendance %'],
                  ['Sleep_Hours', 'Sleep Hours / Night'],
                   ['Previous_Scores', 'Previous Score'],
                   ['Target_Score', 'Target Score'],
                   ['Focus_Score', 'Focus Score'],
                   ['Assignment_Completion', 'Assignment Completion %']
                   ].map(([key, label]) => (
                   <label key={key}>
                   {label}
                     <input
                    type="number"
                    min={PROFILE_LIMITS[key].min}
                 max={PROFILE_LIMITS[key].max}
                    value={profile[key]}
                   onChange={(e) => updateProfileField(key, e.target.value)}
                          />
                    <small className="field-hint">{PROFILE_LIMITS[key].hint}</small>
                      </label>
                  ))}
                  <label>Motivation Level<select value={profile.Motivation_Level} onChange={e => setProfile({...profile, Motivation_Level: e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label>
                  <label>Internet Access<select value={profile.Internet_Access} onChange={e => setProfile({...profile, Internet_Access: e.target.value})}><option>Yes</option><option>No</option></select></label>
                </div>
                <button className="primary full" onClick={() => generatePlan(true)}>Update Smart Plan</button>
              </div>
              <div className="panel">
                <h3>Habit Health</h3>
                <ProgressBar label="Hours Studied (weekly)" value={studyHealth(profile.Hours_Studied)}/>
                <ProgressBar label="Sleep Quality" value={sleepHealth(profile.Sleep_Hours)}/>
                <ProgressBar label="Focus Score" value={Number(profile.Focus_Score)}/>
                <ProgressBar label="Assignment Completion" value={Number(profile.Assignment_Completion)}/>
                <ProgressBar label="Sleep Quality" value={Math.min(Number(profile.Sleep_Hours)/9*100,100)}/>
                <div style={{marginTop:20,padding:'14px 16px',borderRadius:'var(--radius)',background:'var(--primary-ultra)',border:'1px solid rgba(79,70,229,0.12)'}}>
                  <div style={{fontSize:12,fontWeight:700,color:'var(--primary)',textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:6}}>Motivation</div>
                  <div style={{fontSize:24,fontWeight:900,color:'var(--text)',letterSpacing:'-0.04em'}}>{profile.Motivation_Level}</div>
                </div>
              </div>
            </section>
          )}

          {active === 'assignments' && (
            <section className="two-col page-enter">
              <div className="panel">
                <h3>AI Assignment Helper</h3>
                <label>Topic<input placeholder="e.g. Photosynthesis, French Revolution" value={assignment.topic} onChange={e => setAssignment({...assignment, topic: e.target.value})} onKeyDown={e => e.key==='Enter' && askAssignmentAI()}/></label>
                <label>Subject<input value={assignment.subject} onChange={e => setAssignment({...assignment, subject: e.target.value})}/></label>
                <button className={`primary full${assignLoading?' btn-loading':''}`} onClick={askAssignmentAI} disabled={assignLoading}>
                  {assignLoading ? <><span className="spinner" style={{width:14,height:14,borderWidth:2}}/>Generating…</> : 'Generate Assignment Help'}
                </button>
                <div className="divider"/>
                <h3 style={{marginBottom:14}}>Add Task</h3>
                <label>Task Title<input value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} placeholder="e.g. Read Chapter 5"/></label>
                <label>Subject<input value={newTask.subject} onChange={e => setNewTask({...newTask, subject: e.target.value})}/></label>
                <label>Due Date<input value={newTask.due} onChange={e => setNewTask({...newTask, due: e.target.value})} placeholder="Tomorrow / 2026-06-20"/></label>
                <label>Priority<select value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})}><option>High</option><option>Medium</option><option>Low</option></select></label>
                <button className="secondary full" onClick={addTask}>Add Task</button>
              </div>
              <div className="panel output-panel">
                <h3>{assignment.output?.title || 'AI Output'}</h3>
                {assignment.output ? (
                  <>
                    <div className="starter-text">{assignment.output.starter}</div>
                    <h4>Outline</h4>
                    <ol>{(assignment.output.outline || []).map((item,i) => <li key={i}>{item}</li>)}</ol>
                    {assignment.output.questions && <>
                      <h4>Practice Questions</h4>
                      <ol>{(assignment.output.questions || []).map((item,i) => <li key={i}>{item}</li>)}</ol>
                    </>}
                    <h4>Checklist</h4>
                    <div className="chips" style={{marginTop:8}}>{(assignment.output.checklist || []).map(item => <span key={item}>{item}</span>)}</div>
                    <div className="button-row" style={{justifyContent:'flex-start',marginTop:16}}>
                      <button className="secondary" onClick={copyAssignmentOutput}>Copy Output</button>
                      <button className="ghost" onClick={() => setAssignment(a => ({...a, output:null}))}>Clear Output</button>
                    </div>
                    {assignment.output.note && <p className="muted" style={{marginTop:16,fontSize:12}}>{assignment.output.note}</p>}
                  </>
                ) : (
                  <div style={{textAlign:'center',padding:'48px 20px',color:'var(--muted-light)'}}>
                    <div style={{fontSize:48,marginBottom:12,opacity:0.35}}>📄</div>
                    <p style={{fontSize:14}}>Enter a topic and generate a clean assignment outline, starter paragraph, and checklist.</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {active === 'subjects' && (
            <section className="two-col page-enter">
              <div className="panel">
                <h3>Subjects & Weak Topics</h3>
                {sortedSubjects.map(sub => (
                  <div className="subject-row" key={sub.id}>
                    <div className="sub-info"><b>{sub.name}</b><small>Exam: {sub.examDate || 'Not set'}</small></div>
                    <input type="range" min="0" max="100" value={sub.weakness} onChange={e => updateSubject(sub.id, { weakness: Number(e.target.value) })}/>
                    <span className="weakness-val">{sub.weakness}%</span>
                    <button className="ghost danger" onClick={() => removeSubject(sub.id)}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                ))}
                {subjects.length===0 && <p className="muted" style={{textAlign:'center',padding:24}}>No subjects added yet.</p>}
              </div>
              <div className="panel">
                <h3>Add Subject</h3>
                <label>Subject Name<input value={newSubject.name} onChange={e => setNewSubject({...newSubject,name:e.target.value})} placeholder="e.g. Physics" onKeyDown={e => e.key==='Enter' && addSubject()}/></label>
                <label>Weakness Level ({newSubject.weakness}%)<input type="range" min="0" max="100" value={newSubject.weakness} onChange={e => setNewSubject({...newSubject,weakness:Number(e.target.value)})}/></label>
                <label>Exam Date<input type="date" value={newSubject.examDate} onChange={e => setNewSubject({...newSubject,examDate:e.target.value})}/></label>
                <button className="primary full" onClick={addSubject}>Add Subject</button>
                <div className="divider"/>
                <h3>All Tasks</h3>
                <div className="button-row" style={{justifyContent:'flex-start',marginBottom:10}}>
                  <button className="ghost" onClick={clearCompletedTasks}>Clear Completed</button>
                </div>
                {tasks.map(task => (
                  <div className={`task${task.done?' task-done':''}`} key={task.id}>
                    <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)}/>
                    <div className="task-content"><b>{task.title}</b><small>{task.subject} · {task.due}</small></div>
                    <button className="ghost" style={{padding:'4px 8px'}} onClick={() => removeTask(task.id)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                ))}
                <div className="empty-state">
  <div className="empty-icon">📚</div>
  <b>No subjects added yet</b>
  <p>Add subjects with weakness levels to improve plan accuracy.</p>
</div>
              </div>
            </section>
          )}

          {active === 'focus' && (
            <section className="two-col page-enter">
              <div className={`panel focus-panel${timer.running?' timer-running':''}`}>
                <div className={`focus-badge${timer.mode==='Break'?' break-mode':''}`}>
                  <div className="dot"/>{timer.mode} Session
                </div>
                <div className="timer-display">{minutes}:{seconds}</div>
                <p className="timer-sub">{timer.running ? (timer.mode==='Focus'?'Stay focused — you got this!':'Take a breath, rest your eyes.') : 'Press start when ready'}</p>
                <ProgressBar label="Session Progress" value={Math.round(timerProgress)}/>
                <div className="button-row" style={{marginTop:20}}>
                  <button className="primary" onClick={() => setTimer(t => ({...t,running:!t.running}))}>
                    {timer.running ? <><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>Pause</> : <><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>Start</>}
                  </button>
                  <button className="secondary" onClick={() => setTimer({seconds:25*60,running:false,mode:'Focus'})}>Reset</button>
                  <button className="ghost" onClick={() => setTimer({seconds:5*60,running:false,mode:'Break'})}>Short Break</button>
                </div>
              </div>
              <div className="panel">
                <h3>Focus Rules</h3>
                <div className="insight-list">
                  {['Work on one task only during a focus session.','Keep your phone silent or in another room.','After each session, mark the task done or reschedule.','Take your break — it restores concentration.','GradePath AI uses your completion habits to improve future plans.'].map((tip,i) => (
                    <div className="insight-item" key={i}><div className="insight-dot"/>{tip}</div>
                  ))}
                </div>
                <div style={{marginTop:20}}><h3 style={{marginBottom:10}}>Session Stats</h3>
                  <StatCard label="Today's Streak" value={`${streak}d`} helper="days studied" icon="🔥"/>
                  <div style={{height:12}}/>
                  <StatCard label="Focus Sessions" value={String(focusSessions)} helper="completed locally" icon="⏱️"/>
                </div>
              </div>
            </section>
          )}

          {active === 'settings' && (
            <section className="two-col page-enter">
              <div className="panel">
                <h3>Account & Workspace</h3>
                <p className="muted" style={{marginBottom:16}}>Your account data is saved securely through the backend and MongoDB.</p>
                <label>Name<input value={currentUser?.name || ''} disabled/></label>
                <label>Email<input value={currentUser?.email || ''} disabled/></label>
                <label>Preferred Study Time<select value={appSettings.preferredStudyTime} onChange={e => setAppSettings({...appSettings,preferredStudyTime:e.target.value})}><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Night</option></select></label>
                <label>Notifications<select value={appSettings.notifications ? 'On' : 'Off'} onChange={e => setAppSettings({...appSettings,notifications:e.target.value==='On'})}><option>On</option><option>Off</option></select></label>
                <button className="secondary full" onClick={testBackendConnection}>Test Backend Connection</button>
                <div className="divider"/>
                <h3>Data Management</h3>
                <button className="ghost full" onClick={() => { if(confirm('Reset local cached data to defaults? Backend account will remain.')){setProfile(defaultProfile);setSubjects(starterSubjects);setTasks(starterTasks);setPlanHistory([]);setFocusSessions(0);showToast('Local cache reset to defaults.');}}}>Reset Local Cache</button>
              </div>
              <div className="panel">
                <h3>Project Features</h3>
                <div className="features-grid">
                  {['JWT authentication','MongoDB database','Protected API routes','Python ML prediction','Smart planner','Assignment AI backend','Weak subject detector','Pomodoro timer','Responsive design','Production-ready settings'].map(f => (
                    <div className="feat-chip" key={f}><div className="feat-dot"/>{f}</div>
                  ))}
                </div>
                <div className="divider"/>
                <h3>About</h3>
                <p className="muted">GradePath AI is a full-stack, habit-aware study planner that uses secure login, database-backed student progress, machine-learning score prediction, and AI-assisted assignment planning.</p>
              </div>
            </section>
          )}
        </main>
      </div>
    </>
  );
}

export default App;
