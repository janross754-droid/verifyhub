import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  return (
    <main className="dashboard-shell">
      <nav className="nav wrap"><Link className="brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link><form action="/api/auth/sign-out" method="post"><button className="login" type="submit">Sign out</button></form></nav>
      <section className="dashboard-content wrap">
        <div className="eyebrow">YOUR WORKSPACE</div>
        <h1>Welcome, {session.user.name}.</h1>
        <p className="hero-text">Your VerifyHub account is ready. Supplier-confirmed number availability and ordering will appear here once approved integrations are active.</p>
        <div className="dashboard-grid">
          <article className="dashboard-panel"><span className="mini-label">ACCOUNT</span><h2>Profile</h2><p>{session.user.email}</p><small>Signed in securely</small></article>
          <article className="dashboard-panel"><span className="mini-label">VERIFICATION ORDERS</span><h2>Not available yet</h2><p>Live ordering is disabled while supplier approval and service checks are completed.</p></article>
          <article className="dashboard-panel"><span className="mini-label">WALLET</span><h2>$0.00</h2><p>Payments and deposits are not enabled.</p></article>
        </div>
        <p className="dashboard-note">Please use the service only for lawful, authorised verification. <Link href="/terms">Read our terms.</Link></p>
      </section>
    </main>
  );
}
