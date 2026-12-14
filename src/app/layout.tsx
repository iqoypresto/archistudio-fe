import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { FieldsEntryLayer } from "@/shared/components/auth/fields-entry/FieldsEntryLayer";
import "@/shared/components/auth/fields-entry/fields-entry.css";
import "@/shared/components/auth/session-check.css";
import { AppProviders } from "@/shared/providers/AppProviders";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "ArchiStudio Internal Office",
  description:
    "Sistem pelaporan harian lapangan dan pemantauan proyek konstruksi ArchiStudio.",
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
