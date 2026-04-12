"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function NewsError({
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
    <div className="mx-auto max-w-xl px-4 pb-16 pt-32 text-center sm:pt-40">
      <h2 className="text-2xl font-bold">Noutățile nu pot fi încărcate momentan</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Încearcă din nou în câteva secunde.
      </p>
      <Button className="mt-6" onClick={() => reset()}>
        Reîncarcă
      </Button>
    </div>
  );
}
