import type { Metadata } from "next";
import localFont from "next/font/local";
import { FieldsEntryLayer } from "@/shared/components/auth/fields-entry/FieldsEntryLayer";
import "@/shared/components/auth/fields-entry/fields-entry.css";
import "@/shared/components/auth/session-check.css";
import { AppProviders } from "@/shared/providers/AppProviders";
import "./globals.css";

const inter = localFont({
  src: "./fonts/Inter.ttf",
  display: "swap",
  variable: "--font-inter",
  weight: "400 700",
});

const plusJakartaSans = localFont({
  src: "./fonts/PlusJakartaSans.ttf",
  display: "swap",
  variable: "--font-plus-jakarta",
  weight: "400 800",
});

const jetbrainsMono = localFont({
  src: "./fonts/JetBrainsMono.ttf",
  display: "swap",
  variable: "--font-jetbrains-mono",
  weight: "400 600",
});

export const metadata: Metadata = {
  title: {
    default: "ArchiStudio",
    template: "%s | ArchiStudio",
  },
  description:
    "Sistem pelaporan harian lapangan dan pemantauan proyek konstruksi ArchiStudio.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-canvas text-text-primary">
        <AppProviders><FieldsEntryLayer>{children}</FieldsEntryLayer></AppProviders>
      </body>
    </html>
  );
}
