import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Conditions générales - EcoRide" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Conditions générales d'utilisation"
      updatedAt="29 novembre 2026"
      sections={[
        {
          title: "Objet",
          paragraphs: [
            "EcoRide met en relation des chauffeurs et des passagers souhaitant partager un trajet en voiture. EcoRide n'est pas transporteur.",
          ],
        },
        {
          title: "Compte et crédits",
          paragraphs: [
            "La création d'un compte est gratuite et donne droit à 20 crédits. Les crédits servent à réserver des places et ne sont pas convertibles en argent.",
          ],
        },
        {
          title: "Réservation et annulation",
          paragraphs: [
            "Le prix d'une place est fixé par le chauffeur. La plateforme prélève 2 crédits par place réservée.",
            "Un passager peut annuler sa réservation tant que le trajet n'a pas démarré : ses crédits lui sont rendus. Si le chauffeur annule, tous les passagers sont remboursés et prévenus par email.",
          ],
        },
        {
          title: "Fin de trajet",
          paragraphs: [
            "À l'arrivée, chaque passager confirme que le trajet s'est bien passé. Le chauffeur reçoit alors ses crédits.",
            "En cas de problème signalé par un passager, un employé d'EcoRide contacte le chauffeur avant tout versement de crédits.",
          ],
        },
        {
          title: "Avis",
          paragraphs: [
            "Les avis laissés par les passagers sont publiés après validation par un employé. Les avis injurieux ou sans rapport avec le trajet sont refusés.",
          ],
        },
        {
          title: "Suspension de compte",
          paragraphs: [
            "EcoRide peut suspendre un compte en cas de non-respect des présentes conditions.",
          ],
        },
      ]}
    />
  );
}
