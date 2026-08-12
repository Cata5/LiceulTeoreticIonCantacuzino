"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type TouchEvent,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
} from "lucide-react";
import {
  GlobalWorkerOptions,
  getDocument,
  type PDFDocumentProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { MagazineIssue } from "@/lib/types";
import { cn } from "@/lib/utils";

interface RevistaClientProps {
  magazineIssues: MagazineIssue[];
}

type DestroyablePdfDocument = PDFDocumentProxy & {
  destroy: () => Promise<void>;
};

function destroyPdfDocument(value: PDFDocumentProxy | null) {
  if (!value) {
    return;
  }

  void (value as DestroyablePdfDocument).destroy();
}

interface PdfPageCanvasProps {
  document: PDFDocumentProxy | null;
  pageNumber: number | null;
  panelLabel: string;
  className?: string;
}

const DESKTOP_FLIP_SWAP_MS = 210;
const DESKTOP_FLIP_TOTAL_MS = 520;

let pdfWorkerConfigured = false;

function ensurePdfWorker() {
  if (pdfWorkerConfigured) {
    return;
  }

  GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

  pdfWorkerConfigured = true;
}

function normalizePdfUrl(value: string) {
  return value.trim().replace(/\\/g, "/");
}

function hasValidPdfUrl(value: string) {
  const normalized = normalizePdfUrl(value);
  return normalized.length > 0 && normalized !== "#";
}

function PdfPageCanvas({
  document,
  pageNumber,
  panelLabel,
  className,
}: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hostElement, setHostElement] = useState<HTMLDivElement | null>(null);
  const [hostWidth, setHostWidth] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  useEffect(() => {
    if (!hostElement) {
      return;
    }

    const updateWidth = () => {
      setHostWidth(Math.max(0, hostElement.clientWidth));
    };

    updateWidth();

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) {
        return;
      }

      setHostWidth(Math.max(0, entry.contentRect.width));
    });

    observer.observe(hostElement);

    return () => {
      observer.disconnect();
    };
  }, [hostElement]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || !document || !pageNumber || hostWidth < 80) {
      Promise.resolve().then(() => {
        setStatus("idle");
      });
      return;
    }

    let isCancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<unknown> } | null =
      null;

    const renderPage = async () => {
      Promise.resolve().then(() => {
        if (!isCancelled) {
          setStatus("loading");
        }
      });

      try {
        const page = await document.getPage(pageNumber);

        if (isCancelled) {
          return;
        }

        const baseViewport = page.getViewport({ scale: 1 });
        const targetCssWidth = Math.max(220, hostWidth - 8);
        const cssScale = targetCssWidth / baseViewport.width;
        const ratio = window.devicePixelRatio || 1;
        const viewport = page.getViewport({ scale: cssScale * ratio });

        const context = canvas.getContext("2d", { alpha: false });

        if (!context) {
          Promise.resolve().then(() => {
            if (!isCancelled) {
              setStatus("error");
            }
          });
          return;
        }

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(viewport.width / ratio)}px`;
        canvas.style.height = `${Math.floor(viewport.height / ratio)}px`;

        context.setTransform(1, 0, 0, 1, 0, 0);
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport,
        }) as unknown as { cancel: () => void; promise: Promise<unknown> };

        await renderTask.promise;

        Promise.resolve().then(() => {
          if (!isCancelled) {
            setStatus("idle");
          }
        });
      } catch {
        Promise.resolve().then(() => {
          if (!isCancelled) {
            setStatus("error");
          }
        });
      }
    };

    void renderPage();

    return () => {
      isCancelled = true;

      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // noop
        }
      }
    };
  }, [document, pageNumber, hostWidth]);

  const isUnavailable = !document || !pageNumber;

  return (
    <div
      ref={setHostElement}
      className={cn(
        "relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#0e1f21]/75 shadow-[0_12px_35px_rgba(0,0,0,0.35)]",
        className
      )}
      aria-label={panelLabel}
    >
      {isUnavailable ? (
        <div className="px-5 text-center text-sm text-white/60">
          Această pagină nu este disponibilă în acest spread.
        </div>
      ) : (
        <canvas ref={canvasRef} className="mx-auto w-full" />
      )}

      {status === "loading" ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 backdrop-blur-[1px]">
          <span className="rounded-full border border-border bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-white">
            Se încarcă pagina...
          </span>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 px-4 text-center text-sm text-rose-100">
          Pagina nu a putut fi randată.
        </div>
      ) : null}
    </div>
  );
}

export default function RevistaClient({ magazineIssues }: RevistaClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pdfDocument, setPdfDocument] = useState<PDFDocumentProxy | null>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [mobilePage, setMobilePage] = useState(1);
  const [desktopSpreadStart, setDesktopSpreadStart] = useState(1);
  const swipeStartX = useRef<number | null>(null);
  const desktopBookRef = useRef<HTMLDivElement | null>(null);
  const desktopSwapTimeoutRef = useRef<number | null>(null);
  const desktopResetTimeoutRef = useRef<number | null>(null);
  const [isDesktopFlipping, setIsDesktopFlipping] = useState(false);
  const [desktopFlipDirection, setDesktopFlipDirection] = useState<
    "next" | "prev" | null
  >(null);

  const issuesForDisplay = useMemo(() => {
    return magazineIssues.filter((issue) => issue.id.trim().length > 0);
  }, [magazineIssues]);

  const selected = useMemo(() => {
    if (issuesForDisplay.length === 0) {
      return null;
    }

    const issueId = searchParams.get("issue") ?? "";

    return (
      issuesForDisplay.find((item) => item.id === issueId) ?? issuesForDisplay[0]
    );
  }, [issuesForDisplay, searchParams]);

  const viewerIssue = useMemo(() => {
    if (selected && hasValidPdfUrl(selected.pdfUrl)) {
      return selected;
    }

    return null;
  }, [selected]);

  const activePdfUrl = viewerIssue?.pdfUrl ?? "";
  const pageCount = pdfDocument?.numPages ?? 0;
  const resolvedMobilePage =
    pageCount > 0 ? Math.min(Math.max(mobilePage, 1), pageCount) : 1;
  const resolvedDesktopSpreadStart =
    pageCount > 0
      ? Math.min(Math.max(desktopSpreadStart, 1), Math.max(1, pageCount - 1))
      : 1;

  const desktopLeftPage = pageCount > 0 ? resolvedDesktopSpreadStart : null;
  const desktopRightPage =
    pageCount > 0 && resolvedDesktopSpreadStart + 1 <= pageCount
      ? resolvedDesktopSpreadStart + 1
      : null;

  const canGoDesktopPrev = resolvedDesktopSpreadStart > 1;
  const canGoDesktopNext = resolvedDesktopSpreadStart + 2 <= pageCount;
  const canGoMobilePrev = resolvedMobilePage > 1;
  const canGoMobileNext = resolvedMobilePage < pageCount;

  const clearDesktopFlipTimers = useCallback(() => {
    if (desktopSwapTimeoutRef.current !== null) {
      window.clearTimeout(desktopSwapTimeoutRef.current);
      desktopSwapTimeoutRef.current = null;
    }

    if (desktopResetTimeoutRef.current !== null) {
      window.clearTimeout(desktopResetTimeoutRef.current);
      desktopResetTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    let isActive = true;
    let loadedDocument: PDFDocumentProxy | null = null;

    clearDesktopFlipTimers();

    Promise.resolve().then(() => {
      if (!isActive) {
        return;
      }

      setMobilePage(1);
      setDesktopSpreadStart(1);
      setIsDesktopFlipping(false);
      setDesktopFlipDirection(null);
    });

    if (!hasValidPdfUrl(activePdfUrl)) {
      Promise.resolve().then(() => {
        if (!isActive) {
          return;
        }

        setPdfDocument(null);
        setPdfError("Nu este disponibil niciun PDF pentru această ediție.");
        setIsPdfLoading(false);
      });

      return () => {
        isActive = false;
        destroyPdfDocument(loadedDocument);
      };
    }

    ensurePdfWorker();

    Promise.resolve().then(() => {
      if (!isActive) {
        return;
      }

      setIsPdfLoading(true);
      setPdfError(null);
      setPdfDocument(null);
    });

    const loadingTask = getDocument({ url: activePdfUrl });

    loadingTask.promise
      .then((documentProxy) => {
        if (!isActive) {
          destroyPdfDocument(documentProxy);
          return;
        }

        loadedDocument = documentProxy;
        setPdfDocument(documentProxy);
      })
      .catch(() => {
        if (!isActive) {
          return;
        }

        setPdfError(
          "PDF-ul nu a putut fi încărcat. Poți folosi butonul de deschidere externă."
        );
      })
      .finally(() => {
        if (!isActive) {
          return;
        }

        setIsPdfLoading(false);
      });

    return () => {
      isActive = false;

      try {
        loadingTask.destroy();
      } catch {
        // noop
      }

      destroyPdfDocument(loadedDocument);
    };
  }, [activePdfUrl, clearDesktopFlipTimers]);

  useEffect(() => {
    return () => {
      clearDesktopFlipTimers();
    };
  }, [clearDesktopFlipTimers]);

  const animateDesktopSpread = useCallback((direction: "next" | "prev") => {
    const element = desktopBookRef.current;

    if (!element || typeof element.animate !== "function") {
      return;
    }

    const rotation = direction === "next" ? "-10deg" : "10deg";

    element.animate(
      [
        {
          transform: "perspective(2400px) rotateY(0deg) scale(1)",
          filter: "brightness(1)",
        },
        {
          transform: `perspective(2400px) rotateY(${rotation}) scale(0.992)`,
          filter: "brightness(0.93)",
        },
        {
          transform: "perspective(2400px) rotateY(0deg) scale(1)",
          filter: "brightness(1)",
        },
      ],
      {
        duration: DESKTOP_FLIP_TOTAL_MS,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      }
    );
  }, []);

  const shiftDesktopSpread = useCallback(
    (direction: "next" | "prev") => {
      setDesktopSpreadStart((previous) => {
        const normalizedPrevious =
          pageCount > 0
            ? Math.min(Math.max(previous, 1), Math.max(1, pageCount - 1))
            : 1;

        if (direction === "next") {
          return Math.min(Math.max(1, pageCount - 1), normalizedPrevious + 2);
        }

        return Math.max(1, normalizedPrevious - 2);
      });
    },
    [pageCount]
  );

  const triggerDesktopFlip = useCallback(
    (direction: "next" | "prev") => {
      if (isDesktopFlipping || isPdfLoading || pageCount <= 0) {
        return;
      }

      if (direction === "next" && !canGoDesktopNext) {
        return;
      }

      if (direction === "prev" && !canGoDesktopPrev) {
        return;
      }

      clearDesktopFlipTimers();
      setIsDesktopFlipping(true);
      setDesktopFlipDirection(direction);
      animateDesktopSpread(direction);

      desktopSwapTimeoutRef.current = window.setTimeout(() => {
        desktopSwapTimeoutRef.current = null;
        shiftDesktopSpread(direction);
      }, DESKTOP_FLIP_SWAP_MS);

      desktopResetTimeoutRef.current = window.setTimeout(() => {
        desktopSwapTimeoutRef.current = null;
        desktopResetTimeoutRef.current = null;
        setIsDesktopFlipping(false);
        setDesktopFlipDirection(null);
      }, DESKTOP_FLIP_TOTAL_MS);
    },
    [
      animateDesktopSpread,
      canGoDesktopNext,
      canGoDesktopPrev,
      clearDesktopFlipTimers,
      isDesktopFlipping,
      isPdfLoading,
      pageCount,
      shiftDesktopSpread,
    ]
  );

  const goDesktopPrev = useCallback(() => {
    triggerDesktopFlip("prev");
  }, [triggerDesktopFlip]);

  const goDesktopNext = useCallback(() => {
    triggerDesktopFlip("next");
  }, [triggerDesktopFlip]);

  const goMobilePrev = useCallback(() => {
    setMobilePage(Math.max(1, resolvedMobilePage - 1));
  }, [resolvedMobilePage]);

  const goMobileNext = useCallback(() => {
    setMobilePage(Math.min(pageCount, resolvedMobilePage + 1));
  }, [pageCount, resolvedMobilePage]);

  const onTouchStart = useCallback((event: TouchEvent<HTMLDivElement>) => {
    swipeStartX.current = event.changedTouches[0]?.clientX ?? null;
  }, []);

  const onTouchEnd = useCallback(
    (event: TouchEvent<HTMLDivElement>) => {
      const startX = swipeStartX.current;
      const endX = event.changedTouches[0]?.clientX;

      swipeStartX.current = null;

      if (startX === null || typeof endX !== "number") {
        return;
      }

      const delta = endX - startX;

      if (delta > 40 && canGoMobilePrev) {
        goMobilePrev();
      }

      if (delta < -40 && canGoMobileNext) {
        goMobileNext();
      }
    },
    [canGoMobileNext, canGoMobilePrev, goMobileNext, goMobilePrev]
  );

  const onIssueChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const nextIssueId = event.target.value;
      router.push(`/revista?issue=${nextIssueId}`, { scroll: false });
    },
    [router]
  );

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden border-border/60 bg-[linear-gradient(145deg,#113535,#0a1f21)] p-4 text-white shadow-lg sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
              <BookOpenText className="h-5 w-5" />
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-white/70">
                Revista digitală
              </p>
              <h2 className="text-lg font-semibold">Revista liceului</h2>
              <p className="mt-1 text-sm text-white/80">
                Citește edițiile revistei direct în pagină, pe lățime maximă pentru o lectură confortabilă.
              </p>
            </div>
          </div>

          {issuesForDisplay.length > 1 ? (
            <label className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-white/75">
              Ediție
              <select
                value={selected?.id ?? issuesForDisplay[0]?.id ?? ""}
                onChange={onIssueChange}
                className="min-w-[240px] rounded-xl border border-border bg-black/35 px-3 py-2 text-sm font-medium normal-case tracking-normal text-white outline-none ring-offset-0 transition focus:border-green-500"
              >
                {issuesForDisplay.map((issue) => (
                  <option key={issue.id} value={issue.id} className="text-black">
                    {issue.title}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      </Card>

      <section>
        <Card className="overflow-hidden border-border/60 bg-[radial-gradient(120%_120%_at_50%_10%,#153d3f_0%,#071719_65%,#041011_100%)] p-0 text-white shadow-[0_22px_60px_rgba(0,0,0,0.45)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
            <div>                <p className="text-xs uppercase tracking-[0.16em] text-white/60">
                  Vizualizator interactiv
                </p>
              <h2 className="text-base font-semibold text-white sm:text-lg">
                {selected?.title || "Revista"}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {hasValidPdfUrl(activePdfUrl) ? (
                <>
                  <a href={activePdfUrl} target="_blank" rel="noreferrer">
                    <Button size="sm" variant="secondary" className="rounded-xl">
                      <ExternalLink className="h-4 w-4" />
                      Deschide PDF
                    </Button>
                  </a>

                  <a href={activePdfUrl} download>
                    <Button size="sm" variant="secondary" className="rounded-xl">
                      <Download className="h-4 w-4" />
                      Descarcă
                    </Button>
                  </a>
                </>
              ) : null}
            </div>
          </div>

          {pdfError ? (
            <div className="flex min-h-[500px] items-center justify-center px-6 py-10 text-center">
              <div className="max-w-md rounded-2xl border border-rose-400/35 bg-rose-950/25 p-5">
                <p className="text-base font-semibold text-rose-100">
                  PDF indisponibil momentan
                </p>
                <p className="mt-2 text-sm text-rose-100/80">{pdfError}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="hidden lg:block px-2 pb-4 pt-3 xl:px-4">
                <div className="mx-auto w-full max-w-none">
                  <div className="mb-5 flex items-center justify-end">
                    <div className="text-sm font-medium text-white/80">
                      {pageCount > 0
                        ? `Pagini ${desktopLeftPage ?? "-"}${desktopRightPage ? `-${desktopRightPage}` : ""} din ${pageCount}`
                        : "Pregătim revista..."}
                    </div>
                  </div>

                  <div
                    ref={desktopBookRef}
                    className="relative overflow-hidden rounded-[30px] border border-white/15 bg-[linear-gradient(180deg,#0f282a_0%,#0a1f21_100%)] p-4 shadow-[0_22px_60px_rgba(0,0,0,0.5)] xl:p-6"
                  >
                    <div className="pointer-events-none absolute inset-y-6 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/20 to-transparent" />

                    {isDesktopFlipping ? (
                      <div className="pointer-events-none absolute inset-y-6 left-1/2 z-20 w-24 -translate-x-1/2 overflow-hidden">
                        <div
                          className={cn(
                            "h-full w-full rounded-full blur-2xl transition-all duration-[520ms]",
                            desktopFlipDirection === "next"
                              ? "translate-x-4 bg-gradient-to-r from-white/0 via-amber-100/60 to-white/0"
                              : "-translate-x-4 bg-gradient-to-r from-white/0 via-green-100/60 to-white/0"
                          )}
                        />
                      </div>
                    ) : null}

                    <div className="grid gap-4 xl:gap-6 lg:grid-cols-2">
                      <div
                        className={cn(
                          "origin-right transition-[transform,opacity,filter] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          isDesktopFlipping && desktopFlipDirection === "next"
                            ? "[transform:perspective(2200px)_rotateY(-24deg)_translateX(-10px)] opacity-85 [filter:brightness(0.92)]"
                            : "",
                          isDesktopFlipping && desktopFlipDirection === "prev"
                            ? "[transform:perspective(2200px)_rotateY(6deg)_translateX(4px)] opacity-95 [filter:brightness(0.98)]"
                            : ""
                        )}
                      >
                        <PdfPageCanvas
                          document={pdfDocument}
                          pageNumber={desktopLeftPage}
                          panelLabel="Pagina stângă"
                          className="min-h-[640px] 2xl:min-h-[760px]"
                        />
                      </div>

                      <div
                        className={cn(
                          "origin-left transition-[transform,opacity,filter] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          isDesktopFlipping && desktopFlipDirection === "next"
                            ? "[transform:perspective(2200px)_rotateY(6deg)_translateX(4px)] opacity-95 [filter:brightness(0.98)]"
                            : "",
                          isDesktopFlipping && desktopFlipDirection === "prev"
                            ? "[transform:perspective(2200px)_rotateY(24deg)_translateX(10px)] opacity-85 [filter:brightness(0.92)]"
                            : ""
                        )}
                      >
                        <PdfPageCanvas
                          document={pdfDocument}
                          pageNumber={desktopRightPage}
                          panelLabel="Pagina dreaptă"
                          className="min-h-[640px] 2xl:min-h-[760px]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-center gap-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="rounded-xl"
                      onClick={goDesktopPrev}
                      disabled={!canGoDesktopPrev || isPdfLoading || isDesktopFlipping}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Spread anterior
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="rounded-xl"
                      onClick={goDesktopNext}
                      disabled={!canGoDesktopNext || isPdfLoading || isDesktopFlipping}
                    >
                      Spread următor
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="lg:hidden p-4 sm:p-6">
                <div className="rounded-xl border border-white/12 bg-black/20 p-3 sm:p-4">
                  <div className="mb-3 flex items-center justify-end gap-2">
                    <span className="text-xs font-semibold text-white/80">
                      {pageCount > 0
                        ? `Pagina ${resolvedMobilePage}/${pageCount}`
                        : "Se încarcă..."}
                    </span>
                  </div>

                  <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                    <PdfPageCanvas
                      document={pdfDocument}
                      pageNumber={pageCount > 0 ? resolvedMobilePage : null}
                      panelLabel="Pagina pentru telefon"
                      className="min-h-[420px]"
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="rounded-xl"
                      onClick={goMobilePrev}
                      disabled={!canGoMobilePrev || isPdfLoading}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Înapoi
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="rounded-xl"
                      onClick={goMobileNext}
                      disabled={!canGoMobileNext || isPdfLoading}
                    >
                      Înainte
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}

          {isPdfLoading ? (
            <div className="border-t border-border px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-white/70 sm:px-6">
              PDF-ul se încarcă și randăm paginile...
            </div>
          ) : null}
        </Card>

        {issuesForDisplay.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Nu există reviste configurate în admin. Adaugă ediții în secțiunea
            Documente → Reviste.
          </p>
        ) : null}

        {selected && !hasValidPdfUrl(selected.pdfUrl) ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Ediția selectată nu are PDF configurat în admin.
          </p>
        ) : null}
      </section>
    </div>
  );
}
