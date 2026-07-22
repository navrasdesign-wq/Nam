import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dépêches francophones",
  description:
    "Les dépêches francophones les plus pertinentes du moment, via NewsAPI.org.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
