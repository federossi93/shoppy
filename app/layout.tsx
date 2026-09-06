import type { Metadata } from "next";
import { Fraunces, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const hanken = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
});

export const metadata: Metadata = {
  title: "Shoppy — Curated Objects",
  description: "Oggetti scelti per spazi contemporanei.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="it"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${hanken.variable}`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
