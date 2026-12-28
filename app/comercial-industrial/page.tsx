import dynamic from "next/dynamic";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { ParallaxHero } from "@/components/sections/ParallaxHero";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { CTA } from "@/components/sections/CTA";
import { Partners } from "@/components/sections/Partners";
import { ScopeStrip } from "@/components/sections/ScopeStrip";

// Below-fold components — lazy loaded for smaller initial bundle
const SegmentShowcase = dynamic(() =>
  import("@/components/comercial/SegmentShowcase").then((m) => m.SegmentShowcase)
);
const ESGBentoGrid = dynamic(() =>
  import("@/components/comercial/ESGBentoGrid").then((m) => m.ESGBentoGrid)
);
const MetricsCards = dynamic(() =>
  import("@/components/comercial/MetricsCards").then((m) => m.MetricsCards)
);
const TransparencyAccordion = dynamic(() =>
  import("@/components/comercial/TransparencyAccordion").then((m) => m.TransparencyAccordion)
);
const ProcessTimelineVisual = dynamic(() =>
  import("@/components/comercial/ProcessTimelineVisual").then((m) => m.ProcessTimelineVisual)
);
const CorporateContactForm = dynamic(() =>
  import("@/components/comercial/CorporateContactForm").then((m) => m.CorporateContactForm)
);
const BrazilMapBeam = dynamic(() =>
  import("@/components/comercial/BrazilMapBeam").then((m) => m.BrazilMapBeam)
);
import {
  SEGMENT_SOLUTIONS,
  COMERCIAL_TRANSPARENCY_BLOCKS,
  COMERCIAL_METRICS,
} from "@/lib/comercial-data";

