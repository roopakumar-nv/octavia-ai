import { useEffect, useMemo, useRef, useState } from 'react';

const chapters = [
  { id: 'hero', label: '01 · Signal' },
  { id: 'live-data', label: '02 · Live data' },
  { id: 'capabilities', label: '03 · Capabilities' },
  { id: 'governance', label: '04 · Governance' },
  { id: 'security', label: '05 · Security' },
  { id: 'roi', label: '06 · ROI' },
  { id: 'demo', label: '07 · Demo' },
  { id: 'chat', label: '08 · Ask Octavia' },
  { id: 'dashboard', label: '09 · Dashboard' },
];

const capabilities = [
  ['Adaptive journeys', 'Every message, offer and next step reshapes itself around live intent — not a static segment from last quarter.'],
  ['Conversational care', 'Warm, on-brand answers across chat, email and voice, with a human handoff the moment nuance matters.'],
  ['Signal stitching', 'Product, billing, support and campaign events become one readable customer story in real time.'],
  ['Experiment studio', 'Test tone, timing and channel safely. Winners scale automatically; losers retire quietly.'],
  ['Revenue moments', 'Spot churn risk, expansion cues and dormant accounts early enough to act with grace.'],
  ['Team copilot', 'Summaries, suggested replies and next-best actions land inside the tools your team already opens.'],
];

function TentacleCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let frame;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.68;
      const cy = h * 0.42;
      const time = t * 0.00045;

      // Soft central glow — the "head" of an abstract octopus-like form.
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(w, h) * 0.55);
      glow.addColorStop(0, 'rgba(196, 141, 255, 0.85)');
      glow.addColorStop(0.35, 'rgba(124, 58, 237, 0.38)');
      glow.addColorStop(1, 'rgba(76, 29, 149, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.55, 0, Math.PI * 2);
      ctx.fill();

      // Flowing tentacle ribbons.
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2 + Math.sin(time + i) * 0.18;
        const length = Math.min(w, h) * (0.34 + (i % 3) * 0.07);
        ctx.beginPath();
        for (let s = 0; s <= 60; s += 1) {
          const p = s / 60;
          const wave = Math.sin(p * 7 - time * 3 + i * 1.7) * 34 * p;
          const r = 46 + p * length;
          const x = cx + Math.cos(angle) * r + Math.cos(angle + Math.PI / 2) * wave;
          const y = cy + Math.sin(angle) * r * 0.82 + Math.sin(angle + Math.PI / 2) * wave + p * p * 70;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
        grad.addColorStop(0, 'rgba(233, 213, 255, 0.95)');
        grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.75)');
        grad.addColorStop(1, 'rgba(59, 7, 100, 0.05)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 15 - i;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(168, 85, 247, 0.55)';
        ctx.shadowBlur = 24;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Eyes — two calm points of light.
      for (const dx of [-34, 34]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy - 8 + Math.sin(time * 2) * 3, 7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.fill();
      }

      // Drifting particles.
      for (let i = 0; i < 70; i += 1) {
        const x = ((i * 173.3 + t * 0.012 * (1 + (i % 5))) % (w + 40)) - 20;
        const y = (i * 97.7) % h + Math.sin(time * 2 + i) * 10;
        ctx.beginPath();
        ctx.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(216, 180, 254, ${0.18 + (i % 4) * 0.12})`;
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="tentacle-canvas" aria-hidden="true" />;
}

function useActiveChapter() {
  const [active, setActive] = useState('hero');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px' },
    );
    chapters.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  return active;
}

const money = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);


const CHAT_SUGGESTIONS = [
  'What can Octavia do?',
  'How does the ROI calculator work?',
  'Is my customer data secure?',
  'How do I book a demo?',
];

// Local mirror of the Java chat engine, used when the backend is offline
// (e.g. the GitHub Pages build has no API behind it).
function localChatAnswer(message) {
  const text = message.toLowerCase();
  const rules = [
    [['capabilit', 'what can', 'features', 'journeys', 'churn', 'copilot'],
      'Octavia combines adaptive journeys, conversational care with human handoff, signal stitching, an experiment studio, revenue-moment detection and a team copilot. See the Capabilities chapter for each one.'],
    [['roi', 'return', 'savings', 'calculator', 'worth'],
      'The ROI calculator estimates support savings (tickets resolved automatically × cost per ticket) plus revenue lift. Try the sliders in the ROI chapter — with the Java API running it calculates server-side.'],
    [['price', 'pricing', 'cost', 'plan', 'pay'],
      'Pricing depends on customer volume and channels, so there is no public list in this demo. Book a demo with your team size and ticket volume for a real estimate.'],
    [['security', 'secure', 'privacy', 'encrypt', 'gdpr', 'residency', 'sso'],
      'Data is encrypted in transit and at rest, access is role-based with SSO/SCIM, regional residency is available, and your data never trains models for anyone else.'],
    [['governance', 'guardrail', 'approval', 'brand voice', 'escalation', 'human'],
      'You set readable guardrails — brand voice, refund limits, escalation thresholds — and Octavia acts inside them, explains decisions, and asks a human before anything irreversible.'],
    [['live data', 'real time', 'streaming', 'timeline', 'intent'],
      'Clicks, carts, tickets and renewals stream into one timeline with sub-second ingestion, identity resolution across channels, and intent/sentiment scoring on every interaction.'],
    [['demo', 'book', 'trial', 'contact', 'get started'],
      'Scroll to the Demo chapter and fill the short form — with the backend running, your request is saved to the database and appears in the dashboard below.'],
    [['dashboard', 'leads', 'database', 'stored'],
      'Demo requests are stored via Spring Data JPA in an H2 file database, so they survive restarts. The dashboard below shows totals and recent requests.'],
    [['hello', 'hi', 'hey', 'vanakkam'],
      'Hello! Ask me about capabilities, ROI, security, governance, pricing or booking a demo.'],
    [['thank', 'great', 'nice', 'super'],
      "You're welcome! The demo form below takes under a minute if you'd like a closer look."],
  ];
  for (const [keys, reply] of rules) {
    if (keys.some((k) => text.includes(k))) return reply;
  }
  return 'I can help with capabilities, live data, ROI, pricing, security, governance and booking a demo. Try one of the suggestions below.';
}

function ChatSection() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hi, I'm the Octavia assistant. Ask me anything about the platform — or tap a suggestion." },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [suggestions, setSuggestions] = useState(CHAT_SUGGESTIONS);
  const [source, setSource] = useState('');
  const logRef = useRef(null);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  async function send(raw) {
    const text = (raw ?? input).trim();
    if (!text || typing) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setTyping(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      if (!res.ok) throw new Error('api');
      const body = await res.json();
      setMessages((m) => [...m, { role: 'assistant', text: body.reply }]);
      if (Array.isArray(body.suggestions) && body.suggestions.length) setSuggestions(body.suggestions);
      setSource('Answered by the Java API');
    } catch {
      await new Promise((r) => setTimeout(r, 450));
      setMessages((m) => [...m, { role: 'assistant', text: localChatAnswer(text) }]);
      setSuggestions(CHAT_SUGGESTIONS);
      setSource('Backend offline — answered locally in your browser');
    } finally {
      setTyping(false);
    }
  }

  return (
    <section id="chat" className="section split">
      <div>
        <p className="eyebrow">08 · Ask Octavia</p>
        <h2>Try the assistant, right here.</h2>
        <p>
          This chat runs on the Java Spring Boot API (<code>POST /api/chat</code>) — a rule-based
          engine answering questions about capabilities, ROI, security, governance and demos.
          No API keys, no waiting. If the backend is offline, it answers locally instead.
        </p>
        {source && <p className="form-state" role="status">{source}</p>}
      </div>
      <div className="chat-card">
        <div className="chat-log" ref={logRef} aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={`chat-bubble ${m.role}`}>{m.text}</div>
          ))}
          {typing && (
            <div className="chat-bubble assistant typing" aria-label="Octavia is typing">
              <span /><span /><span />
            </div>
          )}
        </div>
        <div className="chat-suggestions">
          {suggestions.map((q) => (
            <button key={q} type="button" className="chat-chip" onClick={() => send(q)} disabled={typing}>{q}</button>
          ))}
        </div>
        <form
          className="chat-form"
          onSubmit={(e) => { e.preventDefault(); send(); }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about ROI, security, demos…"
            aria-label="Your question for Octavia"
            maxLength={500}
          />
          <button className="button small" type="submit" disabled={typing || !input.trim()}>Send</button>
        </form>
      </div>
    </section>
  );
}

function DashboardSection({ refreshKey }) {
  const [stats, setStats] = useState(null);
  const [state, setState] = useState('loading');

  const load = () => {
    setState('loading');
    fetch('/api/dashboard/stats')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((body) => { setStats(body); setState('live'); })
      .catch(() => setState('offline'));
  };

  useEffect(load, [refreshKey]);

  return (
    <section id="dashboard" className="section">
      <p className="eyebrow">09 · Dashboard</p>
      <h2>Demo requests, live from the database.</h2>
      <p>
        Leads submitted above are persisted with Spring Data JPA (H2 file database), so they
        survive backend restarts. This view reads <code>GET /api/dashboard/stats</code>.
      </p>
      {state === 'offline' && (
        <div className="dash-offline" role="status">
          <strong>Backend offline.</strong> The dashboard needs the Java API — on the GitHub Pages
          build there is no server behind it. Run the backend locally and refresh to see live leads.
          <button type="button" className="button small ghost" onClick={load}>Retry</button>
        </div>
      )}
      {state === 'loading' && <p className="form-state" role="status">Loading dashboard…</p>}
      {state === 'live' && stats && (
        <>
          <div className="dash-stats">
            <div className="dash-stat"><strong>{stats.totalLeads}</strong><span>Total demo requests</span></div>
            <div className="dash-stat"><strong>{stats.leadsToday}</strong><span>Received today</span></div>
            <div className="dash-stat"><strong>{stats.recentLeads.length}</strong><span>Shown below (latest)</span></div>
          </div>
          {stats.recentLeads.length === 0 ? (
            <p className="form-state">No demo requests yet — submit the form above and it will appear here.</p>
          ) : (
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr><th>Name</th><th>Company</th><th>Email</th><th>Team size</th><th>Received</th></tr>
                </thead>
                <tbody>
                  {stats.recentLeads.map((lead) => (
                    <tr key={lead.id}>
                      <td data-label="Name">{lead.name}</td>
                      <td data-label="Company">{lead.company}</td>
                      <td data-label="Email">{lead.email}</td>
                      <td data-label="Team size">{lead.teamSize || '—'}</td>
                      <td data-label="Received">{new Date(lead.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <button type="button" className="button small ghost dash-refresh" onClick={load}>Refresh</button>
        </>
      )}
    </section>
  );
}

export default function App() {
  const active = useActiveChapter();
  const [apiStatus, setApiStatus] = useState('checking');
  const [roi, setRoi] = useState({ customers: 50000, monthlyTickets: 12000, agentCostPerTicket: 180, automationRate: 45, conversionLift: 8, avgOrderValue: 2400 });
  const [roiResult, setRoiResult] = useState(null);
  const [roiSource, setRoiSource] = useState('');
  const [lead, setLead] = useState({ name: '', email: '', company: '', teamSize: '', message: '' });
  const [leadState, setLeadState] = useState('');
  const [dashRefresh, setDashRefresh] = useState(0);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(() => setApiStatus('live'))
      .catch(() => setApiStatus('offline'));
  }, []);

  const localRoi = useMemo(() => {
    const supportSavings = roi.monthlyTickets * (roi.automationRate / 100) * roi.agentCostPerTicket;
    const revenueLift = roi.customers * (roi.conversionLift / 100) * 0.02 * roi.avgOrderValue;
    const monthly = supportSavings + revenueLift;
    return { monthlySupportSavings: supportSavings, monthlyRevenueLift: revenueLift, monthlyBenefit: monthly, annualBenefit: monthly * 12 };
  }, [roi]);

  async function calculateRoi(e) {
    e.preventDefault();
    try {
      const res = await fetch('/api/roi/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roi),
      });
      if (!res.ok) throw new Error('api');
      setRoiResult(await res.json());
      setRoiSource('Calculated by the Java API');
    } catch {
      setRoiResult(localRoi);
      setRoiSource('Backend offline — calculated locally in your browser');
    }
  }

  async function submitLead(e) {
    e.preventDefault();
    setLeadState('Sending…');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || 'Please check the form and try again.');
      setLeadState(`Thanks ${lead.name.split(' ')[0]} — your demo request is in. Reference: ${body.id}`);
      setLead({ name: '', email: '', company: '', teamSize: '', message: '' });
      setDashRefresh((n) => n + 1);
    } catch (err) {
      setLeadState(err.message === 'Failed to fetch' ? 'Backend is offline, so nothing was sent. Start the Java API and try again.' : err.message);
    }
  }

  const shownRoi = roiResult || localRoi;

  return (
    <div className="page">
      <div className="grain" aria-hidden="true" />
      <header className="topbar">
        <a className="brand" href="#hero"><span className="brand-mark">◉</span> Octavia&nbsp;AI</a>
        <nav className="top-links">
          <a href="#capabilities">Capabilities</a>
          <a href="#security">Security</a>
          <a href="#roi">ROI</a>
          <a href="#chat">Ask Octavia</a>
          <a href="#dashboard">Dashboard</a>
          <span className={`api-pill ${apiStatus}`}>API {apiStatus}</span>
          <a className="button small" href="#demo">Book a demo</a>
        </nav>
      </header>

      <aside className="chapter-index" aria-label="Chapters">
        {chapters.map((c) => (
          <a key={c.id} href={`#${c.id}`} className={active === c.id ? 'active' : ''}>{c.label}</a>
        ))}
      </aside>

      <main>
        <section id="hero" className="hero section">
          <TentacleCanvas />
          <div className="hero-copy">
            <p className="eyebrow">AI customer engagement, orchestrated</p>
            <h1>Eight arms.<br />One customer story.</h1>
            <p className="lede">
              Octavia reaches into every channel your customers use, listens to live signals,
              and responds with timing and tone that feel unmistakably human.
            </p>
            <div className="hero-actions">
              <a className="button" href="#demo">See it on your data</a>
              <a className="button ghost" href="#live-data">Scroll the story ↓</a>
            </div>
            <dl className="hero-stats">
              <div><dt>38%</dt><dd>fewer repetitive tickets</dd></div>
              <div><dt>2.4×</dt><dd>faster first response</dd></div>
              <div><dt>24/7</dt><dd>coverage, every timezone</dd></div>
            </dl>
          </div>
        </section>

        <section id="live-data" className="section split">
          <div>
            <p className="eyebrow">02 · Live data</p>
            <h2>Decisions at the speed of the conversation.</h2>
            <p>Clicks, carts, tickets, calls and renewals stream into one timeline. Octavia reads the moment — a frustrated repeat visitor is never treated like a curious first-timer.</p>
            <ul className="ticks">
              <li>Sub-second event ingestion from your existing stack</li>
              <li>Identity resolution across devices and channels</li>
              <li>Intent and sentiment scored on every interaction</li>
            </ul>
          </div>
          <div className="signal-card" aria-label="Example live signal feed">
            {[
              ['09:41:02', 'Checkout hesitation detected', 'Offer: guided sizing help'],
              ['09:41:19', 'Third ticket this week', 'Route: senior agent + summary'],
              ['09:41:44', 'Renewal window opens', 'Send: value recap, not a discount'],
              ['09:42:07', 'Dormant account returns', 'Welcome back, with context intact'],
            ].map(([time, event, action]) => (
              <div className="signal-row" key={time}>
                <span>{time}</span><strong>{event}</strong><em>{action}</em>
              </div>
            ))}
          </div>
        </section>

        <section id="capabilities" className="section">
          <p className="eyebrow">03 · Capabilities</p>
          <h2>Everything customer-facing, working as one organism.</h2>
          <div className="card-grid">
            {capabilities.map(([title, body], i) => (
              <article className="card" key={title}>
                <span className="card-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="governance" className="section split reverse">
          <div className="panel">
            <h3>Guardrails you can read</h3>
            {['Brand voice rules', 'Discount & refund limits', 'Escalation thresholds', 'Banned topics & claims', 'Approval queues'].map((item) => (
              <div className="panel-row" key={item}><span>{item}</span><span className="badge">Enforced</span></div>
            ))}
          </div>
          <div>
            <p className="eyebrow">04 · Governance</p>
            <h2>Autonomy with a paper trail.</h2>
            <p>Set the boundaries once. Octavia acts inside them, explains every decision, and asks a human before anything irreversible. Every automated action is logged, reviewable and reversible.</p>
          </div>
        </section>

        <section id="security" className="section split">
          <div>
            <p className="eyebrow">05 · Security</p>
            <h2>Trust is a feature, not a footnote.</h2>
            <p>Customer data stays encrypted in transit and at rest, access is role-based, and your data never trains models for anyone else.</p>
            <ul className="ticks">
              <li>SSO, SCIM and granular role permissions</li>
              <li>Regional data residency options</li>
              <li>Full audit logs and retention controls</li>
              <li>Independent penetration testing, twice a year</li>
            </ul>
          </div>
          <div className="shield" aria-hidden="true">
            <div className="shield-ring" />
            <div className="shield-core">🔒</div>
            <p>Encrypted · Audited · Yours</p>
          </div>
        </section>

        <section id="roi" className="section">
          <p className="eyebrow">06 · ROI calculator</p>
          <h2>What could calmer, faster engagement return?</h2>
          <form className="roi-grid" onSubmit={calculateRoi}>
            {[
              ['customers', 'Customers reached / month', 1000, 500000, 1000],
              ['monthlyTickets', 'Support tickets / month', 100, 100000, 100],
              ['agentCostPerTicket', 'Cost per ticket (₹)', 20, 1000, 10],
              ['automationRate', 'Tickets Octavia resolves (%)', 0, 90, 1],
              ['conversionLift', 'Conversion lift (%)', 0, 40, 1],
              ['avgOrderValue', 'Average order value (₹)', 100, 50000, 100],
            ].map(([key, label, min, max, step]) => (
              <label className="field" key={key}>
                <span>{label}: <strong>{Number(roi[key]).toLocaleString('en-IN')}</strong></span>
                <input type="range" min={min} max={max} step={step} value={roi[key]}
                  onChange={(e) => setRoi({ ...roi, [key]: Number(e.target.value) })} />
              </label>
            ))}
            <div className="roi-result">
              <span>Estimated monthly benefit</span>
              <strong>{money(shownRoi.monthlyBenefit)}</strong>
              <span>Annual: {money(shownRoi.annualBenefit)} · Support savings {money(shownRoi.monthlySupportSavings)}/mo · Revenue lift {money(shownRoi.monthlyRevenueLift)}/mo</span>
              <button className="button" type="submit">Recalculate with Java API</button>
              {roiSource && <small>{roiSource}</small>}
            </div>
          </form>
        </section>

        <section id="demo" className="section split">
          <div>
            <p className="eyebrow">07 · Demo</p>
            <h2>Bring one messy customer journey.</h2>
            <p>We will map it live, show where Octavia would act, and leave you with a plan — whether or not we ever work together.</p>
          </div>
          <form className="lead-form" onSubmit={submitLead}>
            <label>Name<input required value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} placeholder="Your name" /></label>
            <label>Work email<input required type="email" value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} placeholder="you@company.com" /></label>
            <label>Company<input required value={lead.company} onChange={(e) => setLead({ ...lead, company: e.target.value })} placeholder="Company" /></label>
            <label>Team size
              <select value={lead.teamSize} onChange={(e) => setLead({ ...lead, teamSize: e.target.value })}>
                <option value="">Select…</option><option>1–10</option><option>11–50</option><option>51–200</option><option>200+</option>
              </select>
            </label>
            <label>What should we look at?<textarea rows="4" value={lead.message} onChange={(e) => setLead({ ...lead, message: e.target.value })} placeholder="Our support queue doubles every sale season…" /></label>
            <button className="button" type="submit">Request my demo</button>
            {leadState && <p className="form-state" role="status">{leadState}</p>}
          </form>
        </section>

        <ChatSection />
        <DashboardSection refreshKey={dashRefresh} />
      </main>

      <footer>
        <span>◉ Octavia AI</span>
        <span>Original demo experience · React frontend · Java Spring Boot API</span>
        <a href="#hero">Back to top ↑</a>
      </footer>
    </div>
  );
}
