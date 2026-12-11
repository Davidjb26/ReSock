import Link from "next/link";
import { ArrowLeft, Compass, Leaf, PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[62vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
        <PackageSearch className="h-7 w-7" />
      </span>
      <p className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
        <Leaf className="h-3 w-3" /> Error 404
      </p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-[-0.04em] text-forest sm:text-5xl">
        Esta página ya no está disponible
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-500">
        Puede que la publicación se haya retirado o que el enlace sea
        incorrecto. El excedente perfecto puede estar a un clic de distancia.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
        <Button asChild size="lg">
          <Link href="/marketplace">
            <Compass className="h-4 w-4" /> Explorar marketplace
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" /> Volver al inicio
          </Link>
        </Button>
      </div>
    </div>
  );
}
