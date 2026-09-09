"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Clock, Mail, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

const INITIAL_FORM_STATE: FormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function validateSingleField(field: keyof FormState, value: string): string | undefined {
  const trimmed = value.trim();
  switch (field) {
    case "name":
      if (!trimmed) return "Vă rugăm să introduceți numele complet.";
      if (trimmed.length < 3) return "Numele trebuie să aibă cel puțin 3 caractere.";
      return undefined;
    case "email":
      if (!trimmed) return "Vă rugăm să introduceți adresa de email.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return "Introduceți o adresă de email validă (ex: nume@exemplu.ro).";
      }
      return undefined;
    case "subject":
      if (!trimmed) return "Vă rugăm să specificați subiectul mesajului.";
      if (trimmed.length < 3) return "Subiectul trebuie să aibă cel puțin 3 caractere.";
      return undefined;
    case "message":
      if (!trimmed) return "Vă rugăm să scrieți mesajul dumneavoastră.";
      if (trimmed.length < 10) return "Mesajul trebuie să aibă cel puțin 10 caractere.";
      return undefined;
  }
}

export default function ContactMessageForm() {
  const router = useRouter();
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showMailtoFallback, setShowMailtoFallback] = useState(false);

  const handleFieldChange = (field: keyof FormState, value: string) => {
    setFormState((current) => ({ ...current, [field]: value }));

    // Instant real-time feedback: validate as the user types
    const fieldError = validateSingleField(field, value);
    setErrors((prev) => ({ ...prev, [field]: fieldError }));
  };

  const handleFieldBlur = (field: keyof FormState) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const fieldError = validateSingleField(field, formState[field]);
    setErrors((prev) => ({ ...prev, [field]: fieldError }));
  };

  const validateAll = (): boolean => {
    const newErrors: FieldErrors = {
      name: validateSingleField("name", formState.name),
      email: validateSingleField("email", formState.email),
      subject: validateSingleField("subject", formState.subject),
      message: validateSingleField("message", formState.message),
    };

    // Clean undefined entries
    const cleanedErrors: FieldErrors = {};
    for (const [k, v] of Object.entries(newErrors)) {
      if (v) cleanedErrors[k as keyof FormState] = v;
    }

    setErrors(cleanedErrors);
    setTouched({ name: true, email: true, subject: true, message: true });
    return Object.keys(cleanedErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setErrorMessage(null);
    setShowMailtoFallback(false);

    if (!validateAll()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      // Handle static deployment environment where API route is not present (404)
      if (response.status === 404) {
        setShowMailtoFallback(true);
        throw new Error(
          "Serviciul automat de mesagerie web nu este disponibil pe această versiune statică. Puteți transmite solicitarea direct prin email printr-un singur clic:"
        );
      }

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? "Nu am putut trimite mesajul. Vă rugăm să reîncercați.");
      }

      setFormState(INITIAL_FORM_STATE);
      setTouched({});
      router.push("/contact/multumim");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "A apărut o eroare la trimiterea mesajului.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const mailtoHref = `mailto:liceulteoreticioncantacuzino@yahoo.com?subject=${encodeURIComponent(
    `[Mesaj Site] ${formState.subject || "Solicitare informații"}`
  )}&body=${encodeURIComponent(
    `Nume: ${formState.name}\nEmail: ${formState.email}\n\nMesaj:\n${formState.message}`
  )}`;

  return (
    <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
      {/* Nume */}
      <div>
        <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-foreground">
          Nume complet <span className="text-red-500">*</span>
        </label>
        <Input
          id="contact-name"
          name="name"
          value={formState.name}
          onChange={(event) => handleFieldChange("name", event.target.value)}
          onBlur={() => handleFieldBlur("name")}
          placeholder="Ex: Ion Popescu"
          aria-invalid={Boolean(errors.name && (touched.name || formState.name.length > 0))}
          aria-describedby={errors.name ? "name-error" : undefined}
          required
        />
        {errors.name && (touched.name || formState.name.length > 0) && (
          <p id="name-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {errors.name}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-foreground">
          Adresă de email <span className="text-red-500">*</span>
        </label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          value={formState.email}
          onChange={(event) => handleFieldChange("email", event.target.value)}
          onBlur={() => handleFieldBlur("email")}
          placeholder="Ex: ion.popescu@exemplu.ro"
          aria-invalid={Boolean(errors.email && (touched.email || formState.email.length > 0))}
          aria-describedby={errors.email ? "email-error" : undefined}
          required
        />
        {errors.email && (touched.email || formState.email.length > 0) && (
          <p id="email-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {errors.email}
          </p>
        )}
      </div>

      {/* Subiect */}
      <div>
        <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-semibold text-foreground">
          Subiect <span className="text-red-500">*</span>
        </label>
        <Input
          id="contact-subject"
          name="subject"
          value={formState.subject}
          onChange={(event) => handleFieldChange("subject", event.target.value)}
          onBlur={() => handleFieldBlur("subject")}
          placeholder="Ex: Solicitare adeverință / Întrebare admitere"
          aria-invalid={Boolean(errors.subject && (touched.subject || formState.subject.length > 0))}
          aria-describedby={errors.subject ? "subject-error" : undefined}
          required
        />
        {errors.subject && (touched.subject || formState.subject.length > 0) && (
          <p id="subject-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {errors.subject}
          </p>
        )}
      </div>

      {/* Mesaj */}
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-foreground">
          Mesaj <span className="text-red-500">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          value={formState.message}
          onChange={(event) => handleFieldChange("message", event.target.value)}
          onBlur={() => handleFieldBlur("message")}
          placeholder="Scrieți aici detaliile mesajului dumneavoastră..."
          aria-invalid={Boolean(errors.message && (touched.message || formState.message.length > 0))}
          aria-describedby={errors.message ? "message-error" : undefined}
          className="w-full rounded-xl border border-input bg-background/50 px-3.5 py-2.5 text-sm text-foreground shadow-sm transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
          required
        />
        {errors.message && (touched.message || formState.message.length > 0) && (
          <p id="message-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {errors.message}
          </p>
        )}
      </div>

      {/* GDPR & Timp raspuns notices */}
      <div className="rounded-xl border border-border bg-muted/30 p-3.5 text-xs text-muted-foreground space-y-2">
        <div className="flex items-start gap-2">
          <ShieldCheck className="size-4 text-primary shrink-0 mt-0.5" />
          <span>
            Datele transmise sunt utilizate exclusiv pentru soluționarea solicitării, conform{" "}
            <Link
              href="/politica-de-confidentialitate"
              className="text-foreground underline hover:text-primary transition-colors"
            >
              Politicii de Confidențialitate (GDPR)
            </Link>
            .
          </span>
        </div>
        <div className="flex items-center gap-2 text-foreground font-medium">
          <Clock className="size-3.5 text-primary shrink-0" />
          <span>Timp estimat de răspuns: 24–48 de ore lucrătoare.</span>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <Button type="submit" className="w-full sm:w-auto px-6 rounded-xl" disabled={isSubmitting}>
          {isSubmitting ? "Se trimite mesajul..." : "Trimite mesaj"}
        </Button>
      </div>

      {/* Error & Fallback display */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="size-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <div className="space-y-3">
              <p>{errorMessage}</p>
              {showMailtoFallback && (
                <Button asChild size="sm" variant="default" className="rounded-xl">
                  <a href={mailtoHref}>
                    <Mail className="mr-1.5 size-3.5" />
                    Trimite direct prin clientul de email
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
