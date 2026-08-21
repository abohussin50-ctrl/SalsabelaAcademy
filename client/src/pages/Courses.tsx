import { Link } from "wouter";
import { ArrowUpRight, BookOpen, Check, Clock3, Headphones, Languages, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCourses } from "@/hooks/use-courses";
import { useLanguage } from "@/hooks/use-language";

const icons: Record<string, typeof BookOpen> = { quran: BookOpen, tajweed: Headphones, arabic: Languages };

export default function Courses() {
  const { data: courses = [], isLoading } = useCourses();
  const { isRTL } = useLanguage();

  return <div className="public-site catalogue-page">
    <Navbar />
    <main>
      <header className="editorial-hero editorial-hero--catalogue">
        <div><p className="eyebrow"><span />{isRTL ? "مناهج الأكاديمية" : "Academy pathways"}</p><h1>{isRTL ? <>لا نبيع دورة جاهزة.<br /><em>نبني نقطة بداية صحيحة.</em></> : <>Not an off-the-shelf course.<br /><em>The right place to begin.</em></>}</h1></div>
        <div><p>{isRTL ? "كل مسار له هدف واضح، لكن ترتيب الدروس وسرعتها يُضبطان بعد التقييم. يمكن الجمع بين القرآن والتجويد والعربية في خطة واحدة." : "Each pathway has a clear destination, while lesson order and pace are adjusted after assessment. Quran, Tajweed and Arabic can be combined in one plan."}</p><div className="editorial-trust"><span><Check />{isRTL ? "حصص فردية مباشرة" : "Private live lessons"}</span><span><Check />{isRTL ? "متابعة بعد كل حصة" : "Follow-up after every lesson"}</span></div></div>
      </header>

      <section className="catalogue-list" aria-busy={isLoading}>
        {isLoading && <div className="catalogue-loading"><Loader2 className="animate-spin" />{isRTL ? "نرتب المسارات…" : "Preparing pathways…"}</div>}
        {courses.map((course, index) => {
          const Icon = icons[course.category] || BookOpen;
          const title = isRTL ? course.titleAr || course.title : course.title;
          const description = isRTL ? course.descriptionAr || course.description : course.description;
          const duration = isRTL ? course.durationAr || course.duration : course.duration;
          const level = isRTL ? course.levelAr || course.level : course.level;
          return <article className="catalogue-item" key={course.id}>
            <span className="catalogue-item__number">0{index + 1}</span>
            <div className="catalogue-item__icon"><Icon /></div>
            <div className="catalogue-item__copy"><p>{course.category.replace("-", " ")} · {level}</p><h2>{title}</h2><span>{description}</span></div>
            <div className="catalogue-item__meta"><span><Clock3 />{duration}</span><strong>{course.price}</strong></div>
            <Link href={`/courses/${course.id}`} aria-label={`${isRTL ? "تفاصيل" : "Details"}: ${title}`}><ArrowUpRight /></Link>
          </article>;
        })}
      </section>

      <section className="catalogue-assessment">
        <div><p className="eyebrow">{isRTL ? "غير متأكد من المسار؟" : "Not sure which path fits?"}</p><h2>{isRTL ? "هذا بالضبط ما تكشفه حصة التقييم." : "That is exactly what the assessment is for."}</h2></div>
        <p>{isRTL ? "نستمع لقراءتك، نفهم هدفك ووقتك، ثم نرسل لك توصية واضحة دون إلزام." : "We listen to your current reading, understand your goal and time, then send a clear recommendation without obligation."}</p>
        <Link href="/contact?tab=trial" className="academy-button">{isRTL ? "احجز التقييم" : "Book the assessment"}<ArrowUpRight /></Link>
      </section>
    </main>
    <Footer />
  </div>;
}
