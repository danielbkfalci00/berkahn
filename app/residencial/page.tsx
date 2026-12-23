import dynamic from "next/dynamic";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { ParallaxHero } from "@/components/sections/ParallaxHero";
import { Partners } from "@/components/sections/Partners";
import { CTA } from "@/components/sections/CTA";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { FocusCardsSection } from "@/components/residencial/FocusCardsSection";

// Below-fold components — lazy loaded for smaller initial bundle
const BenefitsMorphingGrid = dynamic(() =>
  import("@/components/residencial/BenefitsMorphingGrid").then((m) => m.BenefitsMorphingGrid)
);
const ProcessTimeline = dynamic(() =>
  import("@/components/sections/ProcessTimeline").then((m) => m.ProcessTimeline)
);
const TransparencyAccordion = dynamic(() =>
  import("@/components/residencial/TransparencyAccordion").then((m) => m.TransparencyAccordion)
);
const Stack = dynamic(() =>
  import("@/components/ui/stack").then((m) => m.Stack)
);
const ResidencialContactForm = dynamic(() =>
  import("@/components/residencial/ResidencialContactForm").then((m) => m.ResidencialContactForm)
);
const BrazilMapBeam = dynamic(() =>
  import("@/components/comercial/BrazilMapBeam").then((m) => m.BrazilMapBeam)
);
import {
  RESIDENCIAL_SERVICES,
  RESIDENCIAL_BENEFITS_SCROLL,
  RESIDENCIAL_TRANSPARENCY_BLOCKS,
  RESIDENCIAL_PROCESS_STEPS,
  GALLERY_IMAGES_PROJECTS,
} from "@/lib/residencial-data";

