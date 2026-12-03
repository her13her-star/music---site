import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PlayerRoot from "@/components/player/PlayerRoot";
import { SITE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_NAME} — каталог музыки`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Марк Эльбрин" }],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "ru_RU",
    title: `${SITE_NAME} — каталог музыки`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — каталог музыки`,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b12" },
    { media: "(prefers-color-scheme: light)", color: "#f6f6fb" },
  ],
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

// Выставляем тему до первой отрисовки, чтобы не было вспышки
const themeScript = `try{var t=localStorage.getItem("elbrin:theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-theme="dark" data-player="off" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Перейти к содержимому
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="mx-auto max-w-7xl px-4 pt-8 outline-none sm:px-6 sm:pt-12">
          {children}
        </main>
        <Footer />
        <PlayerRoot />
      </body>
    </html>
  );
}
