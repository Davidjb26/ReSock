import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ReStock · Excedentes con propósito",
    template: "%s · ReStock",
  },
  description:
    "Transforma excedentes de inventario en oportunidades. Compra y vende lotes verificados o dona artículos gratuitos a la comunidad. Economía circular con impacto medible.",
  keywords: [
    "excedentes de inventario",
    "donaciones",
    "economía circular",
    "sostenibilidad",
    "liquidación de stock",
  ],
  openGraph: {
    title: "ReStock · Excedentes con propósito",
    description:
      "El marketplace que conecta empresas con excedentes y personas que buscan una segunda vida para cada artículo.",
    type: "website",
    locale: "es_DO",
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f2ea",
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `
(() => {
  try {
    const stored = localStorage.getItem('theme');
    const dark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-DO"
      className=""
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased">
        <div className="flex min-h-dvh flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <Toaster
          position="top-center"
          richColors
          closeButton
          toastOptions={{
            className: "rounded-xl border border-stone-200 shadow-lg",
            style: { fontFamily: "inherit" },
          }}
        />
      </body>
    </html>
  );
}
