import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio | Berkahn Construtora Steel Frame",
  description:
    "Modelos de casas e usos do Light Steel Frame em projetos residenciais, comerciais e industriais. Fale com a Berkahn, construtora em São Paulo.",
  openGraph: {
    title: "Portfolio | Berkahn Construtora Steel Frame",
    description:
      "Modelos de casas e usos do Light Steel Frame em projetos residenciais, comerciais e industriais. Fale com a Berkahn, construtora em São Paulo.",
    url: "https://www.berkahn.com.br/portfolio",
    siteName: "Construtora Berkahn",
    type: "website",
    locale: "pt_BR",
    images: [{ url: "/images/Compartilhamento/og-image.webp", width: 1200, height: 630, alt: "Construtora Berkahn" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio | Berkahn Construtora Steel Frame",
    description:
      "Modelos de casas e usos do Light Steel Frame em projetos residenciais, comerciais e industriais. Fale com a Berkahn, construtora em São Paulo.",
    images: ["/images/Compartilhamento/og-image.webp"],
  },
  alternates: {
    canonical: "/portfolio",
    languages: { "pt-BR": "https://www.berkahn.com.br/portfolio" },
  },
};

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
