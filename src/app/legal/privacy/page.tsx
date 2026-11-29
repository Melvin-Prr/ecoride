import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Politique de confidentialité - EcoRide" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      updatedAt="29 novembre 2026"
      sections={[
        {
          title: "Données collectées",
          paragraphs: [
            "Lors de la création de votre compte, nous collectons votre pseudo, votre adresse email et votre mot de passe (stocké uniquement sous forme chiffrée).",
            "Si vous êtes chauffeur, nous collectons aussi les informations de vos véhicules (plaque, date de première immatriculation, marque, modèle, couleur, énergie, nombre de places) et vos préférences de trajet.",
            "Nous conservons l'historique de vos trajets, réservations, crédits et avis.",
          ],
        },
        {
          title: "Utilisation des données",
          paragraphs: [
            "Vos données servent uniquement au fonctionnement du service : mise en relation entre chauffeurs et passagers, gestion des crédits, envoi des emails liés à vos trajets et modération des avis.",
            "Votre adresse email n'est jamais affichée aux autres utilisateurs. Elle est visible par nos employés uniquement pour traiter un trajet signalé.",
          ],
        },
        {
          title: "Durée de conservation",
          paragraphs: [
            "Les données de votre compte sont conservées tant que votre compte est actif. Les journaux techniques sont conservés 90 jours au maximum.",
          ],
        },
        {
          title: "Vos droits",
          paragraphs: [
            "Conformément au RGPD, vous pouvez demander l'accès, la rectification ou la suppression de vos données en écrivant à contact@ecoride.com.",
          ],
        },
        {
          title: "Cookies et stockage local",
          paragraphs: [
            "EcoRide n'utilise pas de cookies publicitaires. Votre jeton de connexion est conservé dans le stockage local de votre navigateur et supprimé à la déconnexion.",
          ],
        },
      ]}
    />
  );
}
