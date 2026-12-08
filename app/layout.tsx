import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VerifyHub — Temporary Numbers. Simple Verification.",
  description: "Explore supported temporary phone numbers and receive verification messages in one simple dashboard."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}