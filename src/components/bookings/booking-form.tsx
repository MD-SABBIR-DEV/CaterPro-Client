"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Loader2, MapPin, Users } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { earliestEventDate, isFutureDhakaDate } from "@/lib/booking";
import { cn, formatBDT } from "@/lib/utils";
import { EVENT_TYPES, type Booking, type PackageDetail } from "@/types";

const controlClass =
  "h-11 w-full rounded-[12px] border border-border bg-white px-4 text-sm text-charcoal placeholder:text-charcoal/70 focus:outline-none focus:ring-2 focus:ring-gold";

function bookingSchema(minGuests: number) {
  return z.object({
    eventType: z.enum(EVENT_TYPES, {
      errorMap: () => ({ message: "Choose an event type." }),
    }),
    eventDate: z
      .string()
      .min(1, "Choose your event date.")
      .refine(isFutureDhakaDate, "Event date must be a future date."),
    location: z
      .string()
      .trim()
      .min(3, "Tell us where the event will be held.")
      .max(200, "Please keep the location under 200 characters."),
    guestCount: z
      .number({ invalid_type_error: "Enter how many guests you expect." })
      .int("Guest count must be a whole number.")
      .min(minGuests, `This package requires at least ${minGuests} guests.`)
      .max(5000, "For events over 5,000 guests, please contact us directly."),
    specialInstructions: z
      .string()
      .trim()
      .max(500, "Please keep instructions under 500 characters.")
      .optional()
      .or(z.literal("")),
  });
}

type BookingValues = z.infer<ReturnType<typeof bookingSchema>>;

/**
 * Booking / Quotation Details form (Step 8). The estimated total is a
 * live preview only — the server recomputes the final total from the
 * package price in the database and the UI says so.
 */
export function BookingForm({ pkg }: { pkg: PackageDetail }) {
  const router = useRouter();
  const schema = useMemo(() => bookingSchema(pkg.minGuests), [pkg.minGuests]);
  const defaultEventType = (EVENT_TYPES as readonly string[]).includes(
    pkg.categoryName ?? "",
  )
    ? (pkg.categoryName as BookingValues["eventType"])
    : "Wedding";

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BookingValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      eventType: defaultEventType,
      guestCount: pkg.minGuests,
      specialInstructions: "",
    },
  });

  const guestCount = watch("guestCount");
  const estimatedTotal =
    Number.isFinite(guestCount) && guestCount > 0
      ? pkg.pricePerPerson * Math.floor(guestCount)
      : 0;

  async function onSubmit(values: BookingValues) {
    try {
      const booking = await api.post<Booking>("/bookings", {
        packageId: pkg._id,
        eventType: values.eventType,
        eventDate: values.eventDate,
        location: values.location.trim(),
        guestCount: values.guestCount,
        ...(values.specialInstructions?.trim()
          ? { specialInstructions: values.specialInstructions.trim() }
          : {}),
      });
      toast.success("Booking request sent!", {
        description:
          "The catering partner will review your request. You can track it from your booking details.",
      });
      router.push(`/dashboard/customer/bookings/${booking._id}`);
      router.refresh();
    } catch (error) {
      toast.error("Could not place your booking.", {
        description:
          error instanceof ApiError
            ? error.message
            : "Something went wrong. Please try again.",
      });
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="rounded-[12px] bg-white p-6 shadow-soft ring-1 ring-border/60 sm:p-8"
      >
        <h2 className="font-heading text-2xl font-semibold text-charcoal">
          Booking / Quotation Details
        </h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Tell us about your event. No payment is taken now — the partner
          confirms availability first.
        </p>

        <div className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-event-type"
                className="mb-1.5 block text-sm font-semibold text-charcoal"
              >
                Event type
              </label>
              <select
                id="booking-event-type"
                aria-invalid={Boolean(errors.eventType)}
                className={cn(controlClass, errors.eventType && "border-red-400")}
                {...register("eventType")}
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.eventType ? (
                <p role="alert" className="mt-1.5 text-sm text-red-700">
                  {errors.eventType.message}
                </p>
              ) : null}
            </div>
            <Input
              label="Event date"
              type="date"
              min={earliestEventDate()}
              error={errors.eventDate?.message}
              {...register("eventDate")}
            />
          </div>

          <Input
            label="Event location"
            placeholder="e.g. Grand Palace Hall, Mirpur, Dhaka"
            autoComplete="street-address"
            error={errors.location?.message}
            {...register("location")}
          />

          <div>
            <Input
              label="Number of guests"
              type="number"
              inputMode="numeric"
              min={pkg.minGuests}
              max={5000}
              step={1}
              error={errors.guestCount?.message}
              {...register("guestCount", { valueAsNumber: true })}
            />
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-charcoal/70">
              <Users className="h-3.5 w-3.5" aria-hidden />
              Minimum {pkg.minGuests} guests for this package.
            </p>
          </div>

          <div>
            <label
              htmlFor="booking-instructions"
              className="mb-1.5 block text-sm font-semibold text-charcoal"
            >
              Special instructions (optional)
            </label>
            <textarea
              id="booking-instructions"
              rows={4}
              maxLength={500}
              placeholder="e.g. Less spicy, extra dessert table, wheelchair access…"
              aria-invalid={Boolean(errors.specialInstructions)}
              className={cn(
                controlClass,
                "h-auto resize-y py-3 leading-relaxed",
                errors.specialInstructions && "border-red-400",
              )}
              {...register("specialInstructions")}
            />
            {errors.specialInstructions ? (
              <p role="alert" className="mt-1.5 text-sm text-red-700">
                {errors.specialInstructions.message}
              </p>
            ) : null}
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="mt-7 w-full sm:w-auto"
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <CalendarDays aria-hidden />
          )}
          {isSubmitting ? "Sending request…" : "Request Booking"}
        </Button>
      </form>

      <aside className="h-fit overflow-hidden rounded-[12px] bg-white shadow-soft ring-1 ring-border/60 lg:sticky lg:top-28">
        <div className="relative aspect-[4/3]">
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            sizes="(max-width: 1024px) 100vw, 380px"
            className="object-cover"
          />
        </div>
        <div className="p-6">
          {pkg.categoryName ? <p className="eyebrow">{pkg.categoryName}</p> : null}
          <h3 className="mt-1 font-heading text-xl font-semibold text-charcoal">
            {pkg.name}
          </h3>
          {pkg.manager?.businessName ? (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-charcoal/65">
              <MapPin className="h-4 w-4 shrink-0 text-maroon" aria-hidden />
              by {pkg.manager.businessName}
            </p>
          ) : null}

          <dl className="mt-5 space-y-2 border-t border-border/80 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-charcoal/65">Price per person</dt>
              <dd className="font-semibold text-charcoal">
                {formatBDT(pkg.pricePerPerson)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-charcoal/65">Guests</dt>
              <dd className="font-semibold text-charcoal">
                {Number.isFinite(guestCount) && guestCount > 0
                  ? Math.floor(guestCount).toLocaleString("en-IN")
                  : "—"}
              </dd>
            </div>
            <div className="flex items-end justify-between border-t border-border/80 pt-3">
              <dt className="font-semibold text-charcoal">Estimated total</dt>
              <dd className="font-heading text-2xl font-semibold text-maroon">
                {formatBDT(estimatedTotal)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-charcoal/70">
            This is an estimate for your convenience. The final total is
            calculated and confirmed by our server when you submit, and
            payment is only due after your event is completed.
          </p>
        </div>
      </aside>
    </div>
  );
}
