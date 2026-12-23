import type { Metadata } from "next";
import "./globals.css";
import { getSite } from "@/lib/site";

const site = getSite();

export const metadata: Metadata = {
  title: `${site.brand} · ${site.heroTitle}`,
  description: site.heroBlurb,
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <div className="topbar-inner">
            <a href="/" className="brand">
              {site.brand}
              {site.dot ? <span className="dot">{site.dot}</span> : null}
            </a>
            <span className="topbar-sub">{site.subtitle}</span>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer>
          <div className="wrap">{site.sourceLabel}</div>
        </footer>
      </body>
    </html>
  );
}
