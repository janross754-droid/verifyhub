import Link from "next/link";

const markets = [
  { flag: "🇬🇭", name: "Ghana", code: "GH" },
  { flag: "🇳🇬", name: "Nigeria", code: "NG" }
];

export default function Home() {
  return (
    <main className="site-home">
      <nav className="nav wrap home-nav">
        <Link className="brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link>
        <div className="nav-links"><a href="#how">How it works</a><a href="#countries">Countries</a><a href="#trust">Trust & safety</a></div>
        <div className="nav-actions"><Link className="login" href="/login">Sign in</Link><Link className="button button-small" href="/register">Create account <span>↗</span></Link></div>
      </nav>

      <section className="home-hero wrap">
        <div className="home-copy">
          <div className="eyebrow"><span className="pulse" /> VERIFICATION FOR YOUR OWN SERVICES</div>
          <h1>Get verified.<br /><em>Keep it simple.</em></h1>
          <p className="hero-text">A secure workspace for managing verification flows in apps and services you own or are authorised to operate.</p>
          <div className="hero-actions"><Link className="button" href="/register">Get started <span>↗</span></Link><a className="text-link" href="#how">Explore how it works <span>↓</span></a></div>
          <div className="home-proof"><span><b>✓</b> Clear order status</span><span><b>✓</b> Upfront pricing</span><span><b>✓</b> Private workspace</span></div>
        </div>
        <div className="home-visual">
          <div className="visual-glow" />
          <div className="phone-card">
            <div className="phone-head"><div><span className="mini-label">VERIFYHUB WORKSPACE</span><h3>Your activity</h3></div><span className="avatar-dot">V</span></div>
            <div className="phone-balance"><span>WALLET BALANCE</span><strong>$0.00</strong><small>Payments are not enabled yet</small></div>
            <div className="phone-list-head"><b>Recent activity</b><span>Preview</span></div>
            <div className="activity-empty"><span className="empty-icon">✳</span><b>Your orders will appear here</b><small>Track status and received messages in one place.</small></div>
            <div className="phone-bottom"><span><i /> Account ready</span><span>Secure workspace</span></div>
          </div>
          <div className="float-chip chip-top"><span>✦</span> Clear workflow tracking</div>
          <div className="float-chip chip-bottom"><span>✓</span> Clear, honest status</div>
        </div>
      </section>

      <section className="notice-band wrap"><span className="notice-mark">i</span><p><b>Service preview:</b> VerifyHub is in pre-launch setup. First-party verification features will be enabled only after security, privacy and operational checks are complete.</p></section>

      <section className="home-section wrap" id="countries">
        <div className="section-top"><div><div className="eyebrow">MARKET COVERAGE</div><h2>Designed to grow<br />across borders.</h2></div><p>Ghana and Nigeria are enabled in the VerifyHub workspace. First-party verification tools will be enabled only after security and operational checks are complete.</p></div>
        <div className="market-grid">{markets.map((m) => <div className="market-card" key={m.code}><span className="market-flag">{m.flag}</span><span><b>{m.name}</b><small>{m.code} · Market enabled</small></span><span className="market-arrow">↗</span></div>)}</div>
      </section>

      <section className="process-section" id="how"><div className="wrap"><div className="eyebrow">HOW VERIFYHUB WORKS</div><h2>Three steps.<br /><em>One secure workflow.</em></h2><div className="process-grid"><article><span className="step-no">01</span><div className="step-icon">＋</div><h3>Create your account</h3><p>Sign up to access your personal workspace and keep your activity together.</p></article><article><span className="step-no">02</span><div className="step-icon">⌕</div><h3>Set up your workflow</h3><p>When service launches, set up approved workflows for services you own or are authorised to operate.</p></article><article><span className="step-no">03</span><div className="step-icon">✉</div><h3>Monitor delivery</h3><p>Review delivery status and operational activity in your workspace.</p></article></div></div></section>

      <section className="trust-section wrap" id="trust"><div className="trust-symbol">✳</div><div><div className="eyebrow">SAFETY COMES FIRST</div><h2>Built for responsible<br />verification.</h2><p>VerifyHub is intended for lawful, consent-based verification only. Supplier permissions, service restrictions, abuse monitoring and careful data handling must be in place before live ordering begins.</p><Link href="/terms" className="text-link">Read our terms <span>↗</span></Link></div></section>

      <footer className="footer wrap"><Link className="brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link><span>Authorised Verification. Clear Workflows.</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><span>© {new Date().getFullYear()} VerifyHub</span></footer>
    </main>
  );
}