import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gitveil — Privacy & Secret Scan Viewer",
  description: "Local-first security and privacy report viewer for Git repositories.",
  icons: {
    icon: "/logo-mark.svg"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased selection:bg-cyan-500/20 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
