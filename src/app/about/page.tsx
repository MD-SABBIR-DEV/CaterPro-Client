import {
  ArrowRight,
  ChefHat,
  HeartHandshake,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { PartnerCta } from "@/components/shared/partner-cta";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { images } from "@/lib/images";
import { getPlatformCounts } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "About Us — CaterPro",
  description:
    "CaterPro connects hosts across Bangladesh with verified local caterers — full menus, transparent per-person pricing and bookings managed in one place.",
};

const values = [
  {
    icon: ChefHat,
    title: "Food first, always",
    text: "Generous portions, honest recipes and kitchens we would happily feed our own families from.",
  },
  {
    icon: ReceiptText,
    title: "Honest pricing",
    text: "One per-person price, shown before you book. The total is simple maths, never a surprise bill.",
  },
  {
    icon: ShieldCheck,
    title: "Verified partners",
    text: "Partner kitchens are reviewed and authorised by our admin team before they can accept bookings.",
  },
  {
    icon: HeartHandshake,
    title: "Hosts, not tickets",
    text: "A wedding or a family lunch is personal. We treat every booking like it is our own event.",
  },
];

export default async function AboutPage() {
  const counts = await getPlatformCounts();

  // Real counts from the API; platform facts fill in when it is down.
  const stats: { value: number; label: string }[] = [];
  if (counts.packages > 0)
    stats.push({ value: counts.packages, label: "Packages ready to book" });
  if (counts.categories > 0)
    stats.push({ value: counts.categories, label: "Occasion categories" });
  if (counts.featured > 0)
    stats.push({ value: counts.featured, label: "Featured partner spreads" });
  stats.push({ value: 5, label: "Course types on every menu" });
  if (stats.length < 4)
    stats.push({ value: 4, label: "Simple steps to book" });

  return (
    <main>
      {/* Hero / story intro */}
      <section className="relative overflow-hidden bg-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full border-[36px] border-gold/10"
        />
        <Container className="relative grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-2 lg:py-24">
          <Reveal>
            <p className="eyebrow">About CaterPro</p>
            <h1 className="mt-4 font-heading text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[1.05] tracking-tight text-charcoal">
              Great catering,{" "}
              <em className="italic text-maroon">without the guesswork.</em>
            </h1>
            <div className="hairline mt-7" aria-hidden />
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-charcoal/75">
              CaterPro was built in Dhaka for one simple reason: booking a
              caterer should not mean phone tag, vague menus and prices that
              change on the day. We bring trusted local kitchens online with
              full menus and honest per-person pricing.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href="/packages">
                  Explore Catering Services
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/contact">Contact Us</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[12px] shadow-lift sm:aspect-square">
              <Image
                src={images.aboutKitchen}
                alt="Fresh dishes being prepared in a busy kitchen"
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
            <div className="absolute -bottom-6 left-6 hidden w-48 rotate-[-3deg] overflow-hidden rounded-[12px] shadow-lift ring-4 ring-cream sm:block lg:w-56">
              <div className="relative aspect-[4/3]">
                <Image
                  src={images.aboutPlating}
                  alt="A chef carefully plating a dish"
                  fill
                  sizes="224px"
                  className="object-cover"
                />
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Real stats */}
      <section className="border-y border-gold/30 bg-white py-14" aria-label="CaterPro in numbers">
        <Container>
          <Stagger className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.slice(0, 4).map((stat) => (
              <StaggerItem key={stat.label}>
                <div className="text-center">
                  <CountUp
                    value={stat.value}
                    className="font-heading text-5xl font-semibold text-maroon"
                  />
                  <div className="hairline mx-auto mt-3" aria-hidden />
                  <p className="mt-3 text-sm font-semibold text-charcoal/70">
                    {stat.label}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Mission */}
      <section className="bg-white py-24">
        <Container>
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">Our mission</p>
            <blockquote className="mt-6 font-heading text-[clamp(1.75rem,4vw,2.75rem)] font-medium italic leading-snug tracking-tight text-charcoal">
              “To make every celebration in Bangladesh deliciously easy to
              host — and every good kitchen easy to book.”
            </blockquote>
            <div className="hairline mx-auto mt-8" aria-hidden />
            <p className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-charcoal/75">
              Hosts compare full menus and prices in minutes. Catering
              partners receive clear booking requests — date, venue, guests —
              and manage preparation in one dashboard. Reviews only come from
              completed events, so trust is earned on real plates, not
              promises.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* Values */}
      <section className="bg-cream py-24" aria-labelledby="values-heading">
        <Container>
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="What we stand for"
              title="Our Values"
              description="Four promises behind every package on CaterPro."
            />
          </Reveal>
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <StaggerItem key={value.title} className="h-full">
                <article className="group h-full rounded-[12px] bg-white p-7 shadow-soft ring-1 ring-border/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-maroon transition-colors duration-300 group-hover:bg-maroon group-hover:text-cream">
                    <value.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-heading text-xl font-semibold text-charcoal">
                    {value.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-charcoal/70">
                    {value.text}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      <PartnerCta />
    </main>
  );
}
