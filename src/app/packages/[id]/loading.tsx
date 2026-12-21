import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function PackageDetailLoading() {
  return (
    <main className="bg-white" aria-hidden>
      <section className="bg-cream">
        <Container className="pb-10 pt-10 lg:pt-14">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-8 h-4 w-32" />
          <Skeleton className="mt-3 h-14 w-[32rem] max-w-full" />
          <Skeleton className="mt-6 h-5 w-80 max-w-full" />
        </Container>
      </section>
      <Container className="grid items-start gap-10 pb-24 pt-10 lg:grid-cols-[1fr_380px] lg:pt-14">
        <div>
          <Skeleton className="aspect-[4/3] w-full" />
          <Skeleton className="mt-12 h-9 w-64" />
          <Skeleton className="mt-5 h-24 w-full" />
          <Skeleton className="mt-10 h-9 w-48" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </div>
        <Skeleton className="hidden h-96 w-full lg:block" />
      </Container>
    </main>
  );
}
