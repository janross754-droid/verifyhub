const regions = [
  { flag: "🇺🇸", name: "United States", code: "US" },
  { flag: "🇬🇧", name: "United Kingdom", code: "UK" },
  { flag: "🇬🇭", name: "Ghana", code: "GH" },
  { flag: "🇨🇦", name: "Canada", code: "CA" },
  { flag: "🇩🇪", name: "Germany", code: "DE" },
  { flag: "🇫🇷", name: "France", code: "FR" }
];

export default function Home() {
  return (
    <main>
      <nav className="nav wrap">
        <a className="brand" href="#"><span className="brand-mark">V</span> Verify<span>Hub</span></a>
        <div className="nav-links"><a href="#how">How it works</a><a href="#coverage">Coverage</a><a href="#safety">Safety</a></div>
        <div className="nav-actions"><a className="login" href="/login">Log in</a><a className="button button-small" href="/register">Get started <span>↗</span></a></div>
      </nav>

      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> SIMPLE, CLEAR SMS ACCESS</div>
          <h1>Verification,<br /><em>without the</em> hassle.</h1>
          <p className="hero-text">Find supported phone-number options, place an order, and view incoming verification messages from one straightforward dashboard.</p>
          <div className="hero-actions"><a className="button" href="/register">Create your account <span>↗</span></a><a className="text-link" href="#how">See how it works <span>↓</span></a></div>
          <div className="trust-line"><span>✓</span> Transparent pricing <span>✓</span> Clear order history <span>✓</span> Privacy-minded</div>
        </div>
        <div className="preview">
          <div className="preview-top"><div><span className="mini-label">YOUR WORKSPACE</span><h3>Number dashboard</h3></div><span className="status"><i /> Demo preview</span></div>
          <div className="balance"><div><span className="mini-label">AVAILABLE BALANCE</span><strong>$0.00</strong></div><span className="wallet-icon">↗</span></div>
          <div className="preview-row"><div><span className="flag">🇬🇧</span><div><b>United Kingdom</b><small>Example coverage</small></div></div><span className="availability">Check availability</span></div>
          <div className="preview-row"><div><span className="flag">🇺🇸</span><div><b>United States</b><small>Example coverage</small></div></div><span className="availability">Check availability</span></div>
          <div className="preview-row"><div><span className="flag">🇬🇭</span><div><b>Ghana</b><small>Example coverage</small></div></div><span className="availability">Check availability</span></div>
          <div className="preview-foot"><span>Illustrative interface</span><span>Availability depends on live suppliers</span></div>
        </div>
        <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
      </section>

      <section className="stats wrap"><div><strong>One dashboard</strong><span>Orders and messages together</span></div><div><strong>Clear pricing</strong><span>See the cost before ordering</span></div><div><strong>Global ambition</strong><span>Coverage expands with suppliers</span></div></section>

      <section className="section wrap" id="coverage">
        <div className="section-heading"><div><div className="eyebrow">COUNTRY COVERAGE</div><h2>Start with the places<br />that matter.</h2></div><p>Country availability will be shown only when a connected supplier confirms numbers are available. These are planned launch markets, not a live stock claim.</p></div>
        <div className="country-grid">{regions.map((region) => <div className="country" key={region.code}><span>{region.flag}</span><div><b>{region.name}</b><small>{region.code} · Planned market</small></div><span className="arrow">↗</span></div>)}</div>
      </section>

      <section className="how" id="how"><div className="wrap"><div className="eyebrow">HOW IT WORKS</div><h2>A simple flow.<br /><em>No surprises.</em></h2><div className="steps"><article><span>01</span><h3>Create an account</h3><p>Register and manage your activity in a personal dashboard.</p></article><article><span>02</span><h3>Choose an option</h3><p>Browse only supported services and supplier-confirmed availability.</p></article><article><span>03</span><h3>View your message</h3><p>Track the order and view an incoming SMS when one is received.</p></article></div></div></section>

      <section className="safety wrap" id="safety"><div className="safety-icon">✳</div><div><div className="eyebrow">BUILT WITH RESPONSIBILITY</div><h2>Useful access.<br />Responsible use.</h2><p>VerifyHub is being designed for lawful, consent-based verification workflows. We will apply supplier rules, service restrictions, abuse monitoring, and clear data-handling practices. The service is not intended to bypass security checks or access accounts without permission.</p></div></section>

      <footer className="footer wrap"><a className="brand" href="#"><span className="brand-mark">V</span> Verify<span>Hub</span></a><span>Temporary Numbers. Simple Verification.</span><span>© {new Date().getFullYear()} VerifyHub</span></footer>
    </main>
  );
}