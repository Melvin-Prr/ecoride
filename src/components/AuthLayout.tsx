import Image from "next/image";
import { Leaf, ShieldCheck, Wallet } from "lucide-react";

const perks = [
  { icon: Wallet, text: "Des trajets à petit prix, payés en crédits" },
  { icon: Leaf, text: "Le badge éco pour repérer les voitures électriques" },
  { icon: ShieldCheck, text: "Des avis vérifiés par notre équipe" },
];

/** Two-column layout for the login and sign-up pages, echoing the home page hero. */
export default function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-surface px-4 py-6 md:py-10">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
        <div className="hidden flex-col justify-between gap-8 rounded-2xl bg-dark p-10 text-white lg:flex">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky">EcoRide</p>
            <h1 className="mt-2 text-4xl font-bold leading-tight text-white">{title}</h1>
            <p className="mt-3 max-w-md text-white/75">{subtitle}</p>
            <ul className="mt-8 space-y-4">
              {perks.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-white/90">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                    <Icon className="h-4 w-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <Image
            src="/assets/background_main.jpg"
            alt=""
            width={1200}
            height={675}
            className="aspect-[16/9] w-full rounded-xl object-cover"
          />
        </div>
        <div className="flex items-center justify-center lg:py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
