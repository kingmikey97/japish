import type { Metadata } from "next";
import { ValhallaWifiLanding } from "@/features/valhallawifi/components/ValhallaWifiLanding";

export const metadata: Metadata = {
  title: "ValhallaWifi | Bienvenida Inteligente para Negocios | Valhalla Technology",
  description:
    "ValhallaWifi by Valhalla Technology: Bienvenida Inteligente para negocios. Asegura cobros QR, prioriza cajas/POS, captura clientes por WhatsApp o impulsa tu TikTok con un Acceso de Marca personalizable.",
  keywords: [
    "ValhallaWifi",
    "Bienvenida Inteligente",
    "WiFi para negocios Bolivia",
    "cobros QR",
    "Acceso de Marca",
    "marketing WiFi",
    "Valhalla Technology",
    "La Paz Bolivia",
  ],
  openGraph: {
    title: "ValhallaWifi | Bienvenida Inteligente para Negocios",
    description:
      "Convierte tu Wi-Fi en un canal de ventas: cobros QR estables, captura de clientes y Acceso de Marca 100% personalizable.",
    type: "website",
  },
};

export default function ValhallaWifiPage() {
  return <ValhallaWifiLanding />;
}
