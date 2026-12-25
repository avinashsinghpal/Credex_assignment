import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "TokenTrim — Cut Your LLM API Bill Without Guessing",
    template: "%s | TokenTrim by Meterline",
  },
  description:
    "Describe your LLM workload in plain English or enter it manually. Get a deterministic breakdown of model downgrades, routing, caching, batch, and committed capacity savings.",
  openGraph: {
    title: "TokenTrim — Cut Your LLM API Bill Without Guessing",
    description:
      "Deterministic LLM cost audit across 6 providers. Zero login, source-cited pricing, and shareable savings reports.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenTrim — Cut Your LLM API Bill Without Guessing",
    description:
      "Deterministic LLM cost audit across 6 providers. Zero login, source-cited pricing, and shareable savings reports.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black focus:shadow-lg"
        >
          Skip to main content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
