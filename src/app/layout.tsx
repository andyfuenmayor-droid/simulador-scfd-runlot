import type { Metadata } from "next";
import "./globals.css";
import SecurityGuard from "@/components/SecurityGuard";

export const metadata: Metadata = {
  title: "Simulador Ejecutivo SCFD / RUNLOT | Mesa Técnica SENIAT • CONALOT",
  description:
    "Simulador ejecutivo de reforma tributaria y fiscalización digital en tiempo real bajo estándar CIAT / GGR.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('scfd_theme');
                if (theme === 'dark') {
                  document.documentElement.classList.remove('light');
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.classList.add('light');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100 antialiased selection:bg-blue-900 selection:text-white transition-colors duration-150 font-sans"
      >
        <SecurityGuard>{children}</SecurityGuard>
      </body>
    </html>
  );
}
