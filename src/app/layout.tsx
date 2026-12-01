import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "BajíoGo — Reservas de Shuttle al Aeropuerto · San Miguel de Allende",
  description:
    "Reserva tu shuttle compartido o traslado privado entre San Miguel de Allende y los aeropuertos BJX, QRO, MEX y GDL.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full bg-canvas text-ink selection:bg-brand-tint selection:text-brand">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
