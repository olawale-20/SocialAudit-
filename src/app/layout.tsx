import type { Metadata } from "next";
import Link from "next/link";
import { ScanSearch } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SocialAudit — Know what's broken. Fix what matters.",
  description:
    "Paste any public Instagram profile or Facebook Page link and get a prioritized audit report with scores, critical issues, quick wins and a 30-day plan.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-navy-100">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
            <Link href="/" className="flex items-center gap-2 font-semibold text-navy-800">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy-800 text-white">
                <ScanSearch className="h-4 w-4" />
              </span>
              SocialAudit
            </Link>
            <span className="hidden text-sm text-navy-600 sm:block">No login required</span>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-navy-100 py-6 text-center text-sm text-navy-600">
          © {new Date().getFullYear()} SocialAudit
        </footer>
      </body>
    </html>
  );
}
