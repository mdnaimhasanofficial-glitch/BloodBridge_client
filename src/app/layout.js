import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import { SITE_URL } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "BloodBridge — Connecting Lives Through Every Drop",
    template: "%s | BloodBridge",
  },
  description:
    "BloodBridge connects blood donors with people in urgent need. Find donors, respond to blood requests, and help save lives.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    siteName: "BloodBridge",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body>
        {/* Material Symbols Outlined — the icon set used by the design export.
            React 19 hoists this <link> into <head> automatically. */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0"
          rel="stylesheet"
        />
        <AuthProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
