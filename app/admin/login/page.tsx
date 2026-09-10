"use client";

import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  QrCode,
  ShieldCheck,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function formatRemainingTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) {
    return `${secs} secunde`;
  }
  return `${mins}m ${secs.toString().padStart(2, "0")}s`;
}

interface SetupData {
  secret: string;
  qrCodeDataUrl: string;
  otpauthUri: string;
  setupToken: string;
}

export default function AdminLoginPage() {
  const router = useRouter();

  // Login form state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [totpRequired, setTotpRequired] = useState(false);

  // Setup screen state (only for first-time login)
  const [step, setStep] = useState<"login" | "setup">("login");
  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [confirmationCode, setConfirmationCode] = useState("");
  const [copiedSecret, setCopiedSecret] = useState(false);

  // General state
  const [isLocked, setIsLocked] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check initial account lockout and 2FA status
  useEffect(() => {
    // If on GitHub Pages, forward directly to /admin preview
    if (typeof window !== "undefined" && window.location.hostname.endsWith("github.io")) {
      router.replace("/admin");
      return;
    }

    let active = true;

    async function checkStatus() {
      try {
        const response = await fetch("/api/admin/login", { cache: "no-store" });
        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as {
          totpRequired?: boolean;
          isSetupRequired?: boolean;
          isLocked?: boolean;
          remainingSeconds?: number;
        };

        if (active) {
          if (data.totpRequired) {
            setTotpRequired(true);
          }
          if (data.isLocked && typeof data.remainingSeconds === "number") {
            setIsLocked(true);
            setRemainingSeconds(data.remainingSeconds);
          }
        }
      } catch {
        // Ignore network errors on pre-check
      }
    }

    void checkStatus();

    return () => {
      active = false;
    };
  }, []);

  // Live countdown timer when locked
  useEffect(() => {
    if (!isLocked || remainingSeconds <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsLocked(false);
          setError(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLocked, remainingSeconds]);

  // Handle standard login submission
  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isLocked) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "login",
          username,
          password,
          ...(totpRequired || totpCode.trim().length > 0 ? { totpCode: totpCode.trim() } : {}),
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        totpRequired?: boolean;
        isSetupRequired?: boolean;
        setup?: SetupData;
        isLocked?: boolean;
        remainingSeconds?: number;
      };

      if (!response.ok) {
        if (payload.totpRequired) {
          setTotpRequired(true);
        }

        if (payload.isLocked && typeof payload.remainingSeconds === "number") {
          setIsLocked(true);
          setRemainingSeconds(payload.remainingSeconds);
        }

        throw new Error(payload.error ?? "Autentificare eșuată.");
      }

      // First-time 2FA setup required
      if (payload.isSetupRequired && payload.setup) {
        setSetupData(payload.setup);
        setStep("setup");
        setIsSubmitting(false);
        return;
      }

      // Successful login
      router.replace("/admin");
      router.refresh();
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : "Eroare necunoscută.";
      setError(message);
      setIsSubmitting(false);
    }
  };

  // Handle 2FA first-time setup confirmation
  const handleSetupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!setupData || isLocked) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "confirm-setup",
          setupToken: setupData.setupToken,
          totpCode: confirmationCode.trim(),
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        isLocked?: boolean;
        remainingSeconds?: number;
      };

      if (!response.ok) {
        if (payload.isLocked && typeof payload.remainingSeconds === "number") {
          setIsLocked(true);
          setRemainingSeconds(payload.remainingSeconds);
        }

        throw new Error(payload.error ?? "Codul introdus este incorect.");
      }

      // Setup complete & session created -> proceed to admin
      router.replace("/admin");
      router.refresh();
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : "Eroare la confirmarea codului.";
      setError(message);
      setIsSubmitting(false);
    }
  };

  const copySecretToClipboard = async () => {
    if (!setupData?.secret) {
      return;
    }

    try {
      await navigator.clipboard.writeText(setupData.secret);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2500);
    } catch {
      // Fallback if clipboard API fails
    }
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-lg items-center px-4 pb-12 pt-28">
      <Card className="w-full border-border/70 p-6 shadow-xl sm:p-8">
        {step === "login" ? (
          <>
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-green-700/10 text-green-800 dark:bg-green-700/20 dark:text-green-500">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Panou Administrator</h1>
                <p className="text-xs font-medium text-muted-foreground">
                  Liceul Teoretic „Ion Cantacuzino”
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              Introduceți credențialele oficiale pentru a accesa zona de administrare protejată.
            </p>

            {isLocked && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-400">
                <Clock className="mt-0.5 size-5 shrink-0" />
                <div className="flex-1">
                  <p className="font-semibold">Cont blocat temporar</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    Din motive de securitate, contul a fost blocat în urma mai multor încercări eșuate.
                    Reîncercați în <strong className="font-mono">{formatRemainingTime(remainingSeconds)}</strong>.
                  </p>
                </div>
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={handleLoginSubmit}>
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="flex items-center gap-1.5 font-medium text-foreground">
                  <User className="size-3.5 text-muted-foreground" />
                  Utilizator
                </span>
                <Input
                  autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  disabled={isLocked || isSubmitting}
                  placeholder="ex: admin"
                  required
                  className="h-10 rounded-xl"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm">
                <span className="flex items-center gap-1.5 font-medium text-foreground">
                  <Lock className="size-3.5 text-muted-foreground" />
                  Parolă
                </span>
                <div className="relative flex items-center">
                  <Input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={isLocked || isSubmitting}
                    placeholder="••••••••••••"
                    required
                    className="h-10 rounded-xl pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLocked || isSubmitting}
                    aria-label={showPassword ? "Ascunde parola" : "Afișează parola"}
                    className="absolute right-3 text-muted-foreground transition-colors hover:text-foreground focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </label>

              {totpRequired && (
                <label className="flex flex-col gap-1.5 rounded-xl border border-green-700/20 bg-green-800/5 p-3.5 text-sm dark:bg-green-700/10">
                  <span className="flex items-center justify-between font-semibold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <KeyRound className="size-4 text-green-700 dark:text-green-500" />
                      Cod de Securitate 2FA
                    </span>
                    <span className="text-[11px] font-normal uppercase tracking-wider text-muted-foreground">
                      6 cifre
                    </span>
                  </span>
                  <Input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={totpCode}
                    onChange={(event) => setTotpCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    disabled={isLocked || isSubmitting}
                    placeholder="000000"
                    required
                    autoFocus
                    className="h-11 rounded-xl text-center font-mono text-xl tracking-[0.35em] text-foreground shadow-sm"
                  />
                  <span className="text-xs text-muted-foreground">
                    Deschideți aplicația de autentificare (Google Authenticator, Apple Passwords etc.) pentru cod.
                  </span>
                </label>
              )}

              <Button
                type="submit"
                className="mt-2 h-11 w-full rounded-xl bg-green-800 font-semibold text-white shadow-md transition-all hover:bg-green-900 active:scale-[0.99] dark:bg-green-700 dark:hover:bg-green-600"
                disabled={isLocked || isSubmitting}
              >
                {isSubmitting ? "Se verifică..." : totpRequired ? "Verificare & Conectare" : "Conectare"}
              </Button>

              <div className="mt-3 text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => router.push("/admin")}
                  className="w-full text-xs text-muted-foreground hover:text-foreground"
                >
                  Accesează panoul în modul previzualizare (fără parolă)
                </Button>
              </div>
            </form>
          </>
        ) : (
          // ==================================================================
          // FIRST-TIME 2FA SETUP SCREEN
          // ==================================================================
          <div>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setStep("login");
                  setError(null);
                }}
                className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="size-3.5" />
                Înapoi
              </button>
              <span className="inline-flex items-center gap-1 rounded-full bg-green-800/10 px-2.5 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-700/20 dark:text-green-400">
                <ShieldCheck className="size-3.5" />
                Prima conectare
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-green-700/10 text-green-800 dark:bg-green-700/20 dark:text-green-500">
                <QrCode className="size-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">Configurare Securitate 2FA</h1>
                <p className="text-xs text-muted-foreground">
                  Autentificare în doi factori (TOTP)
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Pentru securitatea maximă a datelor școlii, activați protecția 2FA. Scanați codul QR de mai jos cu orice aplicație de autentificare compatibilă.
            </p>

            {/* QR Code Container */}
            {setupData && (
              <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-border bg-slate-50 p-4 dark:bg-slate-900/60">
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={setupData.qrCodeDataUrl}
                    alt="Cod QR pentru configurare 2FA"
                    width={200}
                    height={200}
                    className="block size-48 object-contain"
                  />
                </div>

                {/* Secret Key with 1-click Copy */}
                <div className="mt-4 w-full">
                  <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                    <span>Cheie secretă manuală:</span>
                    <button
                      type="button"
                      onClick={copySecretToClipboard}
                      className="inline-flex items-center gap-1 font-semibold text-green-800 hover:underline dark:text-green-400"
                    >
                      {copiedSecret ? (
                        <>
                          <Check className="size-3 text-green-600" />
                          Copiat!
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" />
                          Copiază cheia
                        </>
                      )}
                    </button>
                  </div>
                  <div className="mt-1 flex items-center justify-center rounded-lg bg-background px-2.5 py-1.5 font-mono text-xs font-semibold tracking-wider text-foreground border border-border">
                    {setupData.secret.match(/.{1,4}/g)?.join(" ") ?? setupData.secret}
                  </div>
                </div>
              </div>
            )}

            {/* Step-by-step guidance */}
            <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
              <p>
                <strong>1.</strong> Deschideți Google Authenticator, Apple Passwords, Microsoft Authenticator sau 1Password.
              </p>
              <p>
                <strong>2.</strong> Scanați codul QR de mai sus sau adăugați cheia manuală.
              </p>
              <p>
                <strong>3.</strong> Introduceți codul de 6 cifre generat pentru a confirma asocierea:
              </p>
            </div>

            {/* Confirmation Form */}
            <form className="mt-4 space-y-4" onSubmit={handleSetupSubmit}>
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="size-4 text-green-700 dark:text-green-500" />
                    Cod de confirmare din aplicație
                  </span>
                  <span className="text-[11px] font-normal uppercase tracking-wider text-muted-foreground">
                    6 cifre
                  </span>
                </span>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={confirmationCode}
                  onChange={(event) =>
                    setConfirmationCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  disabled={isLocked || isSubmitting}
                  placeholder="000000"
                  required
                  autoFocus
                  className="h-11 rounded-xl text-center font-mono text-xl tracking-[0.35em] text-foreground shadow-sm"
                />
              </label>

              <Button
                type="submit"
                className="h-11 w-full rounded-xl bg-green-800 font-semibold text-white shadow-md transition-all hover:bg-green-900 active:scale-[0.99] dark:bg-green-700 dark:hover:bg-green-600"
                disabled={confirmationCode.length !== 6 || isLocked || isSubmitting}
              >
                {isSubmitting ? "Se confirmă..." : "Confirmă & Activează 2FA"}
              </Button>
            </form>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-600 dark:text-red-400">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p className="flex-1 text-xs leading-relaxed">{error}</p>
          </div>
        )}

        <div className="mt-6 border-t border-border/50 pt-4 text-center">
          <p className="text-[11px] text-muted-foreground">
            Protecție activă împotriva atacurilor de tip forță brută · Sesiuni securizate criptografic
          </p>
        </div>
      </Card>
    </div>
  );
}
