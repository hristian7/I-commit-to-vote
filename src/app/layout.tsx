import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Async AI Product Architect",
  description: "Replace stakeholder meetings with AI-driven async interviews. Gather requirements from everyone in parallel, then get a dev-ready PRD.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
