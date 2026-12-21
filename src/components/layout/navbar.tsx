"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  ChevronDown,
  Clock,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  UserRound,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { clearApiTokenCache } from "@/lib/api";
import { signOut } from "@/lib/auth-client";
import { navLinks, site } from "@/lib/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function initials(name?: string | null) {
  if (!name) return "CP";
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({
  name,
  image,
  className,
}: {
  name?: string | null;
  image?: string | null;
  className?: string;
}) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name ?? "Profile"}
        width={40}
        height={40}
        className={cn("h-10 w-10 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full bg-maroon font-heading text-sm font-semibold text-cream",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, isPending, dashboardPath, profilePath } = useCurrentUser();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  async function handleLogout() {
    clearApiTokenCache();
    await signOut();
    clearApiTokenCache();
    toast.success("Logged out. See you soon!");
    router.push("/");
    router.refresh();
  }

  const roleLabel =
    role === "admin" ? "Admin" : role === "manager" ? "Catering Partner" : "Customer";

  return (
    <header className="sticky top-0 z-50">
      {/* Utility strip */}
      <div className="hidden bg-maroon text-cream md:block">
        <Container className="flex h-9 items-center justify-between text-xs">
          <p className="flex items-center gap-2 text-cream/85">
            <Clock className="h-3.5 w-3.5 text-gold" aria-hidden />
            {site.contact.hours}
            <span className="text-cream/40" aria-hidden>
              |
            </span>
            Dhaka, Bangladesh
          </p>
          <p className="flex items-center gap-5">
            <a
              href={site.contact.phoneHref}
              className="flex items-center gap-1.5 text-cream/85 transition-colors hover:text-gold"
            >
              <Phone className="h-3.5 w-3.5 text-gold" aria-hidden />
              {site.contact.phone}
            </a>
            <a
              href={site.contact.emailHref}
              className="flex items-center gap-1.5 text-cream/85 transition-colors hover:text-gold"
            >
              <Mail className="h-3.5 w-3.5 text-gold" aria-hidden />
              {site.contact.email}
            </a>
          </p>
        </Container>
      </div>

      {/* Main bar */}
      <div
        className={cn(
          "border-b bg-cream/90 backdrop-blur-md transition-all duration-300",
          scrolled
            ? "border-gold/50 shadow-soft"
            : "border-transparent shadow-none",
        )}
      >
        <Container className="flex h-[72px] items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative py-2 text-sm font-semibold tracking-wide transition-colors",
                    active ? "text-maroon" : "text-charcoal/75 hover:text-maroon",
                  )}
                >
                  {link.label}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-gold transition-transform duration-300",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {isPending ? (
              <div className="flex items-center gap-3" aria-label="Loading account">
                <Skeleton className="hidden h-9 w-20 rounded-full sm:block" />
                <Skeleton className="h-10 w-10 rounded-full" />
              </div>
            ) : user ? (
              <DropdownMenu.Root>
                <DropdownMenu.Trigger
                  className="flex items-center gap-2 rounded-full p-1 pr-2 transition-colors hover:bg-maroon/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  aria-label="Account menu"
                >
                  <Avatar name={user.name} image={user.image} />
                  <span className="hidden text-left leading-tight xl:block">
                    <span className="block max-w-[140px] truncate text-sm font-semibold text-charcoal">
                      {user.name}
                    </span>
                    <span className="block text-xs font-medium text-gold-dark">
                      {roleLabel}
                    </span>
                  </span>
                  <ChevronDown className="h-4 w-4 text-charcoal/70" aria-hidden />
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={10}
                    className="z-[60] w-60 rounded-[12px] border border-border bg-white p-2 shadow-lift"
                  >
                    <div className="border-b border-border px-3 pb-3 pt-2">
                      <p className="truncate text-sm font-semibold text-charcoal">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-charcoal/70">{user.email}</p>
                      <span className="mt-2 inline-block rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-gold-dark">
                        {roleLabel}
                      </span>
                    </div>
                    <DropdownMenu.Item asChild>
                      <Link
                        href={dashboardPath}
                        className="mt-1 flex cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-sm font-medium text-charcoal outline-none transition-colors data-[highlighted]:bg-cream"
                      >
                        <LayoutDashboard className="h-4 w-4 text-maroon" aria-hidden />
                        Dashboard
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <Link
                        href={profilePath}
                        className="flex cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-sm font-medium text-charcoal outline-none transition-colors data-[highlighted]:bg-cream"
                      >
                        <UserRound className="h-4 w-4 text-maroon" aria-hidden />
                        Profile
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="my-1 h-px bg-border" />
                    <DropdownMenu.Item
                      onSelect={handleLogout}
                      className="flex cursor-pointer items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-sm font-medium text-maroon outline-none transition-colors data-[highlighted]:bg-maroon/5"
                    >
                      <LogOut className="h-4 w-4" aria-hidden />
                      Logout
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild variant="gold" size="sm" className="hidden sm:inline-flex">
                  <Link href="/register">Register</Link>
                </Button>
              </>
            )}

            {/* Mobile drawer */}
            <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="flex h-11 w-11 items-center justify-center rounded-[12px] text-maroon transition-colors hover:bg-maroon/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold lg:hidden"
                >
                  <Menu className="h-6 w-6" aria-hidden />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[60] bg-charcoal/50 backdrop-blur-sm" />
                <Dialog.Content
                  aria-describedby={undefined}
                  className="fixed inset-y-0 right-0 z-[61] flex w-[86%] max-w-sm flex-col bg-cream shadow-lift focus:outline-none"
                >
                  <div className="flex items-center justify-between border-b border-gold/40 px-6 py-5">
                    <Logo />
                    <Dialog.Close
                      aria-label="Close menu"
                      className="flex h-10 w-10 items-center justify-center rounded-[12px] text-maroon transition-colors hover:bg-maroon/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <X className="h-6 w-6" aria-hidden />
                    </Dialog.Close>
                  </div>
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>

                  <nav aria-label="Mobile" className="flex flex-col px-6 py-6">
                    {navLinks.map((link) => {
                      const active = isActive(pathname, link.href);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "border-b border-border/70 py-4 font-heading text-2xl font-semibold tracking-tight transition-colors",
                            active ? "text-maroon" : "text-charcoal hover:text-maroon",
                          )}
                        >
                          {link.label}
                          {active ? (
                            <span className="ml-3 inline-block h-2 w-2 rounded-full bg-gold align-middle" aria-hidden />
                          ) : null}
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="mt-auto space-y-4 px-6 pb-8">
                    {isPending ? (
                      <Skeleton className="h-11 w-full" />
                    ) : user ? (
                      <>
                        <div className="flex items-center gap-3 rounded-[12px] bg-white p-3 shadow-soft">
                          <Avatar name={user.name} image={user.image} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-charcoal">
                              {user.name}
                            </p>
                            <p className="text-xs font-medium text-gold-dark">{roleLabel}</p>
                          </div>
                        </div>
                        <Button asChild className="w-full">
                          <Link href={dashboardPath}>Dashboard</Link>
                        </Button>
                        <Button asChild variant="outline" className="w-full">
                          <Link href={profilePath}>Profile</Link>
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={handleLogout}
                        >
                          Logout
                        </Button>
                      </>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        <Button asChild variant="outline">
                          <Link href="/login">Login</Link>
                        </Button>
                        <Button asChild variant="gold">
                          <Link href="/register">Register</Link>
                        </Button>
                      </div>
                    )}
                    <p className="text-center text-xs text-charcoal/70">
                      {site.contact.phone} · {site.contact.email}
                    </p>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </Container>
      </div>
    </header>
  );
}
