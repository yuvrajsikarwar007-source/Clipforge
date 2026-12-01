import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: "ClipForge Studio — AI Vertical Video & Shorts Engine",
  description: "Autonomous 9:16 video repurposing, neural speaker framing, kinetic typography, and scheduled YouTube publishing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[var(--color-dominant)] text-[var(--color-emphasis)] antialiased selection:bg-indigo-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
