import { Container } from "@/components/ui/container";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="bg-cream py-24" aria-label="Loading page">
      <Container>
        <div className="max-w-2xl">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-5 h-12 w-full max-w-xl" />
          <Skeleton className="mt-3 h-12 w-2/3 max-w-md" />
          <Skeleton className="mt-6 h-4 w-full max-w-lg" />
          <Skeleton className="mt-2 h-4 w-3/4 max-w-md" />
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </Container>
    </main>
  );
}
