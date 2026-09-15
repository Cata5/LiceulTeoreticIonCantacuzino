"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  Maximize2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProjectGalleryProps {
  images: string[];
  projectTitle: string;
}

const INITIAL_LIMIT = 12;

export function ProjectGallery({ images, projectTitle }: ProjectGalleryProps) {
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  const total = images.length;
  const hasMore = total > INITIAL_LIMIT;
  const visibleImages = showAll || !hasMore ? images : images.slice(0, INITIAL_LIMIT);

  const handleOpenLightbox = (index: number) => {
    setActiveLightboxIndex(index);
    document.body.style.overflow = "hidden";
  };

  const handleCloseLightbox = useCallback(() => {
    setActiveLightboxIndex(null);
    document.body.style.overflow = "unset";
  }, []);

  const handlePrev = useCallback(() => {
    setActiveLightboxIndex((current) =>
      current === null ? null : (current - 1 + total) % total
    );
  }, [total]);

  const handleNext = useCallback(() => {
    setActiveLightboxIndex((current) =>
      current === null ? null : (current + 1) % total
    );
  }, [total]);

  useEffect(() => {
    if (activeLightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseLightbox();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeLightboxIndex, handleCloseLightbox, handlePrev, handleNext]);

  if (images.length === 0) {
    return null;
  }

  return (
    <section className="mt-12 sm:mt-16 border-t border-border/80 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
            <Images className="size-4" />
            <span>Galerie Foto Proiect</span>
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Imagini din cadrul activităților
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {total} {total === 1 ? "fotografie" : "fotografii"} documentate în cadrul proiectului
          </p>
        </div>

        {hasMore && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAll(!showAll)}
            className="rounded-xl font-medium text-xs gap-2"
          >
            <Expand className="size-3.5" />
            {showAll ? "Arată mai puține imagini" : `Vezi toate cele ${total} imagini`}
          </Button>
        )}
      </div>

      {/* Responsive Image Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-4">
        {visibleImages.map((imgUrl, index) => {
          return (
            <div
              key={`${imgUrl}-${index}`}
              onClick={() => handleOpenLightbox(index)}
              className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-2xl border border-border/70 bg-muted/30 shadow-xs transition-all duration-300 hover:shadow-md hover:border-primary/50"
            >
              <Image
                src={imgUrl}
                alt={`${projectTitle} - Foto ${index + 1}`}
                fill
                unoptimized
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                loading="lazy"
              />

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 backdrop-blur-[1px] transition-opacity duration-300 group-hover:opacity-100 flex items-center justify-center">
                <div className="rounded-full bg-white/20 p-2.5 text-white backdrop-blur-md shadow-lg transform transition-transform duration-300 group-hover:scale-110">
                  <Maximize2 className="size-5" />
                </div>
              </div>

              {/* Bottom tag indicator */}
              <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-xs opacity-80 group-hover:opacity-100 transition-opacity">
                #{index + 1}
              </span>
            </div>
          );
        })}
      </div>

      {/* Show more button at bottom if collapsed */}
      {hasMore && !showAll && (
        <div className="mt-8 text-center">
          <Button
            variant="secondary"
            onClick={() => setShowAll(true)}
            className="rounded-2xl px-6 py-5 text-sm font-semibold shadow-xs gap-2"
          >
            <Images className="size-4" />
            Vezi restul de {total - INITIAL_LIMIT} fotografii
          </Button>
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {activeLightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={handleCloseLightbox}
        >
          {/* Top action bar */}
          <div
            className="absolute top-4 inset-x-4 flex items-center justify-between z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-full bg-black/50 px-4 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md">
              {projectTitle} • {activeLightboxIndex + 1} / {total}
            </div>
            <button
              type="button"
              onClick={handleCloseLightbox}
              className="rounded-full bg-black/50 p-2.5 text-white/90 backdrop-blur-md hover:bg-white/20 transition-colors"
              aria-label="Închide"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Navigation Controls */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/50 p-3 text-white backdrop-blur-md hover:bg-white/20 transition-all hover:scale-105"
                aria-label="Imaginea anterioară"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/50 p-3 text-white backdrop-blur-md hover:bg-white/20 transition-all hover:scale-105"
                aria-label="Imaginea următoare"
              >
                <ChevronRight className="size-6" />
              </button>
            </>
          )}

          {/* Lightbox Main Image container */}
          <div
            className="relative max-h-[85vh] max-w-[90vw] aspect-[4/3] w-full flex items-center justify-center overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[activeLightboxIndex]}
              alt={`${projectTitle} - Imaginea ${activeLightboxIndex + 1}`}
              className="max-h-[82vh] max-w-full rounded-xl object-contain select-none shadow-2xl transition-transform duration-300"
            />
          </div>
        </div>
      )}
    </section>
  );
}
