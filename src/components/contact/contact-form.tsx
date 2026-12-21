"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please tell us your name."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .max(20, "That phone number looks too long.")
    .optional()
    .or(z.literal("")),
  subject: z.string().min(1, "Choose a topic."),
  message: z
    .string()
    .trim()
    .min(10, "Please write a little more (at least 10 characters).")
    .max(2000, "Please keep your message under 2000 characters."),
});

type ContactValues = z.infer<typeof contactSchema>;

const controlClass =
  "h-11 w-full rounded-[12px] border border-border bg-white px-4 text-sm text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold";

/**
 * There is no contact endpoint in the API map, so this form is honest:
 * it validates, then opens the visitor's email app with a prefilled
 * message to CaterPro. Nothing is "sent" until they press Send there.
 */
export function ContactForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { subject: "Booking question" },
  });

  function onSubmit(values: ContactValues) {
    const subject = `CaterPro enquiry: ${values.subject}`;
    const body = [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      values.phone ? `Phone: ${values.phone}` : null,
      "",
      values.message,
    ]
      .filter((line) => line !== null)
      .join("\n");
    window.location.href = `${site.contact.emailHref}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    toast.success("Your email app should open now.", {
      description: `Press Send there to reach us at ${site.contact.email}. Nothing is sent until you do.`,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Your name"
          autoComplete="name"
          placeholder="e.g. Ayesha Rahman"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Phone (optional)"
          type="tel"
          autoComplete="tel"
          placeholder="+880 1XXX-XXXXXX"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-sm font-semibold text-charcoal"
          >
            Topic
          </label>
          <select
            id="contact-subject"
            aria-invalid={Boolean(errors.subject)}
            className={controlClass}
            {...register("subject")}
          >
            <option>Booking question</option>
            <option>Become a catering partner</option>
            <option>Feedback</option>
            <option>Something else</option>
          </select>
          {errors.subject ? (
            <p role="alert" className="mt-1.5 text-sm text-red-700">
              {errors.subject.message}
            </p>
          ) : null}
        </div>
      </div>
      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-semibold text-charcoal"
        >
          Your message
        </label>
        <textarea
          id="contact-message"
          rows={6}
          placeholder="Tell us about your event — date, guests, venue — or ask us anything."
          aria-invalid={Boolean(errors.message)}
          className={cn(
            controlClass,
            "h-auto resize-y py-3 leading-relaxed",
            errors.message && "border-red-400",
          )}
          {...register("message")}
        />
        {errors.message ? (
          <p role="alert" className="mt-1.5 text-sm text-red-700">
            {errors.message.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full sm:w-auto">
        <Send aria-hidden />
        Open Email to Send
      </Button>
      <p className="flex items-start gap-2 text-sm leading-relaxed text-charcoal/65">
        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-maroon" aria-hidden />
        <span>
          This form opens your email app with your message addressed to{" "}
          <a
            href={site.contact.emailHref}
            className="font-bold text-maroon underline decoration-gold decoration-2 underline-offset-4 hover:text-maroon-dark"
          >
            {site.contact.email}
          </a>
          . We reply during working hours ({site.contact.hours}).
        </span>
      </p>
    </form>
  );
}
