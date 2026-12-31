import { HeroSection } from "@/features/hero/components/HeroSection";
import { MadnessBanner } from "@/features/landing/components/MadnessBanner";
import { ValhallaWifiBanner } from "@/features/landing/components/ValhallaWifiBanner";
import { PortafolioSection } from "@/features/portafolio/components/PortafolioSection";
import { ServiciosSection } from "@/features/servicios/components/ServiciosSection";
import { EquipoSection } from "@/features/equipo/components/EquipoSection";
import { CTASection } from "@/features/contacto/components/CTASection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <MadnessBanner />
      <ValhallaWifiBanner />
      <PortafolioSection />
      <ServiciosSection />
      <EquipoSection />
      <CTASection />
    </>
  );
}
