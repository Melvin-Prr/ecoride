"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Menu, X, User, LogOut, Coins, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "Accueil" },
    { href: "/covoiturages", label: "Covoiturages" },
    { href: "/contact", label: "Contact" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Staff accounts get a shortcut to their workspace
  const staffSpace =
    user?.role === "ADMIN"
      ? { href: "/admin", label: "Administration" }
      : user?.role === "EMPLOYEE"
        ? { href: "/employee", label: "Espace employé" }
        : null;

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleLogout = () => {
    logout();
    router.push("/");
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-border">
      <nav className="mx-auto max-w-6xl px-4 py-3 md:py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <Image 
              src="/assets/logo.png" 
              alt="EcoRide" 
              width={150} 
              height={40}
              priority
              className="h-9 w-auto md:h-10"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`rounded-md px-4 py-2 font-medium transition ${
                  isActive(link.href)
                    ? "bg-surface text-primary"
                    : "text-darker hover:bg-surface hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <div className="flex items-center gap-2 text-sm text-darker">
                  <Coins className="h-4 w-4 text-accent-amber" />
                  <span className="font-semibold">{user.credits} crédits</span>
                </div>
                {staffSpace && (
                  <Button asChild>
                    <Link href={staffSpace.href}>
                      <LayoutDashboard className="h-4 w-4 mr-2" />
                      {staffSpace.label}
                    </Link>
                  </Button>
                )}
                <Button asChild variant="outline">
                  <Link href="/profile">
                    <User className="h-4 w-4 mr-2" />
                    {user.pseudo}
                  </Link>
                </Button>
                <Button onClick={handleLogout} variant="outline">
                  <LogOut className="h-4 w-4 mr-2" />
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline">
                  <Link href="/login">Connexion</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Inscription</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-2 rounded-md bg-surface hover:bg-border transition"
            aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 text-darker" />
            ) : (
              <Menu className="h-6 w-6 text-darker" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pb-2 border-t border-border pt-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`block rounded-md px-3 py-2 font-medium transition ${
                  isActive(link.href)
                    ? "bg-surface text-primary"
                    : "text-darker hover:bg-surface"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-4">
              {user ? (
                <>
                  <div className="flex items-center gap-2 px-4 py-2 bg-surface rounded-md">
                    <User className="h-5 w-5 text-darker" />
                    <div className="flex-1">
                      <p className="font-semibold text-darker">{user.pseudo}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Coins className="h-3 w-3 text-accent-amber" />
                        {user.credits} crédits
                      </p>
                    </div>
                  </div>
                  {staffSpace && (
                    <Button asChild className="w-full">
                      <Link href={staffSpace.href} onClick={() => setMobileMenuOpen(false)}>
                        <LayoutDashboard className="h-4 w-4 mr-2" />
                        {staffSpace.label}
                      </Link>
                    </Button>
                  )}
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/profile" onClick={() => setMobileMenuOpen(false)}>
                      Mon profil
                    </Link>
                  </Button>
                  <Button onClick={handleLogout} variant="outline" className="w-full">
                    <LogOut className="h-4 w-4 mr-2" />
                    Déconnexion
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      Connexion
                    </Link>
                  </Button>
                  <Button asChild className="w-full">
                    <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                      Inscription
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
