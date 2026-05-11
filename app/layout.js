import "./globals.css";

export const metadata = {
  title: "AI Cultural & Market Intelligence Map | Global Expansion Intelligence",
  description:
    "Discover cultural nuances, consumer psychology, and market trends for any country. An AI-powered B2B SaaS tool for smarter global expansion decisions.",
  keywords: [
    "cultural intelligence",
    "market research",
    "global expansion",
    "B2B SaaS",
    "AI analytics",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
