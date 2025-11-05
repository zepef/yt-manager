import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YouTube Manager - Gérez vos chaînes et vidéos",
  description: "Application web pour gérer vos chaînes YouTube et effectuer des recherches avancées sur vos vidéos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
