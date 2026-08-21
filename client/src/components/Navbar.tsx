import { Link, useLocation } from "wouter";
import { ArrowUpRight, BookOpen, LayoutDashboard, LogIn, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useLanguage } from "@/hooks/use-language";
import { useAuth } from "@/hooks/use-auth";

export function Navbar() {
  const { isRTL } = useLanguage();
  const { user } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: isRTL ? "الرئيسية" : "Home", href: "/" },
    { name: isRTL ? "البرامج" : "Programmes", href: "/courses" },
    { name: isRTL ? "المعلمون" : "Teachers", href: "/teachers" },
    { name: isRTL ? "منهجنا" : "Our approach", href: "/about" },
    { name: isRTL ? "الأسعار" : "Tuition", href: "/pricing" },
    { name: isRTL ? "المجلة" : "Journal", href: "/blog" },
  ];

  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";

  return <nav className={`site-nav ${isScrolled ? "site-nav--scrolled" : ""}`} aria-label="Primary navigation">
    <div className="site-nav__inner">
      <Link href="/" className="wordmark" aria-label="Salsabela Academy home">
        <span className="wordmark__seal"><BookOpen /></span>
        <span className="wordmark__text"><strong>Salsabela</strong><small>{isRTL ? "أكاديمية القرآن والعربية" : "Quran & Arabic Academy"}</small></span>
      </Link>

      <div className="site-nav__links">{navLinks.map(link => <Link key={link.href} href={link.href} className={location === link.href ? "active" : ""}>{link.name}</Link>)}</div>

      <div className="site-nav__actions">
        <LanguageSwitcher />
        {user ? <Link href={dashboardHref}><Button variant="ghost" className="nav-account"><LayoutDashboard />{isRTL ? "لوحتي" : "Dashboard"}</Button></Link> : <Link href="/login"><Button variant="ghost" className="nav-account"><LogIn />{isRTL ? "دخول" : "Sign in"}</Button></Link>}
        <Link href="/contact?tab=trial"><Button className="academy-button nav-trial">{isRTL ? "حصة تقييم مجانية" : "Free assessment"}<ArrowUpRight /></Button></Link>
      </div>

      <div className="site-nav__mobile">
        <LanguageSwitcher />
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild><Button variant="ghost" size="icon" aria-label={isRTL ? "فتح القائمة" : "Open menu"}><Menu /></Button></SheetTrigger>
          <SheetContent side={isRTL ? "left" : "right"} className="mobile-menu">
            <div className="mobile-menu__head"><Link href="/" className="wordmark" onClick={() => setIsOpen(false)}><span className="wordmark__seal"><BookOpen /></span><span className="wordmark__text"><strong>Salsabela</strong><small>Quran & Arabic Academy</small></span></Link></div>
            <div className="mobile-menu__links">{navLinks.map((link, index) => <Link key={link.href} href={link.href} onClick={() => setIsOpen(false)} className={location === link.href ? "active" : ""}><span>0{index + 1}</span>{link.name}<ArrowUpRight /></Link>)}</div>
            <div className="mobile-menu__actions">{user ? <Link href={dashboardHref} onClick={() => setIsOpen(false)}><Button variant="outline" className="w-full"><LayoutDashboard />{isRTL ? "فتح لوحتي" : "Open dashboard"}</Button></Link> : <Link href="/login" onClick={() => setIsOpen(false)}><Button variant="outline" className="w-full"><LogIn />{isRTL ? "تسجيل الدخول" : "Sign in"}</Button></Link>}<Link href="/contact?tab=trial" onClick={() => setIsOpen(false)}><Button className="academy-button w-full">{isRTL ? "احجز حصة تقييم" : "Book an assessment"}</Button></Link></div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  </nav>;
}
