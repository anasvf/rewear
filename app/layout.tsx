import type { Metadata } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
const serif = Fraunces({ subsets: ["latin"], variable: "--font-serif" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans" });
export const metadata: Metadata = { title: "REWEAR · Pre-loved women's fashion", description: "Pre-loved fashion. Verified quality. Protected shopping." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className={`${serif.variable} ${sans.variable}`}><body><AuthProvider><Providers><Header />{children}
    <Footer /></Providers></AuthProvider></body></html>);
}
