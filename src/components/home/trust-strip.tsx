import {
  CalendarCheck2,
  Clock,
  ReceiptText,
  UtensilsCrossed,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { site } from "@/lib/site";

const items = [
  {
    icon: ReceiptText,
    title: "No hidden charges",
    text: "Per-person price shown upfront, before you book.",
  },
  {
    icon: UtensilsCrossed,
    title: "Full menus first",
    text: "Read every dish in the package — no surprises.",
  },
  {
    icon: CalendarCheck2,
    title: "Book ahead, relax",
    text: "Pick your date and guests; track your event status.",
  },
  {
    icon: Clock,
    title: "Real human support",
    text: site.contact.hours,
  },
];

export function TrustStrip() {
  return (
    <section className="border-y border-gold/30 bg-white" aria-label="Why book with CaterPro">
      <Container className="grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.title} className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-maroon/5 text-maroon ring-1 ring-gold/40">
              <item.icon className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 className="text-sm font-bold text-charcoal">{item.title}</h2>
              <p className="mt-0.5 text-sm leading-relaxed text-charcoal/65">
                {item.text}
              </p>
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}
