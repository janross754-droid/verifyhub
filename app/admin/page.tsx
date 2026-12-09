import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if ((session.user as typeof session.user & { role?: string }).role !== "admin") redirect("/dashboard");
  return <main className="dashboard-shell"><nav className="nav wrap"><Link className="brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link><span className="status">Admin access</span></nav><section className="dashboard-content wrap"><div className="eyebrow">ADMINISTRATION</div><h1>Control centre</h1><p className="hero-text">Admin access is protected. Supplier connections, customer support, pricing, transactions and abuse review will be added in controlled stages.</p><div className="dashboard-grid"><article className="dashboard-panel"><h2>Supplier routes</h2><p>Disabled until approved supplier credentials and permitted use are verified.</p></article><article className="dashboard-panel"><h2>Payments</h2><p>No customer payments are currently enabled.</p></article><article className="dashboard-panel"><h2>Risk review</h2><p>Abuse-event storage is prepared; review tools are not yet active.</p></article></div></section></main>;
}
