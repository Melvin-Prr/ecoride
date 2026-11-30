import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/SearchBar";
import { Leaf, ShieldCheck, Users, Wallet, ArrowRight } from "lucide-react";

const features = [
  {
    icon: Wallet,
    title: "Économique",
    text: "Partagez les frais du trajet et payez en crédits, sans surprise.",
  },
  {
    icon: Leaf,
    title: "Écologique",
    text: "Repérez les trajets en voiture électrique grâce au badge éco.",
  },
  {
    icon: Users,
    title: "Convivial",
    text: "Consultez les préférences du conducteur avant de réserver.",
  },
  {
    icon: ShieldCheck,
    title: "Sécurisé",
    text: "Avis vérifiés par notre équipe et double confirmation de réservation.",
  },
];

export default function Hero() {
  return (
    <>
      {/* Hero */}
      <section className="px-4 pt-6 md:pt-10">
        <div className="mx-auto max-w-6xl">
          <div className="relative rounded-2xl bg-dark px-4 pb-40 pt-12 text-center sm:px-8 md:pb-64 md:pt-16">
            <h1 className="mx-auto max-w-2xl text-4xl font-bold leading-tight text-white md:text-5xl md:leading-[1.15]">
              Voyagez partout à petit&nbsp;prix&nbsp;!
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-white/80 md:text-lg">
              Trouvez ou proposez des trajets près de chez vous, et voyagez plus vert.
            </p>
            <div id="search" className="mx-auto mt-8 max-w-4xl scroll-mt-24 text-left">
              <SearchBar />
            </div>
          </div>

          <div className="relative mx-auto -mt-32 w-[92%] md:-mt-52 md:w-5/6">
            <Image
              src="/assets/background_main.jpg"
              alt="Passagers en covoiturage sur une route de campagne"
              width={1600}
              height={900}
              priority
              className="aspect-[16/9] w-full rounded-2xl object-cover shadow-xl md:aspect-[2/1]"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-primary">
            Pourquoi EcoRide
          </p>
          <h2 className="mt-2 text-center text-2xl font-semibold text-darker md:text-4xl">
            Le covoiturage simple et responsable
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-xl bg-surface p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-darker">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Driver call to action */}
      <section className="px-4 pb-16 md:pb-24">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-2xl bg-primary p-8 md:flex-row md:items-center md:justify-between md:p-12">
          <div>
            <h2 className="text-2xl font-semibold text-white md:text-3xl">Vous êtes conducteur ?</h2>
            <p className="mt-2 max-w-lg text-white/80">
              Publiez votre trajet en quelques minutes et gagnez des crédits à chaque passager.
            </p>
          </div>
          <Button asChild size="lg" variant="outline" className="border-white bg-white text-primary hover:bg-white/90 hover:text-primary">
            <Link href="/create-carpool">
              Proposer un trajet
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
