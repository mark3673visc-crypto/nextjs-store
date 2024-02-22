import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Mini Store", template: "%s · Mini Store" },
  description: "A small full-stack store built with the Next.js App Router (2023 patterns).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-400">
          Demo store — checkout is mocked, no real payments.
        </footer>
      </body>
    </html>
  );
}
