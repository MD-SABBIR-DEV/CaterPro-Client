import {
  BadgeCheck,
  ClipboardList,
  PartyPopper,
  Search,
} from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const steps = [
  {
    icon: Search,
    title: "Explore packages",
    text: "Browse categories, compare full menus and per-person prices side by side.",
  },
  {
    icon: ClipboardList,
    title: "Submit your requirements",
    text: "Tell us the date, venue and guest count — the total is calculated for you.",
  },
  {
    icon: BadgeCheck,
    title: "Confirm your booking",
    text: "Your catering partner accepts and prepares; you follow every status update.",
  },
  {
    icon: PartyPopper,
    title: "Enjoy the feast",
    text: "Hot, generous food arrives on time. You host, we handle the kitchen.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-white py-24" aria-labelledby="how-heading">
      <Container>
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Simple from start to serving"
            title="How CaterPro Works"
            description="Four steps between you and a table full of happy guests."
          />
        </Reveal>

        <div className="relative mt-14">
          <div
            aria-hidden
            className="absolute left-0 right-0 top-8 hidden border-t-2 border-dashed border-gold/50 lg:block"
          />
          <Stagger className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, index) => (
              <StaggerItem key={step.title} className="h-full">
                <div className="group flex h-full flex-col items-center px-2 text-center">
                  <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-maroon text-cream shadow-soft ring-4 ring-white transition-transform duration-300 group-hover:-translate-y-1">
                    <step.icon className="h-7 w-7" aria-hidden />
                    <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-gold font-heading text-sm font-bold text-charcoal shadow-soft">
                      {index + 1}
                    </span>
                  </span>
                  <h3 className="mt-6 font-heading text-xl font-semibold text-charcoal">
                    {step.title}
                  </h3>
                  <div className="hairline mt-3" aria-hidden />
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-charcoal/70">
                    {step.text}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Container>
    </section>
  );
}
