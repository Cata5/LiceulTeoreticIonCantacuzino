import Link from "next/link";

import Hero from "@/components/Hero";
import { MotionReveal } from "@/components/MotionReveal";
import NewsCard from "@/components/NewsCard";
import SectionWrapper from "@/components/SectionWrapper";
import AboutOverview from "@/components/shared/AboutOverview";
import QuickLinks from "@/components/shared/QuickLinks";
import StatsGrid from "@/components/shared/StatsGrid";
import { Button } from "@/components/ui/button";
import { getLatestNews, getPagesData } from "@/lib/content";

export default function HomePage() {
  const latestNews = getLatestNews(3);
  const pagesData = getPagesData();

  return (
    <>
      <Hero
        badge={pagesData.home.hero.badge}
        title={pagesData.home.hero.title}
        description={pagesData.home.hero.description}
      />

      <SectionWrapper className="pt-10 sm:pt-12">
        <AboutOverview
          title={pagesData.home.aboutOverview.title}
          subtitle={pagesData.home.aboutOverview.subtitle}
        />
      </SectionWrapper>

      <SectionWrapper
        title="Acces rapid"
        subtitle="Cele mai accesate pagini pentru elevi, parinti si profesori."
      >
        <QuickLinks />
      </SectionWrapper>

      <SectionWrapper
        title="Ultimele noutati"
        subtitle="Informatii actualizate despre activitati, examene si proiecte."
      >
        <div className="grid gap-5 lg:grid-cols-3">
          {latestNews.map((article, index) => (
            <MotionReveal key={article.id} delay={index * 0.08}>
              <NewsCard article={article} />
            </MotionReveal>
          ))}
        </div>
        <div className="mt-8">
          <Button asChild>
            <Link href="/noutati">Vezi toate noutatile</Link>
          </Button>
        </div>
      </SectionWrapper>

      <SectionWrapper
        id="despre-liceu"
        title="Despre liceu"
        subtitle="Cu o traditie puternica in educatie, liceul nostru formeaza generatii de elevi pregatiti pentru viitor."
      >
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-3xl border border-white/30 bg-white/70 p-6 shadow-xl shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
            <h3 className="text-xl font-semibold">Excelenta academica si formare umana</h3>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Liceul Teoretic Ion Cantacuzino este fostul liceu sanitar din Arges si continua
              sa ofere programe liceale si postliceale relevante pentru piata muncii.
            </p>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Punem accent pe inovatie, orientare vocationala, digitalizare si parteneriate
              educationale locale si internationale.
            </p>
          </div>
          <div className="rounded-3xl border border-white/30 bg-white/70 p-6 shadow-xl shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
            <h3 className="text-xl font-semibold">Misiune</h3>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Sustinem fiecare elev sa isi descopere traseul propriu prin educatie de
              calitate, mentorat si experiente practice.
            </p>
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper
        title="Statistici"
        subtitle="Indicatori relevanti pentru performanta si dezvoltarea scolii."
      >
        <StatsGrid items={pagesData.home.stats} />
      </SectionWrapper>
    </>
  );
}
