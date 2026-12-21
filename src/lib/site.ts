export const site = {
  name: "CaterPro",
  description:
    "Premium catering packages for weddings, corporate events and family celebrations across Bangladesh — booked, managed and served by trusted local caterers.",
  // Demo business contact info — replace with the real business details before launch.
  contact: {
    address: "House 12, Road 5, Dhanmondi, Dhaka 1205",
    phone: "+880 1700-123456",
    phoneHref: "tel:+8801700123456",
    email: "hello@caterpro.com.bd",
    emailHref: "mailto:hello@caterpro.com.bd",
    hours: "Sat–Thu, 9:00 AM – 9:00 PM",
  },
  socials: {
    x: "https://x.com/caterprobd",
    facebook: "https://facebook.com/caterprobd",
    instagram: "https://instagram.com/caterprobd",
    linkedin: "https://linkedin.com/company/caterprobd",
  },
} as const;

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;
