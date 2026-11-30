import { Card, CardContent } from "@/components/ui/card";
import { DashboardHeader } from "@/components/dashboard";

interface LegalSection {
  title: string;
  paragraphs: string[];
}

interface LegalPageProps {
  title: string;
  updatedAt: string;
  sections: LegalSection[];
}

/** Shared layout for the legal pages linked from the footer. */
export default function LegalPage({ title, updatedAt, sections }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-surface px-4 pb-16 pt-6 md:pt-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <DashboardHeader
          eyebrow="Informations légales"
          title={title}
          subtitle={`Dernière mise à jour : ${updatedAt}`}
        />
        <Card>
          <CardContent className="pt-6 space-y-8">
            {sections.map((section) => (
              <section key={section.title} className="space-y-2">
                <h2 className="text-xl font-semibold text-darker">{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-darker leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
