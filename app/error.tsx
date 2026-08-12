"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center px-4 pt-32 text-center sm:pt-40">
      <h2 className="text-2xl font-bold">A apărut o eroare neașteptată</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Te rugăm să încerci din nou. Dacă problema persistă, contactează administratorul.
      </p>
      <Button className="mt-6" onClick={() => reset()}>
        Încearcă din nou
      </Button>
    </div>
  );
}
