import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCheck,
  Clock3,
  History,
  LockKeyhole,
  Menu,
  MessageCircle,
  Search,
  Smartphone,
  UserRound,
  UsersRound,
  X,
  Zap,
} from "lucide-react";
import "./Landing.css";

const features = [
  {
    icon: Zap,
    title: "Messages, in the moment",
    description: "Send a message and see the conversation update in real time.",
  },
  {
    icon: LockKeyhole,
    title: "Secure sign-in",
    description: "Create an account and return to your chats with a protected session.",
  },
  {
    icon: History,
    title: "A conversation that stays",
    description: "Your messages are saved so you can pick up where you left off.",
  },
  {
    icon: Search,
    title: "Find your people",
    description: "Search the community by name or email to start a one-to-one chat.",
  },
  {
    icon: UserRound,
    title: "Make it yours",
    description: "Add a profile photo and make your account easy to recognize.",
  },
  {
    icon: Smartphone,
    title: "At home on any screen",
    description: "A responsive chat experience for desktop, tablet, and mobile.",
  },
];

const steps = [
  ["01", "Create your account", "Sign up with your name, email, and a password."],
  ["02", "Discover and connect", "Find another member with a quick search."],
  ["03", "Start the conversation", "Send a message and continue whenever you like."],
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <main className="landing-page" id="home">
      <header className="landing-nav">
        <Link className="landing-brand" to="/" onClick={closeMenu}>
          <span className="landing-brand-mark">
            <MessageCircle size={20} strokeWidth={2.4} />
          </span>
          <span>ChatApp</span>
        </Link>

        <button
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          className="landing-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav className={`landing-nav-links ${menuOpen ? "is-open" : ""}`}>
          <Link to="/" onClick={closeMenu}>Home</Link>
          <a href="#features" onClick={closeMenu}>Features</a>
          <div className="landing-nav-actions">
            <Link className="landing-login-link" to="/login" onClick={closeMenu}>
              Log in
            </Link>
            <Link className="landing-button landing-button-small" to="/register" onClick={closeMenu}>
              Sign up <ArrowRight size={15} />
            </Link>
          </div>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <span className="landing-eyebrow">
            <span className="landing-live-dot" /> A little closer, wherever you are
          </span>
          <h1>Connect instantly.<br /><span>Stay closer.</span></h1>
          <p className="landing-hero-description">
            Experience seamless real-time conversations with a modern messaging
            platform designed for simplicity, speed, and meaningful connections.
          </p>
          <div className="landing-hero-actions">
            <Link className="landing-button" to="/register">
              Get started <ArrowRight size={17} />
            </Link>
            <Link className="landing-secondary-button" to="/login">
              Log in <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="landing-hero-note">
            <CheckCheck size={16} />
            <span>Simple to start. Easy to come back to.</span>
          </div>
        </div>

        <div className="landing-preview-wrap" aria-label="Example chat preview">
          <div className="landing-preview-orbit landing-orbit-one" />
          <div className="landing-preview-orbit landing-orbit-two" />
          <div className="landing-preview-card">
            <div className="preview-topbar">
              <span className="preview-window-dots"><i /><i /><i /></span>
              <span className="preview-window-title">Chat preview</span>
              <span className="preview-window-status"><span /> Example</span>
            </div>
            <div className="preview-contact">
              <div className="preview-avatar">J</div>
              <div className="preview-contact-info">
                <strong>Jordan Lee</strong>
                <span>One-to-one conversation</span>
              </div>
              <span className="preview-contact-menu">···</span>
            </div>
            <div className="preview-messages">
              <div className="preview-day-label"><span>Today</span></div>
              <div className="preview-message preview-message-theirs">
                <span>Made it home. That was a lovely afternoon.</span>
                <small>10:42</small>
              </div>
              <div className="preview-message preview-message-yours">
                <span>Glad you got back safely! Let&apos;s do it again soon.</span>
                <small>10:43 <CheckCheck size={13} /></small>
              </div>
              <div className="preview-message preview-message-theirs">
                <span>Already looking forward to it ✨</span>
                <small>10:44</small>
              </div>
              <div className="preview-history-note">
                <History size={12} />
                <span>Conversation history, kept in one place</span>
              </div>
            </div>
            <div className="preview-compose">
              <span>Write a message...</span>
              <span className="preview-send"><ArrowRight size={15} /></span>
            </div>
          </div>
          <div className="preview-delivery-chip">
            <span><Zap size={15} /></span>
            <div><strong>Instant messaging</strong><small>Real-time conversations</small></div>
          </div>
          <div className="preview-history-chip">
            <span><Clock3 size={15} /></span>
            Conversations that stay
          </div>
        </div>
      </section>

      <section className="landing-trust-line" aria-label="Product highlights">
        <span>MADE FOR THE MOMENTS BETWEEN</span>
        <i />
        <span>ONE-TO-ONE CONVERSATIONS</span>
        <i />
        <span>BUILT TO FEEL SIMPLE</span>
      </section>

      <section className="landing-section landing-features" id="features">
        <div className="landing-section-heading">
          <span className="landing-section-kicker">A better way to keep in touch</span>
          <h2>Everything you need.<br /><span>Nothing in the way.</span></h2>
          <p>Thoughtful essentials for conversations that matter.</p>
        </div>
        <div className="landing-feature-grid">
          {features.map(({ icon: Icon, title, description }) => (
            <article className="landing-feature-card" key={title}>
              <span className="landing-feature-icon"><Icon size={20} /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section landing-how">
        <div className="landing-how-heading">
          <span className="landing-section-kicker">Your next conversation is close</span>
          <h2>Three steps.<br /><span>Then you&apos;re talking.</span></h2>
          <p>No complicated setup. Just find someone and say hello.</p>
          <Link className="landing-text-link" to="/register">
            Create your account <ArrowRight size={16} />
          </Link>
        </div>
        <div className="landing-steps">
          {steps.map(([number, title, description]) => (
            <article className="landing-step" key={number}>
              <span className="landing-step-number">{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              {number !== "03" && <span className="landing-step-arrow">→</span>}
            </article>
          ))}
        </div>
      </section>

      <section className="landing-final-cta">
        <div className="landing-cta-mark"><UsersRound size={21} /></div>
        <span className="landing-section-kicker">A good conversation starts somewhere</span>
        <h2>Make room for more<br /><span>meaningful moments.</span></h2>
        <p>Start with a free account and find someone to talk to.</p>
        <Link className="landing-button" to="/register">
          Get started <ArrowRight size={17} />
        </Link>
      </section>

      <footer className="landing-footer">
        <Link className="landing-brand" to="/">
          <span className="landing-brand-mark"><MessageCircle size={18} strokeWidth={2.4} /></span>
          <span>ChatApp</span>
        </Link>
        <p>Good conversations, made simple.</p>
        <nav aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <a href="#features">Features</a>
          <Link to="/login">Log in</Link>
          <Link to="/register">Sign up</Link>
        </nav>
      </footer>
    </main>
  );
}
