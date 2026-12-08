import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://dr-carlos-buelvas-v3.vercel.app"
  ),
  title:
    "Dr. Carlos Buelvas | Odontología Especializada, Estética Dental & Agenda Digital en Barranquilla",
  description:
    "Clínica odontológica boutique del Dr. Carlos Buelvas en Barranquilla (Altos de Riomar). Especialista en Diseño de Sonrisa con Lentes Cerámicos E-Max, Implantes Dentales 3D, Ortodoncia Invisible, Limpieza Profunda y Urgencias. Agenda en tiempo real con nuestro Asistente IA.",
  keywords: [
    "Dr. Carlos Buelvas",
    "Odontología Barranquilla",
    "Diseño de Sonrisa Barranquilla",
    "Lentes Cerámicos E-Max",
    "Implantes Dentales 3D",
    "Ortodoncia Invisible",
    "Limpieza Dental Profunda",
    "Urgencias Odontológicas Barranquilla",
  ],
  authors: [{ name: "Dr. Carlos Buelvas" }],
  openGraph: {
    title: "Dr. Carlos Buelvas | Odontología Especializada & Estética Dental",
    description:
      "Diseño de sonrisa de alta precisión, implantes dentales 3D, ortodoncia invisible y agenda digital en tiempo real en Barranquilla.",
    type: "website",
    locale: "es_CO",
    images: ["/assets/dr-carlos-buelvas.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${playfair.variable} ${jakarta.variable} scroll-smooth`}
    >
      <body className="bg-marfil text-carbon font-sans antialiased selection:bg-dorado-light selection:text-petroleo overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
