import type { Metadata } from 'next';
import { Archivo, JetBrains_Mono } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { site } from '@/config/site';
import { LoadingScreen } from '@/components/layout/loading-screen';
import { NavigationProgress } from '@/components/layout/navigation-progress';

/**
 * Self-hosted at build time rather than fetched from fonts.googleapis.com: a
 * cross-origin stylesheet in <head> blocks first paint on two extra DNS +
 * TLS handshakes before a single glyph is requested. next/font emits the
 * @font-face rules inline and serves the files from our own origin.
 */
const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-archivo',
  display: 'swap',
});

/** Backs .eyebrow / .font-mono, the theme's uppercase label type. */
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: `${site.name} | Compare Peptide Prices by Cost per mg`, template: `%s | ${site.name}` },
  description: site.description,
  metadataBase: new URL(`https://${site.domain}`),
  // Name only: a `url` here makes Next emit <link rel="author" href="…"> as well.
  authors: [{ name: site.publisher }],
  creator: site.publisher,
  publisher: site.publisher,
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
};

/** Google Tag Manager container. Public by design: it ships to every visitor's browser. */
const GTM_CONTAINER_ID = 'GTM-KKJFJLJR';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${archivo.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col" suppressHydrationWarning>
        {/* Bitdefender's browser extension stamps `bis_skin_checked` onto every div before React hydrates,
            so React reports a mismatch for each one. Stripping the attribute as it appears keeps the
            page's HTML matching what the server sent. */}
        <Script id="strip-bitdefender-attribute" strategy="beforeInteractive">
          {`(function(){var a='bis_skin_checked';function s(n){if(n.removeAttribute)n.removeAttribute(a);}
new MutationObserver(function(m){for(var i=0;i<m.length;i++)s(m[i].target);}).observe(document.documentElement,{attributes:true,attributeFilter:[a],subtree:true});
document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('['+a+']').forEach(s);});})();`}
        </Script>
        {/* Sets up dataLayer before the container script below loads, so nothing pushed early is lost. */}
        <Script id="google-tag-manager-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
        <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`} strategy="afterInteractive" />
        <NavigationProgress />
        <LoadingScreen />
        {children}
      </body>
    </html>
  );
}
