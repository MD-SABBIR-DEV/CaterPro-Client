import {
  ArrowRight,
  ChefHat,
  LayoutGrid,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CountUp, Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { images } from "@/lib/images";
import { getPlatformCounts } from "@/lib/public-api";

function StatChip({
  value,
  label,
  icon,
  className,
}: {
  value: number;
  label: string;
  icon: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`absolute z-10 flex items-center gap-3 rounded-[12px] bg-white/95 px-4 py-3 shadow-lift ring-1 ring-border/60 backdrop-blur-sm ${className ?? ""}`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-maroon">
        {icon}
      </span>
      <span className="leading-tight">
        <CountUp
          value={value}
          className="block font-heading text-2xl font-semibold text-maroon"
        />
        <span className="block text-xs font-semibold text-charcoal/65">
          {label}
        </span>
      </span>
    </div>
  );
}

/**
 * Split hero. Stat chips show REAL counts from the public API
 * (packages / categories) — never invented marketing numbers.
 * When the API is down the chips simply do not render.
 */
export async function Hero() {
  const counts = await getPlatformCounts();

  return (
    <section className="relative overflow-hidden bg-cream">
      {/* Decorative gold ring + maroon wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full border-[40px] border-gold/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-52 bottom-0 h-96 w-96 rounded-full bg-maroon/5 blur-3xl"
      />

      <Container className="relative grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-2 lg:gap-10 lg:py-24">
        <Reveal>
          <p className="eyebrow">Premium catering · Dhaka, Bangladesh</p>
          <h1 className="mt-4 font-heading text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[1.05] tracking-tight text-charcoal">
            Feasts worth{" "}
            <em className="italic text-maroon">remembering</em>, served
            without the stress.
          </h1>
          <div className="hairline mt-7" aria-hidden />
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-charcoal/75">
            Browse full menus with honest per-person pricing from trusted
            local caterers — weddings, corporate lunches and family
            celebrations, booked in minutes and managed in one place.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Button asChild size="lg">
              <Link href="/packages">
                Explore Catering Services
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/register">Become a Catering Partner</Link>
            </Button>
          </div>

          <ul className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-charcoal/75">
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-sage" aria-hidden />
              Admin-verified partners
            </li>
            <li className="flex items-center gap-2">
              <ReceiptText className="h-5 w-5 text-sage" aria-hidden />
              Transparent ৳ / person pricing
            </li>
          </ul>
        </Reveal>

        <Reveal delay={0.15} className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[12px] shadow-lift sm:aspect-[5/5]">
              <Image
                src={images.heroMain}
                alt="A generous catering spread served for guests"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <span
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-maroon/25 via-transparent to-transparent"
              />
            </div>

            {/* Layered collage cards */}
            <div className="absolute -left-4 top-8 hidden w-40 rotate-[-4deg] overflow-hidden rounded-[12px] shadow-lift ring-4 ring-cream sm:block lg:-left-10 lg:w-48">
              <div className="relative aspect-[4/3]">
                <Image
                  src={images.heroWedding}
                  alt="An elegantly set wedding table"
                  fill
                  sizes="192px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute -bottom-6 left-6 hidden w-44 rotate-[3deg] overflow-hidden rounded-[12px] shadow-lift ring-4 ring-cream sm:block lg:w-52">
              <div className="relative aspect-[4/3]">
                <Image
                  src={images.heroGrill}
                  alt="Kebabs grilling over open flame"
                  fill
                  sizes="208px"
                  className="object-cover"
                />
              </div>
            </div>

            {counts.packages > 0 ? (
              <StatChip
                value={counts.packages}
                label="packages to explore"
                icon={<ChefHat className="h-5 w-5" aria-hidden />}
                className="-top-5 right-4 sm:right-8"
              />
            ) : null}
            {counts.categories > 0 ? (
              <StatChip
                value={counts.categories}
                label="occasion categories"
                icon={<LayoutGrid className="h-5 w-5" aria-hidden />}
                className="bottom-10 right-4 sm:bottom-14 sm:right-8"
              />
            ) : null}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export function HeroSkeleton() {
  return (
    <section className="bg-cream" aria-hidden>
      <Container className="grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-2 lg:py-24">
        <div className="space-y-5">
          <div className="h-4 w-48 animate-pulse rounded bg-maroon/10" />
          <div className="h-16 w-full animate-pulse rounded-[12px] bg-maroon/10" />
          <div className="h-16 w-3/4 animate-pulse rounded-[12px] bg-maroon/10" />
          <div className="h-6 w-2/3 animate-pulse rounded bg-maroon/10" />
          <div className="flex gap-4 pt-2">
            <div className="h-12 w-56 animate-pulse rounded-[12px] bg-maroon/15" />
            <div className="h-12 w-56 animate-pulse rounded-[12px] bg-maroon/10" />
          </div>
        </div>
        <div className="aspect-[4/5] w-full animate-pulse rounded-[12px] bg-maroon/10 sm:aspect-square" />
      </Container>
    </section>
  );
}
