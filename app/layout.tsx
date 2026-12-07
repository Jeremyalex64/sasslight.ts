import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "Sasslight - Affiliate Marketing Store | Best Deals & Exclusive Products",
  description:
    "Discover amazing Digital/Software products and exclusive deals at Sasslight. Your trusted source for quality digital products, software, courses, and more at unbeatable prices.",
  keywords: [
    "affiliate marketing",
    "digital products",
    "online courses",
    "software deals",
    "exclusive offers",
    "best deals",
    "Sasslight",
    "affiliate store",
    "discount products",
  ],
  authors: [{ name: "Sasslight" }],
  metadataBase: new URL("https://sasslight.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Sasslight - Affiliate Marketing Store",
    description:
      "Your trusted source for quality affiliate products and exclusive deals",
    type: "website",
    url: "https://sasslight.com",
    siteName: "Sasslight",
    images: [
      {
        url: "https://sasslight.com/sasslight-logo.png",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sasslight - Affiliate Marketing Store",
    description:
      "Your trusted source for quality affiliate products and exclusive deals",
    images: ["https://sasslight.com/sasslight-logo.png"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#d97706",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Sasslight",
        description:
          "Your trusted source for quality affiliate products and exclusive deals on digital products, software, and online courses",
        url: "https://sasslight.com",
        logo: "https://sasslight.com/sasslight-logo.png",
        sameAs: [],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          url: "https://sasslight.com/contact",
        },
      },
      {
        "@type": "WebSite",
        name: "Sasslight",
        url: "https://sasslight.com",
        description:
          "Discover amazing digital products, software deals, and exclusive offers at Sasslight - your trusted affiliate marketing store",
        potentialAction: {
          "@type": "SearchAction",
          target:
            "https://sasslight.com/?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="icon" href="/sasslight-logo.png" type="image/png" />
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6021672742607984"
          async
          crossOrigin="anonymous"
          strategy="beforeInteractive"
        />
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-NFLBXZ4F"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
        <link
          rel="preconnect"
          href="https://pub-ce20785b75344a2485765616a6418c35.r2.dev"
        />
        <link
          rel="dns-prefetch"
          href="https://pub-ce20785b75344a2485765616a6418c35.r2.dev"
        />
        <link
          rel="preload"
          href="/sasslight-logo.png"
          as="image"
          type="image/png"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://pub-ce20785b75344a2485765616a6418c35.r2.dev"
        />
        <link rel="dns-prefetch" href="/api/products" />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @font-face {
                font-family: system-ui;
                font-display: swap;
              }
              body {
                font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              }
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          async
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NFLBXZ4F"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <div id="root" style={{ minHeight: "100vh" }}>
          {children}
        </div>
      </body>
    </html>
  );
}
