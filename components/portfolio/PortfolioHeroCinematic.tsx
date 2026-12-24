"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { CharReveal, LineReveal } from "@/components/animations/TextReveal";

export function PortfolioHeroCinematic() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Parallax effect for background (-0.5x speed)
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  // Fade out content as user scrolls
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 0.5], ["0%", "20%"]);

  return (
    <section
      ref={containerRef}
      className="relative h-[70vh] md:h-screen min-h-[550px] md:min-h-[700px] w-full overflow-hidden"
    >
      {/* Parallax Background Image */}
      <motion.div
        style={{ y: backgroundY }}
        className="absolute inset-0 scale-110"
      >
        <Image
          src="https://images.unsplash.com/photo-1486718448742-163732cd1544?auto=format&fit=crop&w=2000&q=80"
          alt="Arquitetura moderna Steel Frame"
          fill
          priority
          quality={90}
          className="object-cover"
          sizes="100vw"
        />
      </motion.div>

      {/* Dark Gradient Overlay for text readability */}
      <div className="absolute inset-0 hero-overlay-vignette z-5" aria-hidden="true" />

      {/* Content */}
      <motion.div
        style={{ opacity: contentOpacity, y: contentY }}
        className="relative z-10 h-full flex flex-col items-start justify-between px-6 pt-32 pb-32"
      >
        {/* Top Content - Label, Title, Subtitle */}
        <div className="hero-content-left">
          {/* Decorative Line */}
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "6rem" }}
            transition={{ duration: 1.2, delay: 0.1, ease: [0.19, 1, 0.22, 1] }}
            className="hero-decorative-line w-24 mb-8"
          />

          {/* Label */}
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
            className="hero-label text-white mb-6 hero-text-shadow"
          >
            Portfólio Berkahn
          </motion.span>

          {/* Main Headline with CharReveal */}
          <h1 className="headline-lg text-white max-w-5xl hero-text-shadow-strong">
            <CharReveal text="CONSTRUÍMOS" delay={0.4} className="justify-start" />
            <br />
            <CharReveal text="HISTÓRIAS" delay={0.8} className="justify-start" />
          </h1>

          {/* Subtitle with LineReveal */}
          <div className="mt-8 max-w-2xl">
            <LineReveal
              lines={[
                "Do sonho residencial ao empreendimento industrial.",
                "Cada estrutura conta uma história única.",
              ]}
              className="text-white body-lg hero-text-shadow"
              lineClassName="text-left"
              delay={1.2}
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