export const metadata = {
  title: "Residencial | Berkahn Steel Frame",
  description:
    "Construção residencial com velocidade e precisão industrial. Construção nova, reforma ou ampliação com Light Steel Frame: obra rápida, limpa e com orçamento previsível.",
  openGraph: {
    title: "Residencial | Berkahn Steel Frame",
    description:
      "Construção residencial com velocidade e precisão industrial. Construção nova, reforma ou ampliação com Light Steel Frame: obra rápida, limpa e com orçamento previsível.",
    url: "https://www.berkahn.com.br/residencial",
    siteName: "Construtora Berkahn",
    type: "website",
    locale: "pt_BR",
    images: [{ url: "/images/Compartilhamento/og-image.webp", width: 1200, height: 630, alt: "Construtora Berkahn" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Residencial | Berkahn Steel Frame",
    description:
      "Construção residencial com velocidade e precisão industrial. Construção nova, reforma ou ampliação com Light Steel Frame: obra rápida, limpa e com orçamento previsível.",
    images: ["/images/Compartilhamento/og-image.webp"],
  },
  alternates: {
    canonical: "/residencial",
    languages: { "pt-BR": "https://www.berkahn.com.br/residencial" },
  },
};

export default function ResidencialPage() {
  return (
    <>
      {/* Service structured data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Construção Residencial em Steel Frame",
          description:
            "Construção residencial com Light Steel Frame: obra rápida, limpa e com orçamento previsível. Construção nova, reforma ou ampliação.",
          provider: {
            "@id": "https://www.berkahn.com.br/#organization",
          },
          areaServed: {
            "@type": "State",
            name: "São Paulo",
          },
          serviceType: "Construção Residencial",
          url: "https://www.berkahn.com.br/residencial",
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Serviços Residenciais Steel Frame",
            itemListElement: [
              {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: "Construção Nova Residencial" },
                description: "Casa pronta em 3-6 meses, até 70% mais rápido que construção convencional.",
                priceSpecification: { "@type": "UnitPriceSpecification", priceCurrency: "BRL", unitText: "m²" },
              },
              {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: "Reformas Residenciais" },
                description: "Reforma leve, limpa e rápida com morador no imóvel.",
              },
              {
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: "Ampliações" },
                description: "Parede cerca de quatro vezes mais leve que a de bloco cerâmico com reboco, o que facilita ampliar sobre laje existente, com avaliação de engenheiro.",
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
            { name: "Residencial", href: "/residencial" },
          ]}
          schemaOnly
        />
      <ParallaxHero
        label="CONSTRUÇÃO RESIDENCIAL"
        title="Construção residencial com velocidade e precisão industrial."
        subtitle="Construção nova, reforma ou ampliação com Light Steel Frame. Obra rápida, limpa e com orçamento fechado desde o início."
        ctaText="Fale com a Berkahn"
        ctaHref="#formulario"
        backgroundImage="/images/Residencial/hero-01.webp"
        images={[
          "/images/Residencial/hero-01.webp",
          "/images/Residencial/hero-02.webp",
          "/images/Residencial/hero-03.webp",
        ]}
      />
      </div>

      {/* ================================================================ */}
      {/* 2. O que fazemos — Focus Cards */}
      {/* ================================================================ */}
      <section className="pt-xl pb-lg">
        <div className="container">
          <RevealOnScroll>
            <p className="label-text mb-4">O QUE FAZEMOS POR VOCÊ</p>
            <h2 className="headline-md mb-6">
              A Berkahn constrói, reforma e amplia.
            </h2>
            <p className="body-lg text-black font-medium max-w-3xl mb-6">
              Construtora completa em Steel Frame: terraplanagem, fundação, estrutura, instalações e acabamentos com a mesma equipe.
            </p>
            <p className="body-lg text-black-70 max-w-3xl mb-12">
              Nos EUA, mais de 90% das casas são construídas com métodos a seco — sem tijolos, sem argamassa. O Light Steel Frame é a evolução desse conceito: mais leve, mais preciso e 100% reciclável. A Berkahn trouxe essa tecnologia para o Brasil com engenharia própria.
            </p>
          </RevealOnScroll>

          <RevealOnScroll delay={0.2}>
            <FocusCardsSection cards={RESIDENCIAL_SERVICES} />
          </RevealOnScroll>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 3. Por que Steel Frame — MorphingDialog Grid */}
      {/* ================================================================ */}
      <section className="py-xl">
        <div className="container">
          <RevealOnScroll>
            <p className="label-text mb-4">POR QUE STEEL FRAME</p>
            <h2 className="headline-md mb-6">
              O que muda quando a estrutura é industrializada.
            </h2>
            <p className="body-lg text-black-70 max-w-3xl mb-12">
              A diferença entre Steel Frame e alvenaria aparece na obra e continua depois que você mora no imóvel.
            </p>
          </RevealOnScroll>

          <BenefitsMorphingGrid benefits={RESIDENCIAL_BENEFITS_SCROLL} />
        </div>
      </section>

      {/* ================================================================ */}
      {/* 4. O nosso processo */}
      {/* ================================================================ */}
      <section className="py-xl">
        <div className="container">
          <RevealOnScroll>
            <p className="label-text mb-4">NOSSO PROCESSO</p>
            <h2 className="headline-md mb-6">
              Do primeiro contato à entrega das chaves.
            </h2>
            <p className="body-lg text-black-70 max-w-3xl mb-16">
              Você acompanha cada etapa, do orçamento ao acabamento.
            </p>
          </RevealOnScroll>

          <ProcessTimeline steps={RESIDENCIAL_PROCESS_STEPS} />
        </div>
      </section>

      {/* ================================================================ */}
      {/* 5. O que você precisa saber — Transparência */}
      {/* ================================================================ */}
      <section className="py-xl bg-black-5">
        <div className="container max-w-4xl">
          <RevealOnScroll>
            <p className="label-text mb-4">O QUE VOCÊ PRECISA SABER</p>
            <h2 className="headline-md mb-6">
              O que vale saber antes de decidir.
            </h2>
            <p className="body-lg text-black-70 mb-12">
              O Steel Frame tem vantagens claras e pontos que pedem atenção. Preferimos que você saiba de tudo antes de fechar.
            </p>
          </RevealOnScroll>

          <RevealOnScroll delay={0.2}>
            <TransparencyAccordion items={RESIDENCIAL_TRANSPARENCY_BLOCKS} />
          </RevealOnScroll>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 6. CTA para /lsf */}
      {/* ================================================================ */}
      <CTA
        label="LIGHT STEEL FRAME"
        title="Quer entender o sistema construtivo?"
        description="Saiba como o Light Steel Frame funciona, suas camadas, especificações técnicas e por que é o futuro da construção."
        actionType="link"
        actionText="Conheça o Light Steel Frame"
        actionHref="/lsf"
      />

      {/* ================================================================ */}
      {/* 7. Design & Personalização — Stack Cards (bg preto) */}
      {/* ================================================================ */}
      <section className="py-xl bg-black">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Stack Cards — projetos residenciais */}
            <div className="order-2 lg:order-1 flex items-center justify-center h-[320px] md:h-[400px]">
              <Stack
                cards={GALLERY_IMAGES_PROJECTS.map((g, i) => ({ id: i + 1, img: g.src }))}
                sensitivity={200}
                randomRotation
                autoplay
                autoplayInterval={4000}
              />
            </div>

            {/* Text Column */}
            <RevealOnScroll delay={0.2} className="order-1 lg:order-2">
              <div>
                <p className="label-text text-white/50 mb-4">DESIGN & PERSONALIZAÇÃO</p>
                <h2 className="headline-md text-white mb-8">
                  Projeto sob medida, do traço ao acabamento.
                </h2>
                <p className="body-lg text-white/70">
                  A Berkahn trabalha com arquitetas parceiras em diferentes linguagens de design. O Steel Frame dá liberdade criativa ao projeto mantendo prazo e orçamento sob controle.
                </p>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 8. Partners */}
      {/* ================================================================ */}
      <Partners
        label="PARCERIAS QUE SUSTENTAM A QUALIDADE"
        title="Marcas que Garantem o Padrão Berkahn"
        marquee
      />

      {/* ================================================================ */}
      {/* 9. Formulário de contato */}
      {/* ================================================================ */}
      <section id="formulario" className="py-xl bg-black-5">
        <div className="container max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            {/* Left column: Info + Map */}
            <div>
              <RevealOnScroll>
                <p className="label-text mb-4">FALE CONOSCO</p>
                <h2 className="headline-md mb-6">
                  Fale com a Berkahn sobre o seu projeto.
                </h2>
                <p className="body-lg text-black-70 mb-8">
                  Descreva o que você tem em mente. Respondemos com uma análise técnica inicial, sem compromisso.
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
                <ResidencialContactForm />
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

      {/* ================================================================ */}
      {/* 10. CTA corporativas */}
      {/* ================================================================ */}
      <CTA
        label="SOLUÇÕES CORPORATIVAS"
        title="A Berkahn também atende empresas."
        description="Projetos comerciais, industriais ou construções temporárias em Steel Frame. Veja como a Berkahn pode atender seu negócio."
        actionType="link"
        actionText="Conheça nossas soluções corporativas"
        actionHref="/comercial-industrial"
      />
    </>
  );
}
