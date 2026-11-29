import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Mentions légales - EcoRide" };

export default function MentionsLegalesPage() {
  return (
    <LegalPage
      title="Mentions légales"
      updatedAt="29 novembre 2026"
      sections={[
        {
          title: "Éditeur du site",
          paragraphs: [
            "Le site EcoRide est édité par EcoRide, jeune startup française de covoiturage écologique.",
            "Contact : contact@ecoride.com",
            "Ce site est réalisé dans le cadre d'un projet de formation STUDI.",
          ],
        },
        {
          title: "Directeur de la publication",
          paragraphs: ["José, directeur technique d'EcoRide."],
        },
        {
          title: "Hébergement",
          paragraphs: [
            "Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.",
          ],
        },
        {
          title: "Propriété intellectuelle",
          paragraphs: [
            "L'ensemble des contenus du site (textes, logos, images) est la propriété d'EcoRide. Toute reproduction sans autorisation préalable est interdite.",
          ],
        },
        {
          title: "Données personnelles",
          paragraphs: [
            "Le traitement des données personnelles est décrit dans notre politique de confidentialité.",
          ],
        },
      ]}
    />
  );
}
