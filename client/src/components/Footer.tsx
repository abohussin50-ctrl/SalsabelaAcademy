import { Link } from "wouter";
import { ArrowUpRight, BookOpen, Mail, Phone } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function Footer() {
  const { isRTL } = useLanguage();
  return <footer className="academy-footer">
    <div className="academy-footer__top">
      <div className="footer-statement"><Link href="/" className="footer-wordmark"><span><BookOpen /></span><div><strong>Salsabela</strong><small>{isRTL ? "أكاديمية القرآن والعربية" : "Quran & Arabic Academy"}</small></div></Link><p>{isRTL ? "تعليم مباشر ومنظم يساعد الطالب على بناء علاقة ثابتة مع القرآن واللغة العربية." : "Live, structured teaching that helps every learner build a lasting relationship with the Quran and Arabic."}</p></div>
      <div className="footer-links"><div><span>{isRTL ? "استكشف" : "Explore"}</span><Link href="/courses">{isRTL ? "البرامج" : "Programmes"}</Link><Link href="/teachers">{isRTL ? "المعلمون" : "Teachers"}</Link><Link href="/about">{isRTL ? "منهجنا" : "Our approach"}</Link><Link href="/pricing">{isRTL ? "الأسعار" : "Tuition"}</Link></div><div><span>{isRTL ? "الأكاديمية" : "Academy"}</span><Link href="/login">{isRTL ? "تسجيل الدخول" : "Student sign in"}</Link><Link href="/login?mode=register&role=teacher">{isRTL ? "التقديم كمعلم" : "Apply to teach"}</Link><Link href="/blog">{isRTL ? "المجلة" : "Journal"}</Link><Link href="/contact">{isRTL ? "التواصل" : "Contact"}</Link></div></div>
      <div className="footer-contact"><span>{isRTL ? "ابدأ بسؤال" : "Start with a question"}</span><a href="mailto:abohussin50@gmail.com"><Mail />abohussin50@gmail.com<ArrowUpRight /></a><a href="tel:+201152741590"><Phone /><bdi>+20 115 274 1590</bdi><ArrowUpRight /></a><Link href="/contact?tab=trial">{isRTL ? "احجز حصة تقييم مجانية" : "Book a free assessment"}<ArrowUpRight /></Link></div>
    </div>
    <div className="academy-footer__bottom"><p>© {new Date().getFullYear()} Salsabela Academy. {isRTL ? "جميع الحقوق محفوظة." : "All rights reserved."}</p><div><Link href="/contact">{isRTL ? "الدعم" : "Support"}</Link><Link href="/login">{isRTL ? "دخول الحساب" : "Account access"}</Link></div></div>
  </footer>;
}
