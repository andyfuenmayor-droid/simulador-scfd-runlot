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
    <html lang="es" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('scfd_theme');
                if (theme === 'light') {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.classList.add('light');
                } else {
                  document.documentElement.classList.remove('light');
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased selection:bg-blue-600 selection:text-white font-sans transition-colors duration-150"
      >
        <SecurityGuard>{children}</SecurityGuard>
      </body>
    </html>
  );
}
