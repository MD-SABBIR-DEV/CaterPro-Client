import {
  ArrowRight,
  HeartHandshake,
  ReceiptText,
  ShieldCheck,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import Link from "next/link";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Verified catering partners",
    text: "Every partner kitchen is reviewed and authorised by our admin team before it can take a single booking.",
  },
  {
    icon: ReceiptText,
    title: "Honest per-person pricing",
    text: "The price you see is the price per guest. Your total is simply price × guests — calculated on our server, never guessed.",
  },
  {
    icon: UtensilsCrossed,
    title: "Full menus, upfront",
    text: "Appetizers to desserts, every dish is listed before you commit. What you read is what gets served.",
  },
  {
    icon: Star,
    title: "Reviews from real events",
    text: "Only customers with a completed booking can review, so ratings reflect food that was actually served.",
  },
  {
    icon: HeartHandshake,
    title: "Support that answers",
    text: "Questions about guests, timing or menus? Our Dhaka team replies during working hours, Sat–Thu.",
  },
];

export function WhyChoose() {
  return (
    <section className="bg-cream py-24" aria-labelledby="why-heading">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="The CaterPro promise"
            title="Why Choose CaterPro"
            description="Catering is trust on a plate. Here is how we earn it, booking after booking."
          />
        </Reveal>

        <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit) => (
            <StaggerItem key={benefit.title} className="h-full">
              <article className="group h-full rounded-[12px] bg-white p-7 shadow-soft ring-1 ring-border/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-maroon transition-colors duration-300 group-hover:bg-maroon group-hover:text-cream">
                  <benefit.icon className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="mt-5 font-heading text-xl font-semibold text-charcoal">
                  {benefit.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal/70">
                  {benefit.text}
                </p>
              </article>
            </StaggerItem>
          ))}

          <StaggerItem className="h-full">
            <Link
              href="/packages"
              className="group flex h-full flex-col justify-between rounded-[12px] bg-maroon p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:bg-maroon-dark hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
                  Hungry already?
                </p>
                <h3 className="mt-4 font-heading text-2xl font-semibold leading-snug text-cream">
                  Find the package your guests will talk about.
                </h3>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-gold">
                Explore Catering Services
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden
                />
              </span>
            </Link>
          </StaggerItem>
        </Stagger>
      </Container>
    </section>
  );
}
