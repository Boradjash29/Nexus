import { useNavigate } from 'react-router-dom';

const FEATURES = [
  { icon: '⚡', title: 'Real-time Chat', desc: 'Messages delivered instantly with Socket.IO powered real-time communication.' },
  { icon: '🏠', title: 'Custom Servers', desc: 'Create your own servers with multiple channels, invite codes, and member roles.' },
  { icon: '💬', title: 'Direct Messages', desc: 'Private 1:1 conversations with anyone in your network.' },
  { icon: '😄', title: 'Emoji Reactions', desc: 'React to any message with emojis to express yourself quickly.' },
  { icon: '🔒', title: 'Secure & Private', desc: 'JWT authentication and bcrypt-hashed passwords keep your data safe.' },
  { icon: '👑', title: 'Role Management', desc: 'Owners, Admins, and Members with fine-grained permission control.' },
];

export default function LandingPage() {
  const nav = useNavigate();
  return (
    <div className="landing-page">

      {/* ── NAV BAR ── */}
      <nav className="landing-nav">
        <div className="landing-nav-logo">💬 Nexus</div>
        <div className="landing-nav-actions">
          <button className="landing-nav-link" onClick={() => nav('/login')}>Login</button>
          <button className="landing-btn-outline" onClick={() => nav('/register')}>Register</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="hero-section">
        <div className="hero-glow hero-glow-1" />
        <div className="hero-glow hero-glow-2" />
        <div className="hero-content">
          <div className="hero-badge">✨ Modern Chat Platform</div>
          <h1 className="hero-title">
            Chat, Collaborate,<br />
            <span className="hero-gradient">Connect — Freely</span>
          </h1>
          <p className="hero-subtitle">
            Nexus brings your team together in real-time. Create private servers, build channels, share messages, and collaborate — all in one beautifully designed platform.
          </p>
          <div className="hero-actions">
            <button className="btn-hero-primary" onClick={() => nav('/register')}>
              Get Started Free →
            </button>
            <button className="btn-hero-ghost" onClick={() => nav('/login')}>
              Already have an account
            </button>
          </div>
        </div>

        {/* Mock UI Preview */}
        <div className="hero-preview">
          <div className="preview-window">
            <div className="preview-topbar">
              <div className="preview-dot" style={{ background: '#ff5f57' }} />
              <div className="preview-dot" style={{ background: '#febc2e' }} />
              <div className="preview-dot" style={{ background: '#28c840' }} />
              <span style={{ marginLeft: 12, fontSize: 11, color: '#666', fontWeight: 600 }}>nexus.app</span>
            </div>
            <div className="preview-body">
              <div className="preview-sidebar">
                <div className="preview-srv active" />
                <div className="preview-srv" />
                <div className="preview-srv" />
              </div>
              <div className="preview-channels">
                <div style={{ padding: '10px 8px', fontSize: 11, fontWeight: 700, color: '#aaa' }}># Channels</div>
                {['general','announcements','random'].map(c => (
                  <div key={c} className={`preview-channel ${c === 'general' ? 'active' : ''}`}># {c}</div>
                ))}
              </div>
              <div className="preview-chat">
                {[
                  { u: 'JA', c: '#7c6aff', msg: 'Hey team! 👋 Welcome to Nexus', t: '9:00 AM' },
                  { u: 'TK', c: '#3ba55c', msg: 'This looks amazing! Love the new design 🔥', t: '9:01 AM' },
                  { u: 'MR', c: '#faa61a', msg: '100% agree — clean and modern!', t: '9:02 AM' },
                ].map((m, i) => (
                  <div key={i} className="preview-msg">
                    <div className="preview-avatar" style={{ background: m.c }}>{m.u}</div>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: '#ddd', marginBottom: 2 }}>{m.u} <span style={{ color: '#666', fontWeight: 400 }}>{m.t}</span></div>
                      <div style={{ fontSize: 11, color: '#ccc' }}>{m.msg}</div>
                    </div>
                  </div>
                ))}
                <div className="preview-input">Type a message...</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="features-section">
        <div className="section-label">Features</div>
        <h2 className="section-title">Everything you need to<br /><span className="hero-gradient">communicate better</span></h2>
        <div className="features-grid">
          {FEATURES.map(f => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="cta-card">
          <div className="hero-glow cta-glow" />
          <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: -1, marginBottom: 16 }}>Ready to get started?</h2>
          <p style={{ color: 'var(--lp-text-2)', fontSize: 16, marginBottom: 32 }}>Create your free account and start chatting in seconds.</p>
          <button className="btn-hero-primary" onClick={() => nav('/register')}>Create Free Account →</button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="landing-footer">
        <span>💬 Nexus</span>
        <span>Built with React + Node.js + MongoDB</span>
      </footer>
    </div>
  );
}
