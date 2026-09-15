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
  Award,
  BookOpen,
  BookOpenText,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Palette,
  PenTool,
  Users,
} from "lucide-react";
import {
  GlobalWorkerOptions,
  getDocument,
  type PDFDocumentProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";

import { Badge } from "@/components/ui/badge";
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

export interface MemberInfo {
  name: string;
  detail?: string;
  initials: string;
}

export interface EditorialRoleGroup {
  role: string | null;
  members: MemberInfo[];
}

function parseMember(raw: string): MemberInfo {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([^(]+)(?:\(([^)]+)\))?$/);
  const name = (match ? match[1] : trimmed).trim();
  const detail = match && match[2] ? match[2].trim() : undefined;

  const cleanName = name
    .replace(/^(prof\.|profesor|dr\.|ing\.)\s*/i, "")
    .trim();
  const words = cleanName.split(/\s+/).filter(Boolean);
  let initials = "ED";
  if (words.length >= 2) {
    initials = `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  } else if (words.length === 1 && words[0].length >= 2) {
    initials = words[0].slice(0, 2).toUpperCase();
  }

  return {
    name,
    detail,
    initials,
  };
}

function parseEditorialTeam(rawText: string): EditorialRoleGroup[] {
  if (!rawText || !rawText.trim()) return [];

  const tokens = rawText
    .split(/(?:[\r\n]+|[•|;]+)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  return tokens.map((token) => {
    const colonIndex = token.indexOf(":");
    if (colonIndex !== -1) {
      const role = token.slice(0, colonIndex).trim();
      const membersStr = token.slice(colonIndex + 1).trim();
      const memberTokens = membersStr
        .split(/,(?![^(]*\))/)
        .map((s) => s.trim())
        .filter(Boolean);
      const members =
        memberTokens.length > 0
          ? memberTokens.map(parseMember)
          : [parseMember(membersStr)];
      return { role, members };
    }
    return { role: null, members: [parseMember(token)] };
  });
}

function getRoleCategory(role: string | null) {
  const r = (role || "").toLowerCase();
  if (
    r.includes("coordonator") ||
    r.includes("prof") ||
    r.includes("îndrumat") ||
    r.includes("indrumat")
  ) {
    return {
      category: "coordonatori",
      badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
      icon: GraduationCap,
      accentBorder: "border-emerald-200/70 hover:border-emerald-400",
      avatarBg: "bg-emerald-100 text-emerald-800",
    };
  }
  if (
    r.includes("redactor-șef") ||
    r.includes("redactor sef") ||
    r.includes("sef") ||
    r.includes("șef")
  ) {
    return {
      category: "redactor-sef",
      badgeClass: "bg-amber-50 text-amber-900 border-amber-200/80",
      icon: Award,
      accentBorder: "border-amber-200/70 hover:border-amber-400",
      avatarBg: "bg-amber-100 text-amber-900",
    };
  }
  if (
    r.includes("redac") ||
    r.includes("autor") ||
    r.includes("scriitor") ||
    r.includes("colaborator") ||
    r.includes("elevi")
  ) {
    return {
      category: "redactie",
      badgeClass: "bg-sky-50 text-sky-900 border-sky-200/80",
      icon: PenTool,
      accentBorder: "border-sky-200/70 hover:border-sky-400",
      avatarBg: "bg-sky-100 text-sky-900",
    };
  }
  if (
    r.includes("grafic") ||
    r.includes("tehno") ||
    r.includes("dtp") ||
    r.includes("design") ||
    r.includes("foto")
  ) {
    return {
      category: "grafica",
      badgeClass: "bg-purple-50 text-purple-900 border-purple-200/80",
      icon: Palette,
      accentBorder: "border-purple-200/70 hover:border-purple-400",
      avatarBg: "bg-purple-100 text-purple-900",
    };
  }
  return {
    category: "general",
    badgeClass: "bg-primary/10 text-primary border-primary/20",
    icon: Users,
    accentBorder: "border-border/80 hover:border-primary/40",
    avatarBg: "bg-primary/10 text-primary",
  };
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
        "relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)]",
        className
      )}
      aria-label={panelLabel}
    >
      {isUnavailable ? (
        <div className="px-5 text-center text-sm text-muted-foreground">
          Această pagină nu este disponibilă în acest spread.
        </div>
      ) : (
        <canvas ref={canvasRef} className="mx-auto w-full" />
      )}

      {status === "loading" ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
          <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold tracking-wide text-foreground shadow-xs">
            Se încarcă pagina...
          </span>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="absolute inset-0 flex items-center justify-center bg-rose-50/70 px-4 text-center text-sm text-rose-800">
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
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const editionDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        editionDropdownRef.current &&
        !editionDropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDropdownOpen]);

  const issuesForDisplay = useMemo(() => {
    return [...magazineIssues]
      .filter((issue) => issue.id.trim().length > 0)
      .sort((a, b) => {
        const getYearOrOrder = (issue: MagazineIssue) => {
          const combined = `${issue.schoolYear || ""} ${issue.title || ""}`;
          const matches = combined.match(/\b(19\d\d|20\d\d)\b/g);
          if (matches && matches.length > 0) {
            return Math.max(...matches.map(Number));
          }
          const idMatch = issue.id.match(/\d{10,}/);
          if (idMatch) {
            return Number(idMatch[0].slice(0, 10));
          }
          return 0;
        };
        return getYearOrOrder(b) - getYearOrOrder(a);
      });
  }, [magazineIssues]);

  const selected = useMemo(() => {
    if (issuesForDisplay.length === 0) {
      return null;
    }

    const issueId = searchParams.get("issue") ?? "";
    if (issueId) {
      const matched = issuesForDisplay.find((item) => item.id === issueId);
      if (matched) return matched;
    }

    return issuesForDisplay[0];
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

  const viewerSectionRef = useRef<HTMLDivElement | null>(null);

  const handleSelectIssue = useCallback(
    (issueId: string) => {
      router.push(`/revista?issue=${issueId}`, { scroll: false });
      viewerSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [router]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        if (canGoDesktopPrev) goDesktopPrev();
        else if (canGoMobilePrev) goMobilePrev();
      } else if (e.key === "ArrowRight") {
        if (canGoDesktopNext) goDesktopNext();
        else if (canGoMobileNext) goMobileNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    canGoDesktopNext,
    canGoDesktopPrev,
    canGoMobileNext,
    canGoMobilePrev,
    goDesktopNext,
    goDesktopPrev,
    goMobileNext,
    goMobilePrev,
  ]);

  return (
    <div className="space-y-8">
      {/* Top Banner / Hero Card */}
      <Card className="relative z-30 overflow-visible border border-border bg-white p-5 text-foreground shadow-xs sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
              <BookOpenText className="h-6 w-6" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Publicație Școlară
                </span>
                {selected?.schoolYear && (
                  <Badge variant="outline" className="text-xs font-medium border-border">
                    An școlar {selected.schoolYear}
                  </Badge>
                )}
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Revista Liceului Teoretic „Ion Cantacuzino”
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Spațiu de creație literară, jurnalism școlar, cercetare științifică și promovare a performanțelor elevilor și profesorilor noștri.
              </p>
            </div>
          </div>

          {/* Custom Edition Selector Dropdown */}
          <div
            ref={editionDropdownRef}
            className="relative z-40 w-full sm:w-[320px] lg:w-[340px] shrink-0"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Selectează Ediția
              </span>
              {issuesForDisplay.length > 1 && (
                <span className="text-[11px] font-medium text-muted-foreground">
                  {issuesForDisplay.length} numere
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-expanded={isDropdownOpen}
              className={cn(
                "w-full flex items-center justify-between gap-3 rounded-xl border bg-white px-3.5 py-2.5 text-left shadow-2xs transition-all cursor-pointer",
                isDropdownOpen
                  ? "border-slate-400 ring-2 ring-slate-100 shadow-sm"
                  : "border-border hover:border-slate-300 hover:bg-slate-50/50"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {selected?.title || "Alege o ediție..."}
                  </p>
                  {selected?.schoolYear && (
                    <p className="text-[11px] font-medium text-muted-foreground truncate">
                      An școlar {selected.schoolYear}
                    </p>
                  )}
                </div>
              </div>

              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                  isDropdownOpen && "rotate-180 text-foreground"
                )}
              />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-full rounded-xl border border-border bg-white p-1.5 shadow-2xl ring-1 ring-black/10 animate-in fade-in-0 zoom-in-95">
                <div className="max-h-64 overflow-y-auto space-y-1">
                  {issuesForDisplay.map((issue) => {
                    const isSelected = issue.id === selected?.id;
                    return (
                      <button
                        key={issue.id}
                        type="button"
                        onClick={() => {
                          handleSelectIssue(issue.id);
                          setIsDropdownOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                          isSelected
                            ? "bg-slate-100 text-foreground font-semibold"
                            : "text-foreground/80 hover:bg-slate-50 hover:text-foreground"
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BookOpen
                            className={cn(
                              "h-3.5 w-3.5 shrink-0",
                              isSelected
                                ? "text-foreground"
                                : "text-muted-foreground"
                            )}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold">
                              {issue.title}
                            </p>
                            {issue.schoolYear && (
                              <p className="text-[10px] text-muted-foreground truncate">
                                An școlar {issue.schoolYear}
                              </p>
                            )}
                          </div>
                        </div>

                        {isSelected && (
                          <Check className="h-4 w-4 shrink-0 text-foreground" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Interactive 3D Flipbook Reader Section */}
      <section ref={viewerSectionRef} className="scroll-mt-24 space-y-3">
        <Card className="overflow-hidden border border-border bg-white p-0 text-foreground shadow-xs">
          {/* Reader Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/15 px-4 py-4 sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                  Vizualizator Interactiv (Carte cu răsfoire)
                </span>
                {selected?.schoolYear && (
                  <Badge variant="outline" className="text-[10px]">
                    {selected.schoolYear}
                  </Badge>
                )}
              </div>
              <h3 className="text-base font-bold text-foreground sm:text-lg">
                {selected?.title || "Revista Liceului"}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden sm:inline-block text-xs text-muted-foreground pr-2">
                Taste: ← / → pentru pagini
              </span>
              {hasValidPdfUrl(activePdfUrl) ? (
                <>
                  <a href={activePdfUrl} target="_blank" rel="noreferrer">
                    <Button size="sm" variant="outline" className="rounded-xl gap-1.5 text-xs font-semibold">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Deschide PDF
                    </Button>
                  </a>

                  <a href={activePdfUrl} download>
                    <Button size="sm" variant="outline" className="rounded-xl gap-1.5 text-xs font-semibold">
                      <Download className="h-3.5 w-3.5" />
                      Descarcă
                    </Button>
                  </a>
                </>
              ) : null}
            </div>
          </div>

          {pdfError ? (
            <div className="flex min-h-[460px] items-center justify-center px-6 py-12 text-center">
              <div className="max-w-md rounded-2xl border border-rose-200 bg-rose-50/60 p-6 shadow-xs">
                <p className="text-base font-semibold text-rose-800">
                  PDF indisponibil momentan
                </p>
                <p className="mt-2 text-sm text-rose-700">{pdfError}</p>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop 2-Page Spread View */}
              <div className="hidden lg:block px-3 pb-6 pt-4 xl:px-6">
                <div className="mx-auto w-full max-w-none">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">
                      Răsfoiește făcând clic pe butoanele de navigare sau folosind săgețile de la tastatură.
                    </div>
                    <div className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground shadow-xs">
                      {pageCount > 0
                        ? `Pagini ${desktopLeftPage ?? "-"}${desktopRightPage ? ` - ${desktopRightPage}` : ""} din ${pageCount}`
                        : "Pregătim paginile revistei..."}
                    </div>
                  </div>

                  {/* 3D Flipbook Container with Spine */}
                  <div
                    ref={desktopBookRef}
                    className="relative overflow-hidden rounded-2xl border border-border/70 bg-[#f7f8f6] p-4 shadow-inner xl:p-6"
                  >
                    {/* Spine gutter shadow */}
                    <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-12 -translate-x-1/2 bg-gradient-to-r from-black/6 via-black/2 to-black/6" />
                    <div className="pointer-events-none absolute inset-y-6 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-border to-transparent" />

                    {/* Page flip streak effect */}
                    {isDesktopFlipping ? (
                      <div className="pointer-events-none absolute inset-y-6 left-1/2 z-20 w-32 -translate-x-1/2 overflow-hidden">
                        <div
                          className={cn(
                            "h-full w-full rounded-full blur-2xl transition-all duration-[520ms]",
                            desktopFlipDirection === "next"
                              ? "translate-x-6 bg-gradient-to-r from-white/0 via-amber-200/40 to-white/0"
                              : "-translate-x-6 bg-gradient-to-r from-white/0 via-amber-200/40 to-white/0"
                          )}
                        />
                      </div>
                    ) : null}

                    {/* Left & Right Pages */}
                    <div className="grid gap-4 xl:gap-6 lg:grid-cols-2">
                      <div
                        className={cn(
                          "origin-right transition-[transform,opacity,filter] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          isDesktopFlipping && desktopFlipDirection === "next"
                            ? "[transform:perspective(2200px)_rotateY(-24deg)_translateX(-10px)] opacity-85 [filter:brightness(0.96)]"
                            : "",
                          isDesktopFlipping && desktopFlipDirection === "prev"
                            ? "[transform:perspective(2200px)_rotateY(6deg)_translateX(4px)] opacity-95 [filter:brightness(0.99)]"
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
                            ? "[transform:perspective(2200px)_rotateY(6deg)_translateX(4px)] opacity-95 [filter:brightness(0.99)]"
                            : "",
                          isDesktopFlipping && desktopFlipDirection === "prev"
                            ? "[transform:perspective(2200px)_rotateY(24deg)_translateX(10px)] opacity-85 [filter:brightness(0.96)]"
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

                  {/* Navigation controls */}
                  <div className="mt-5 flex items-center justify-center gap-4">
                    <Button
                      type="button"
                      size="default"
                      variant="outline"
                      className="rounded-xl px-5 font-semibold gap-2 border-border bg-white shadow-xs hover:bg-muted/40"
                      onClick={goDesktopPrev}
                      disabled={!canGoDesktopPrev || isPdfLoading || isDesktopFlipping}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Dă pagina înapoi
                    </Button>

                    <div className="text-xs font-medium text-muted-foreground px-2">
                      {pageCount > 0 ? `${desktopLeftPage}-${desktopRightPage ?? desktopLeftPage} / ${pageCount}` : ""}
                    </div>

                    <Button
                      type="button"
                      size="default"
                      variant="outline"
                      className="rounded-xl px-5 font-semibold gap-2 border-border bg-white shadow-xs hover:bg-muted/40"
                      onClick={goDesktopNext}
                      disabled={!canGoDesktopNext || isPdfLoading || isDesktopFlipping}
                    >
                      Dă pagina înainte
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Mobile Single Page Swipe View */}
              <div className="lg:hidden p-4 sm:p-6">
                <div className="rounded-2xl border border-border bg-[#f7f8f6] p-3.5 sm:p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted-foreground">Glisează cu degetul stânga/dreapta</span>
                    <span className="rounded-full bg-background border border-border px-2.5 py-0.5 text-xs font-semibold text-foreground">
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
                      className="min-h-[440px]"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="flex-1 rounded-xl font-semibold gap-1.5 bg-white border-border"
                      onClick={goMobilePrev}
                      disabled={!canGoMobilePrev || isPdfLoading}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Înapoi
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="flex-1 rounded-xl font-semibold gap-1.5 bg-white border-border"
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
            <div className="border-t border-border px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:px-6">
              PDF-ul se încarcă și paginile sunt randate interactiv...
            </div>
          ) : null}
        </Card>
      </section>

      {/* Editorial Team Section - Simple, Clean, Guaranteed to fit without overflow */}
      {selected && (
        <Card className="overflow-hidden border border-border bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-primary" />
              <h3 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
                Componența Redacției
              </h3>
            </div>

            {selected.schoolYear && (
              <Badge variant="outline" className="text-xs font-medium">
                An școlar {selected.schoolYear}
              </Badge>
            )}
          </div>

          {selected.editorialTeam ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {parseEditorialTeam(selected.editorialTeam).map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border/70 bg-muted/20 p-3.5 space-y-2"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    {item.role || "Echipă"}
                  </p>
                  <ul className="space-y-1 text-sm text-foreground">
                    {item.members.map((member, mIdx) => (
                      <li key={mIdx} className="leading-snug">
                        <span className="font-medium">{member.name}</span>
                        {member.detail && (
                          <span className="ml-1.5 text-xs text-muted-foreground">
                            ({member.detail})
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              Echipa redacțională pentru această ediție este asigurată de elevii și profesorii liceului.
            </p>
          )}

          {hasValidPdfUrl(selected.pdfUrl) && (
            <div className="pt-2 border-t border-border/70 flex flex-wrap items-center gap-3">
              <a href={selected.pdfUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="sm" className="rounded-xl gap-1.5 text-xs font-semibold">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Deschide fișierul original
                </Button>
              </a>
              <a href={selected.pdfUrl} download>
                <Button variant="default" size="sm" className="rounded-xl gap-1.5 text-xs font-semibold shadow-xs">
                  <Download className="h-3.5 w-3.5" />
                  Descarcă PDF ({selected.title})
                </Button>
              </a>
            </div>
          )}
        </Card>
      )}

      {/* All Available Editions Gallery (Clean cards without photos) */}
      <section className="space-y-4 pt-4">
        <div className="flex items-center justify-between gap-3 border-b pb-3">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-foreground">
              Toate Edițiile Revistei
            </h3>
            <p className="text-xs text-muted-foreground">
              Alegeți un număr pentru a-l răsfoi interactiv în cititorul digital sau descărcați numărul în format PDF.
            </p>
          </div>
          <Badge variant="secondary" className="text-xs font-semibold">
            {issuesForDisplay.length} {issuesForDisplay.length === 1 ? "ediție" : "ediții"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {issuesForDisplay.map((issue) => {
            const isCurrentlyActive = selected?.id === issue.id;

            return (
              <Card
                key={issue.id}
                className={cn(
                  "group flex flex-col justify-between overflow-hidden p-5 transition-all duration-200 bg-white border border-border shadow-xs",
                  isCurrentlyActive
                    ? "border-primary ring-2 ring-primary/20 shadow-sm"
                    : "hover:border-primary/50 hover:shadow-xs"
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    {issue.schoolYear ? (
                      <Badge variant="outline" className="text-[11px] font-semibold">
                        An școlar {issue.schoolYear}
                      </Badge>
                    ) : (
                      <span />
                    )}

                    {isCurrentlyActive && (
                      <Badge variant="default" className="text-[10px]">
                        Deschisă în cititor
                      </Badge>
                    )}
                  </div>

                  <h4 className="text-base font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                    {issue.title}
                  </h4>

                  {issue.description && (
                    <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                      {issue.description}
                    </p>
                  )}

                  {issue.editorialTeam && (
                    <p className="text-[11px] text-muted-foreground/80 line-clamp-2 italic pt-1 border-t border-border/50">
                      {issue.editorialTeam}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-border/70 flex items-center justify-between gap-2">
                  <Button
                    type="button"
                    variant={isCurrentlyActive ? "default" : "outline"}
                    size="sm"
                    className="flex-1 rounded-xl text-xs font-semibold gap-1.5"
                    onClick={() => handleSelectIssue(issue.id)}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    {isCurrentlyActive ? "Răsfoiește acum" : "Deschide ediția"}
                  </Button>

                  {hasValidPdfUrl(issue.pdfUrl) && (
                    <a href={issue.pdfUrl} download title="Descarcă PDF">
                      <Button variant="outline" size="sm" className="rounded-xl px-2.5">
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
