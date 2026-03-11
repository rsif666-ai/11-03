import "./globals.css";

export const metadata = {
  title: "TOEIC Focus Lab",
  description: "Plateforme d'entraînement TOEIC prête à publier",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
