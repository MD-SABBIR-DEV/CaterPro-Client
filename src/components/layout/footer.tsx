import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { SocialLinks } from "@/components/layout/social-icons";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { navLinks, site } from "@/lib/site";

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Catering Services", href: "/packages" },
  { label: "Become a Partner", href: "/register" },
  { label: "Login", href: "/login" },
];

function FooterHeading({ children }: { children: string }) {
  return (
    <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
      {children}
    </h3>
  );
}

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link
        href={href}
        className="group inline-flex items-center gap-2 text-sm text-cream/75 transition-colors hover:text-cream"
      >
        <span
          aria-hidden
          className="h-px w-3 bg-gold/60 transition-all duration-300 group-hover:w-5 group-hover:bg-gold"
        />
        {label}
      </Link>
    </li>
  );
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-cream">
      <div className="h-[3px] bg-gradient-to-r from-maroon via-gold to-maroon" aria-hidden />
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-10">
        <div>
          <Logo dark />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/70">
            {site.description}
          </p>
          <SocialLinks className="mt-6" />
        </div>

        <nav aria-label="Quick links">
          <FooterHeading>Quick Links</FooterHeading>
          <ul className="mt-5 space-y-3">
            {navLinks.map((link) => (
              <FooterLink key={link.href} href={link.href} label={link.label} />
            ))}
          </ul>
        </nav>

        <nav aria-label="Company">
          <FooterHeading>Company</FooterHeading>
          <ul className="mt-5 space-y-3">
            {companyLinks.map((link) => (
              <FooterLink key={link.label} href={link.href} label={link.label} />
            ))}
          </ul>
        </nav>

        <div>
          <FooterHeading>Get in Touch</FooterHeading>
          <ul className="mt-5 space-y-3 text-sm text-cream/75">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
              {site.contact.address}
            </li>
            <li>
              <a
                href={site.contact.phoneHref}
                className="flex gap-3 transition-colors hover:text-cream"
              >
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                {site.contact.phone}
              </a>
            </li>
            <li>
              <a
                href={site.contact.emailHref}
                className="flex gap-3 transition-colors hover:text-cream"
              >
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
                {site.contact.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
              {site.contact.hours}
            </li>
          </ul>
          <div className="mt-7 border-t border-cream/10 pt-6">
            <NewsletterForm />
          </div>
        </div>
      </Container>

      <div className="border-t border-cream/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-6 text-center text-xs text-cream/55 sm:flex-row sm:text-left">
          <p>© {year} CaterPro. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <span className="h-px w-6 bg-gold/70" aria-hidden />
            Feasts worth remembering — Dhaka, Bangladesh
          </p>
        </Container>
      </div>
    </footer>
  );
}
