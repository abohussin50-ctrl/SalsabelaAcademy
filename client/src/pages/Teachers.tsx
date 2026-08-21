import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Award, BookOpen, CheckCircle2, Globe2, GraduationCap, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";

export default function Teachers() {
  const { isRTL } = useLanguage();
  const [teachers, setTeachers] = useState<any[] | null>(null);
  useEffect(() => { fetch("/api/teachers").then(response => response.json()).then(setTeachers).catch(() => setTeachers([])); }, []);

  return <div className="min-h-screen bg-[#f7f4ec]"><Navbar /><main className="teachers-page">
    <header className="teachers-hero"><p className="eyebrow">{isRTL ? "المعلم يصنع الفرق" : "The teacher makes the difference"}</p><h1>{isRTL ? "تعلّم مع معلم نعرفه، لا مجرد اسم على الشاشة." : "Learn with a teacher we know—not just a name on a screen."}</h1><p>{isRTL ? "كل ملف منشور يمر بمراجعة الخبرة والتخصص وطريقة التواصل قبل ظهوره للطلاب." : "Every public profile goes through an experience, specialisation and communication review before students can see it."}</p><div className="teacher-trust"><span><CheckCircle2 />{isRTL ? "مراجعة يدوية" : "Manually reviewed"}</span><span><Award />{isRTL ? "مؤهلات واضحة" : "Clear qualifications"}</span><span><Globe2 />{isRTL ? "توقيت عالمي" : "Timezone aware"}</span></div></header>
    {!teachers ? <div className="portal-loading"><Loader2 className="animate-spin" /></div> : <div className="teachers-grid">{teachers.map(item => <article key={item.user.id} className="teacher-card"><div className="teacher-card__portrait"><div>{item.user.firstName[0]}{item.user.lastName[0]}</div><span><CheckCircle2 />{isRTL ? "معتمد" : "Approved"}</span></div><div className="teacher-card__body"><p>{item.application.headline}</p><h2>{item.user.firstName} {item.user.lastName}</h2><div className="teacher-meta"><span><GraduationCap />{item.application.yearsExperience}+ {isRTL ? "سنوات خبرة" : "years"}</span><span><BookOpen />{item.application.ijazat}</span></div><p className="teacher-bio">{item.application.bio}</p><div className="teacher-tags">{item.application.specializations.map((tag: string) => <span key={tag}>{tag}</span>)}</div><Link href={`/contact?tab=trial&teacher=${item.user.id}`}><Button className="academy-button w-full">{isRTL ? "احجز حصة تقييم" : "Book an assessment"}</Button></Link></div></article>)}{!teachers.length && <p>{isRTL ? "ستظهر ملفات المعلمين المعتمدين هنا." : "Approved teacher profiles will appear here."}</p>}</div>}
    <section className="teacher-apply-cta"><div><p className="eyebrow">{isRTL ? "للمعلمين" : "For educators"}</p><h2>{isRTL ? "هل تتوافق خبرتك مع منهج الأكاديمية؟" : "Does your teaching align with our approach?"}</h2><p>{isRTL ? "أنشئ حساب معلم وأرسل ملفك للمراجعة. لن يُنشر أي ملف قبل موافقة الإدارة." : "Create a teacher account and submit your profile for review. Nothing is published before academy approval."}</p></div><Link href="/login?mode=register&role=teacher"><Button variant="outline">{isRTL ? "التقديم كمعلم" : "Apply to teach"}</Button></Link></section>
  </main><Footer /></div>;
}
