import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VerifyHub — Authorised Verification Workflows",
  description: "A secure workspace for managing verification flows in apps and services you own or are authorised to operate."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}