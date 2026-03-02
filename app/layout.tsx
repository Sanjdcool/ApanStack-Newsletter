import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ErrorBoundary } from "@/components/error-boundary";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-provider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: "Apnastack - Create, Manage & Monetize Your Newsletter",
    template: "%s | Apnastack"
  },
  description: "Build and grow your newsletter with Apnastack. Powerful tools for content creation, subscriber management, and monetization.",
  keywords: ["newsletter", "email marketing", "content creation", "subscriber management", "monetization", "substack alternative", "apnastack"],
  authors: [{ name: "Apnastack" }],
  creator: "Apnastack",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Apnastack - Create, Manage & Monetize Your Newsletter",
    description: "Build and grow your newsletter with Apnastack. Powerful tools for content creation, subscriber management, and monetization.",
    siteName: "Apnastack",
  },
  twitter: {
    card: "summary_large_image",
    title: "Apnastack - Create, Manage & Monetize Your Newsletter",
    description: "Build and grow your newsletter with Apnastack. Powerful tools for content creation, subscriber management, and monetization.",
    creator: "@apnastack",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-background`} suppressHydrationWarning>
        <AuthProvider>
          <ThemeProvider>
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

