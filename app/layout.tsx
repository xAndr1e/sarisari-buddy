import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "SariSariBuddy | Your Sari-Sari Store, Made Easier",
  description:
    "SariSariBuddy helps Filipino sari-sari store owners track sales, manage inventory, and keep their store organized — all in one simple place.",
  icons: {
    icon: "/SariSariBuddyLogo.png",
  },
  openGraph: {
    title: "SariSariBuddy | Your Sari-Sari Store, Made Easier",
    description:
      "Track sales, manage inventory, and keep your store organized with SariSariBuddy.",
    type: "website",
    locale: "en_PH",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${figtree.variable} ${bricolage.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}