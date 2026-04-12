import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] w-full max-w-xl flex-col items-center justify-center px-4 pt-32 text-center sm:pt-40">
      <p className="rounded-full bg-accent px-3 py-1 text-xs font-semibold">404</p>
      <h1 className="mt-4 text-3xl font-bold">Pagina nu a fost gasita</h1>
      <p className="mt-3 text-muted-foreground">
        Linkul poate fi invalid sau pagina a fost mutata.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Inapoi la pagina principala</Link>
      </Button>
    </div>
  );
}
