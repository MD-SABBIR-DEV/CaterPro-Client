import { Container } from "@/components/ui/container";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function PackagesLoading() {
  return (
    <main className="bg-white" aria-hidden>
      <section className="bg-cream">
        <Container className="py-16 lg:py-20">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-4 h-14 w-[28rem] max-w-full" />
          <Skeleton className="mt-6 h-6 w-96 max-w-full" />
        </Container>
      </section>
      <Container className="py-14 lg:py-20">
        <div className="grid items-start gap-10 lg:grid-cols-[300px_1fr]">
          <Skeleton className="h-[520px] w-full" />
          <div>
            <Skeleton className="h-5 w-56" />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
