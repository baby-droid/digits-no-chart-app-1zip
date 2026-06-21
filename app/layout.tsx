import type { Metadata } from 'next';
import { buildFaviconUri } from '@/lib/build-favicon-uri';
import { getLogoSrc } from '@/lib/get-logo-src';
import { inter, FONT_CLASS_MAP } from '@/lib/fonts';
import { TemplateLayout } from '@/components/custom/template-layout';
import { LogoSrcProvider } from '@/components/custom/logo-src-provider';
import { AppWrapper } from '@/components/app-layout/app-wrapper';
import { LoadingScreen } from '@/components/loading-screen';
import { RiskDisclaimer } from '@/components/risk-disclaimer';
import '@/app/globals.css';
import './globals.css';
import './custom.css';

export function generateMetadata(): Metadata {
  const faviconUri = buildFaviconUri();
  return {
    title: 'AHMED SYN TRADER · Digit Killer',
    description: 'Professional AI Trading System powered by Deriv',
    ...(faviconUri ? { icons: { icon: faviconUri } } : {}),
  };
}

const fontClass =
  FONT_CLASS_MAP[process.env.NEXT_PUBLIC_FONT_FAMILY ?? 'Inter'] ??
  inter.className;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const logoSrc = getLogoSrc();
  return (
    <html lang="en" className="h-full dark" suppressHydrationWarning>
      <body
        className={`${fontClass} bg-[#030712] flex min-h-dvh flex-col overflow-hidden`}
      >
        <TemplateLayout>
          <LogoSrcProvider logoSrc={logoSrc}>
            <LoadingScreen>
              <AppWrapper>{children}</AppWrapper>
            </LoadingScreen>
            <RiskDisclaimer />
          </LogoSrcProvider>
        </TemplateLayout>
      </body>
    </html>
  );
}
