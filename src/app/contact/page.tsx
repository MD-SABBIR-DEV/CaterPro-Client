import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/layout/social-icons";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { images } from "@/lib/images";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us — CaterPro",
  description:
    "Talk to the CaterPro team in Dhaka about bookings, catering partnerships or feedback. Sat–Thu, 9:00 AM – 9:00 PM.",
};

const infoCards = [
  {
    icon: MapPin,
    title: "Visit us",
    lines: [site.contact.address],
    action: {
      label: "Open in Google Maps",
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        site.contact.address,
      )}`,
      external: true,
    },
  },
  {
    icon: Phone,
    title: "Call us",
    lines: [site.contact.phone, "Fastest for urgent booking questions."],
    action: { label: "Call now", href: site.contact.phoneHref, external: false },
  },
  {
    icon: Mail,
    title: "Email us",
    lines: [site.contact.email, "We reply during working hours."],
    action: { label: "Write an email", href: site.contact.emailHref, external: false },
  },
  {
    icon: Clock,
    title: "Working hours",
    lines: [site.contact.hours, "Closed on Fridays."],
    action: null,
  },
];

const socials = [
  { label: "CaterPro on X", href: site.socials.x, Icon: XIcon },
  { label: "CaterPro on Facebook", href: site.socials.facebook, Icon: FacebookIcon },
  { label: "CaterPro on Instagram", href: site.socials.instagram, Icon: InstagramIcon },
  { label: "CaterPro on LinkedIn", href: site.socials.linkedin, Icon: LinkedInIcon },
];

const quickPaths = [
  {
    title: "Planning an event?",
    text: "Browse packages with full menus and per-person prices first — booking takes minutes.",
    href: "/packages",
    label: "Explore Catering Services",
  },
  {
    title: "Run a catering business?",
    text: "Create an account, then talk to us about becoming a verified CaterPro partner.",
    href: "/register",
    label: "Become a Catering Partner",
  },
  {
    title: "New to CaterPro?",
    text: "See how booking works and what we promise every host.",
    href: "/about",
    label: "About CaterPro",
  },
];

export default function ContactPage() {
  return (
    <main>
      {/* Header */}
      <section className="relative overflow-hidden bg-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full border-[36px] border-gold/10"
        />
        <Container className="relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <Reveal>
            <p className="eyebrow">Contact us</p>
            <h1 className="mt-4 font-heading text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[1.05] tracking-tight text-charcoal">
              Let&apos;s talk about{" "}
              <em className="italic text-maroon">your next feast.</em>
            </h1>
            <div className="hairline mt-7" aria-hidden />
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-charcoal/75">
              Questions about a booking, a menu, or joining CaterPro as a
              partner? Reach out — a real person from our Dhaka team will
              reply during working hours.
            </p>
          </Reveal>
          <Reveal delay={0.15} className="hidden lg:block">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] shadow-lift">
              <Image
                src={images.contactDining}
                alt="A warm, welcoming dining space"
                fill
                priority
                sizes="50vw"
                className="object-cover"
              />
              <span
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-maroon/30 via-transparent to-transparent"
              />
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Contact info cards */}
      <section className="bg-white py-16" aria-label="Contact information">
        <Container>
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {infoCards.map((card) => (
              <StaggerItem key={card.title} className="h-full">
                <article className="flex h-full flex-col rounded-[12px] bg-cream p-6 ring-1 ring-border/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-maroon">
                    <card.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h2 className="mt-5 font-heading text-xl font-semibold text-charcoal">
                    {card.title}
                  </h2>
                  {card.lines.map((line) => (
                    <p
                      key={line}
                      className="mt-1.5 text-sm leading-relaxed text-charcoal/75"
                    >
                      {line}
                    </p>
                  ))}
                  {card.action ? (
                    <a
                      href={card.action.href}
                      {...(card.action.external
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                      className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-maroon transition-colors hover:text-maroon-dark"
                    >
                      {card.action.label}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </a>
                  ) : null}
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Form + side column */}
      <section className="bg-cream py-24" aria-labelledby="write-heading">
        <Container className="grid items-start gap-12 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <SectionHeading
              eyebrow="Send a message"
              title="Write to Us"
              description="Fill this in and we will open your email app with everything ready to send."
            />
            <div className="mt-10 rounded-[12px] bg-white p-7 shadow-soft ring-1 ring-border/60 sm:p-9">
              <ContactForm />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="space-y-6 lg:pt-2">
            <div className="rounded-[12px] bg-maroon p-7 shadow-soft">
              <h2 className="font-heading text-2xl font-semibold text-cream">
                Follow the feast
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cream/80">
                Seasonal menus, partner kitchens and event inspiration.
              </p>
              <div className="mt-5 flex items-center gap-2.5">
                {socials.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/30 text-cream transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
              <p className="mt-6 border-t border-cream/15 pt-5 text-sm leading-relaxed text-cream/80">
                <span className="font-bold text-gold">Working hours:</span>{" "}
                {site.contact.hours}
                <br />
                {site.contact.address}
              </p>
            </div>

            {quickPaths.map((path) => (
              <Link
                key={path.href}
                href={path.href}
                className="group block rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <h3 className="font-heading text-lg font-semibold text-charcoal">
                  {path.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal/70">
                  {path.text}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-maroon">
                  {path.label}
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden
                  />
                </span>
              </Link>
            ))}
          </Reveal>
        </Container>
      </section>
    </main>
  );
}