export const metadata = {
  title: "Comercial & Industrial | Berkahn Steel Frame",
  description:
    "Construção corporativa com engenharia industrial e prazo real. Lojas, galpões, escritórios e construções temporárias com Steel Frame: entrega rápida, controle total e baixo impacto ambiental.",
  openGraph: {
    title: "Comercial & Industrial | Berkahn Steel Frame",
    description:
      "Construção corporativa com engenharia industrial e prazo real. Lojas, galpões, escritórios e construções temporárias com Steel Frame: entrega rápida, controle total e baixo impacto ambiental.",
    url: "https://www.berkahn.com.br/comercial-industrial",
    siteName: "Construtora Berkahn",
    type: "website",
    locale: "pt_BR",
    images: [{ url: "/images/Compartilhamento/og-image.webp", width: 1200, height: 630, alt: "Construtora Berkahn" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Comercial & Industrial | Berkahn Steel Frame",
    description:
      "Construção corporativa com engenharia industrial e prazo real. Lojas, galpões, escritórios e construções temporárias com Steel Frame: entrega rápida, controle total e baixo impacto ambiental.",
    images: ["/images/Compartilhamento/og-image.webp"],
  },
  alternates: {
    canonical: "/comercial-industrial",
    languages: { "pt-BR": "https://www.berkahn.com.br/comercial-industrial" },
  },
};

export default function ComercialIndustrialPage() {
  return (
    <>
      {/* Service structured data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Construção Comercial & Industrial em Steel Frame",
          description:
            "Construção corporativa com Steel Frame: lojas, galpões, escritórios e construções temporárias. Prazo reduzido, custo previsível e baixo impacto ambiental.",
          provider: {
            "@id": "https://www.berkahn.com.br/#organization",
          },
          areaServed: {
            "@type": "State",
            name: "São Paulo",
          },
          serviceType: "Construção Comercial e Industrial",
          url: "https://www.berkahn.com.br/comercial-industrial",
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Serviços Comerciais e Industriais",
            itemListElement: [
              {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: "Construção Comercial" },
                description: "Lojas, escritórios e showrooms: até 50% mais rápido, layouts reposicionáveis.",
              },
              {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: "Construção Industrial" },
                description: "Galpões e centros de distribuição com fundações mais simples e modularidade.",
              },
              {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: "Construções Temporárias" },
                description: "Estandes e canteiros: montagem rápida, 100% reciclável.",
              },
              {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: "Reformas Corporativas" },
                description: "Ampliações de fábricas e retrofit: a estrutura leve facilita ampliar, com avaliação de engenheiro.",
              },
            ],
          },
        })}
      </script>

      {/* 1. Hero Section */}
      <div className="relative">
        <Breadcrumb
          items={[
            { name: "Serviços", href: "/servicos" },
            { name: "Comercial & Industrial", href: "/comercial-industrial" },
          ]}
          schemaOnly
        />
      <ParallaxHero
        label="CONSTRUÇÃO CORPORATIVA"
        title="Construção corporativa com engenharia industrial e prazo real."
        subtitle="Lojas, galpões, escritórios e construções temporárias. Construção a seco aplicada a projetos comerciais e industriais: prazo reduzido, custo previsível e baixo impacto ambiental."
        ctaText="Solicite uma consultoria"
        ctaHref="#formulario"
        backgroundImage="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80"
        images={[
          "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80",
          "/images/Services/comercial.webp",
          "/images/Services/industrial.webp",
          "/images/Others/comercial_steel_frame.webp",
        ]}
      />
      </div>

      {/* ================================================================ */}
      {/* 2. Construtora Completa — Scope Strip */}
      {/* ================================================================ */}
      <ScopeStrip />

      {/* ================================================================ */}
      {/* 3. Soluções por segmento */}
      {/* ================================================================ */}
      <section className="py-xl">
        <div className="container">
          <RevealOnScroll>
            <p className="label-text mb-4">SOLUÇÕES POR SEGMENTO</p>
            <h2 className="headline-md mb-6">
              Soluções técnicas para cada tipo de operação.
            </h2>
            <p className="body-lg text-black-70 max-w-3xl mb-16">
              Construção a seco aplicada a projetos comerciais, industriais e
              temporários, com sistemas híbridos quando a demanda estrutural exige.
            </p>
          </RevealOnScroll>
        </div>

        <SegmentShowcase
          data={SEGMENT_SOLUTIONS.map((s) => ({
            id: s.id,
            title: s.title,
            description: s.description,
            image: s.image,
            imageAlt: s.imageAlt,
          }))}
        />
      </section>

      {/* ================================================================ */}
      {/* 3. ESG e sustentabilidade */}
      {/* ================================================================ */}
      <section className="py-xl bg-black">
        <div className="container">
          <RevealOnScroll>
            <p className="label-text text-white/40 mb-4">ESG & SUSTENTABILIDADE</p>
            <h2 className="headline-md text-white mb-6">
              Impacto ambiental, social e de governança documentado em
              cada obra.
            </h2>
            <p className="body-lg text-white/70 max-w-3xl mb-16">
              O Steel Frame se alinha às três dimensões do ESG com dados
              técnicos mensuráveis do processo construtivo.
            </p>
          </RevealOnScroll>

          <ESGBentoGrid />
        </div>
      </section>

      {/* ================================================================ */}
      {/* 4. O que você precisa saber */}
      {/* ================================================================ */}
      <section className="py-xl bg-black-5">
        <div className="container">
          <RevealOnScroll>
            <p className="label-text mb-4">O QUE VOCÊ PRECISA SABER</p>
            <h2 className="headline-md mb-6">
              O que vale considerar antes de decidir.
            </h2>
            <p className="body-lg text-black-70 max-w-4xl mb-16">
              O Steel Frame é uma tecnologia comprovada e cada vez mais adotada,
              mas tem características que exigem atenção em determinados
              cenários. Conhecer essas características é tão importante quanto
              conhecer as vantagens, e faz parte da consultoria que a Berkahn
              oferece.
            </p>
          </RevealOnScroll>

          <TransparencyAccordion data={COMERCIAL_TRANSPARENCY_BLOCKS} />
        </div>
      </section>

      {/* ================================================================ */}
      {/* 5. Métricas & ROI */}
      {/* ================================================================ */}
      <section className="bg-black">
        <div className="container pt-xl pb-8">
          <RevealOnScroll>
            <p className="label-text text-white/40 mb-4">MÉTRICAS & ROI</p>
            <h2 className="headline-md text-white mb-6">
              Desempenho do Steel Frame em dados.
            </h2>
            <p className="body-lg text-white/70 max-w-3xl">
              Indicadores reais de prazo, custo e eficiência energética.
            </p>
          </RevealOnScroll>
        </div>

        <MetricsCards data={COMERCIAL_METRICS} />
      </section>

      {/* ================================================================ */}
      {/* 6. Do briefing à operação */}
      {/* ================================================================ */}
      <section className="py-xl">
        <div className="container">
          <RevealOnScroll>
            <p className="label-text mb-4">COMO TRABALHAMOS</p>
            <h2 className="headline-md mb-6">
              Do briefing à operação.
            </h2>
            <p className="body-lg text-black-70 max-w-3xl mb-16">
              Você acompanha cada etapa e sabe exatamente onde o projeto
              está e o que vem a seguir.
            </p>
          </RevealOnScroll>

          <ProcessTimelineVisual />
        </div>
      </section>

      {/* ================================================================ */}
      {/* 7. Partners */}
      {/* ================================================================ */}
      <Partners
        label="PARCERIAS QUE SUSTENTAM A QUALIDADE"
        title="Marcas que Garantem o Padrão Berkahn"
        marquee
      />

      {/* ================================================================ */}
      {/* 8. Formulário de contato corporativo */}
      {/* ================================================================ */}
      <section id="formulario" className="py-xl bg-black-5">
        <div className="container max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            {/* Left column: Info + Map */}
            <div>
              <RevealOnScroll>
                <p className="label-text mb-4">FALE COM A BERKAHN</p>
                <h2 className="headline-md mb-6">
                  Conte-nos sobre o seu projeto.
                </h2>
                <p className="body-lg text-black-70 mb-8">
                  Preencha o formulário e nossa equipe entrará em contato para
                  uma consultoria técnica inicial, sem compromisso.
                </p>
              </RevealOnScroll>

              {/* Map (desktop only) */}
              <RevealOnScroll delay={0.2}>
                <div className="hidden lg:block">
                  <BrazilMapBeam />
                </div>
              </RevealOnScroll>
            </div>

            {/* Right column: Form card */}
            <RevealOnScroll delay={0.15}>
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-input">
                <CorporateContactForm />
              </div>
            </RevealOnScroll>
          </div>

          {/* Map (mobile only — below form) */}
          <div className="lg:hidden mt-12">
            <RevealOnScroll>
              <BrazilMapBeam />
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 8. CTA de redirecionamento */}
      <CTA
        label="PROJETO RESIDENCIAL?"
        title="Seu projeto é residencial?"
        description="Construção nova, reforma ou ampliação. Veja como a Berkahn trabalha em projetos para casas."
        actionType="link"
        actionText="Conheça nossas soluções residenciais"
        actionHref="/residencial"
      />

    </>
  );
}
