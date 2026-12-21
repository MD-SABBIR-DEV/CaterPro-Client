import { Quote } from "lucide-react";
import Image from "next/image";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Stars } from "@/components/ui/stars";
import { getLatestReviews } from "@/lib/public-api";
import { initials } from "@/lib/utils";

/**
 * Latest reviews from completed bookings (GET /reviews/latest).
 * Hides gracefully when there are none yet — no fake testimonials.
 */
export async function Testimonials() {
  const reviews = await getLatestReviews(6);
  if (reviews.length === 0) return null;

  return (
    <section className="bg-white py-24" aria-labelledby="reviews-heading">
      <Container>
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="From real events"
            title="Guests Who Became Regulars"
            description="Every review below comes from a completed CaterPro booking."
          />
        </Reveal>

        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => {
            const name = review.customer?.name ?? "CaterPro customer";
            return (
              <StaggerItem key={review._id} className="h-full">
                <figure className="flex h-full flex-col rounded-[12px] bg-cream p-7 shadow-soft ring-1 ring-border/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                  <Quote
                    className="h-8 w-8 fill-gold/20 text-gold"
                    aria-hidden
                  />
                  <Stars rating={review.rating} className="mt-4" />
                  <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-charcoal/85">
                    “{review.comment}”
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-border/80 pt-5">
                    {review.customer?.image ? (
                      <Image
                        src={review.customer.image}
                        alt={name}
                        width={44}
                        height={44}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-maroon font-heading text-sm font-semibold text-cream"
                      >
                        {initials(name)}
                      </span>
                    )}
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate text-sm font-bold text-charcoal">
                        {name}
                      </span>
                      {review.packageName ? (
                        <span className="block truncate text-xs font-medium text-gold-dark">
                          {review.packageName}
                        </span>
                      ) : null}
                    </span>
                  </figcaption>
                </figure>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </section>
  );
}

export function TestimonialsSkeleton() {
  return (
    <section className="bg-white py-24" aria-hidden>
      <Container>
        <div className="mx-auto h-4 w-40 animate-pulse rounded bg-maroon/10" />
        <div className="mx-auto mt-4 h-12 w-96 max-w-full animate-pulse rounded-[12px] bg-maroon/10" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-[12px] bg-maroon/10"
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
