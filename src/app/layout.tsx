import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Learnova — Understand More. Learn Better.",
  description: "Your personal AI-powered learning platform."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
