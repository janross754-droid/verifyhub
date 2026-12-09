"use client";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton() {
  return <button className="login" type="button" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }}>Sign out</button>;
}
