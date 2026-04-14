"use client";

import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const INITIAL_FORM_STATE: FormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactMessageForm() {
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/contact/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? "Nu am putut trimite mesajul.");
      }

      setFormState(INITIAL_FORM_STATE);
      setSuccessMessage("Mesaj trimis cu succes. Vă răspundem cât mai curând.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "A apărut o eroare la trimitere.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
      <Input
        name="name"
        value={formState.name}
        onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
        placeholder="Nume complet"
        required
      />
      <Input
        name="email"
        type="email"
        value={formState.email}
        onChange={(event) => setFormState((current) => ({ ...current, email: event.target.value }))}
        placeholder="Adresă de email"
        required
      />
      <Input
        name="subject"
        value={formState.subject}
        onChange={(event) =>
          setFormState((current) => ({ ...current, subject: event.target.value }))
        }
        placeholder="Subiect"
        required
      />
      <textarea
        name="message"
        value={formState.message}
        onChange={(event) =>
          setFormState((current) => ({ ...current, message: event.target.value }))
        }
        placeholder="Mesaj"
        className="min-h-32 w-full rounded-xl border border-border bg-muted/50 p-4 text-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        required
      />

      <div className="pt-2">
        <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
          {isSubmitting ? "Se trimite..." : "Trimite mesaj"}
        </Button>
      </div>

      {successMessage ? (
        <p className="text-sm text-emerald-600 dark:text-emerald-300">{successMessage}</p>
      ) : null}
      {errorMessage ? <p className="text-sm text-red-600 dark:text-red-300">{errorMessage}</p> : null}
    </form>
  );
}
