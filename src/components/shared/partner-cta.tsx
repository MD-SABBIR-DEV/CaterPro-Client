import { ArrowRight, BadgeCheck, CalendarRange, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { images } from "@/lib/images";

const perks = [
  { icon: BadgeCheck, text: "Verified partner profile" },
  { icon: CalendarRange, text: "Bookings & events in one dashboard" },
  { icon: Wallet, text: "Clear payment tracking per event" },
];

/** Deep-maroon partner CTA — shared by Home and About. */
export function PartnerCta() {
  return (
    <section className="relative overflow-hidden bg-maroon-dark py-24">
      <Image
        src={images.partnerCta}
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-25"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-maroon-dark via-maroon-dark/85 to-maroon/60"
      />
      <Container className="relative">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            For catering businesses
          </p>
          <h2 className="mt-4 font-heading text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-tight tracking-tight text-cream">
            Your kitchen, booked out —{" "}
            <em className="italic text-gold-light">without the phone tag.</em>
          </h2>
          <div className="hairline mt-6" aria-hidden />
          <p className="mt-6 text-lg leading-relaxed text-cream/85">
            Publish your packages, receive booking requests with dates and
            guest counts, and manage every event from one dashboard. Partner
            accounts are reviewed and authorised by our team.
          </p>

          <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-cream/90">
            {perks.map((perk) => (
              <li key={perk.text} className="flex items-center gap-2">
                <perk.icon className="h-5 w-5 text-gold" aria-hidden />
                {perk.text}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap gap-4">
            <Button asChild size="lg" variant="gold">
              <Link href="/register">
                Become a Catering Partner
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-cream/40 text-cream hover:border-gold hover:bg-white/10 hover:text-cream"
            >
              <Link href="/contact">Talk to Our Team</Link>
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
