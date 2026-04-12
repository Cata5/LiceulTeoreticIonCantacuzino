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
        tagline={pagesData.home.hero.tagline}
        description={pagesData.home.hero.description}
        image={pagesData.home.hero.image}
        alt={pagesData.home.hero.alt}
      />

      <SectionWrapper className="pt-10 sm:pt-12">
        <AboutOverview
          title={pagesData.home.aboutOverview.title}
          subtitle={pagesData.home.aboutOverview.subtitle}
          image={pagesData.home.aboutOverview.image}
          alt={pagesData.home.aboutOverview.alt}
        />
      </SectionWrapper>

      <SectionWrapper
        title="Acces rapid"
        subtitle="Cele mai accesate pagini pentru elevi, părinți și profesori."
      >
        <QuickLinks />
      </SectionWrapper>

      <SectionWrapper
        title="Ultimele noutăți"
        subtitle="Informații actualizate despre activități, examene și proiecte."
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
            <Link href="/noutati">Vezi toate noutățile</Link>
          </Button>
        </div>
      </SectionWrapper>

      <SectionWrapper
        id="despre-liceu"
        title="Despre liceu"
        subtitle="Cu o tradiție puternică în educație, liceul nostru formează generații de elevi pregătiți pentru viitor."
      >
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-3xl border border-white/30 bg-white/70 p-6 shadow-xl shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
            <h3 className="text-xl font-semibold">Excelență academică și formare umană</h3>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Liceul Teoretic Ion Cantacuzino este fostul liceu sanitar din Argeș și continuă
              să ofere programe liceale și postliceale relevante pentru piața muncii.
            </p>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Punem accent pe inovație, orientare vocațională, digitalizare și parteneriate
              educaționale locale și internaționale.
            </p>
          </div>
          <div className="rounded-3xl border border-white/30 bg-white/70 p-6 shadow-xl shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
            <h3 className="text-xl font-semibold">Misiune</h3>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Susținem fiecare elev să își descopere traseul propriu prin educație de
              calitate, mentorat și experiențe practice.
            </p>
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper
        title="Statistici"
        subtitle="Indicatori relevanți pentru performanța și dezvoltarea școlii."
      >
        <StatsGrid items={pagesData.home.stats} />
      </SectionWrapper>
    </>
  );
}
