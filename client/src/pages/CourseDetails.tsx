import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "wouter";
import { ArrowLeft, ArrowUpRight, BookOpen, Check, Clock3, Headphones, Layers3, Loader2, MessageSquareText, UserCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCourse } from "@/hooks/use-courses";
import { useLanguage } from "@/hooks/use-language";

const outcomes: Record<string, { en: string[]; ar: string[] }> = {
  quran: { en: ["Accurate reading with direct correction", "A realistic memorisation and revision rhythm", "Teacher notes that make the next practice clear"], ar: ["قراءة صحيحة مع تصحيح مباشر", "إيقاع واقعي للحفظ والمراجعة", "ملاحظات واضحة للتدريب التالي"] },
  tajweed: { en: ["Recognise the rule in real recitation", "Hear and reproduce articulation differences", "Apply rules without interrupting fluency"], ar: ["تمييز الحكم داخل التلاوة الحقيقية", "سماع فروق المخارج وتطبيقها", "تطبيق الأحكام دون تعطيل الطلاقة"] },
  arabic: { en: ["Read and understand at an appropriate level", "Build usable vocabulary in context", "Grow listening and speaking alongside grammar"], ar: ["القراءة والفهم في المستوى المناسب", "بناء مفردات قابلة للاستخدام", "تنمية الاستماع والمحادثة مع القواعد"] },
};

export default function CourseDetails() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data: course, isLoading } = useCourse(id);
  const { isRTL } = useLanguage();
  const { data: curriculum = [] } = useQuery<any[]>({
    queryKey: ["course-curriculum", id],
    enabled: Number.isInteger(id) && id > 0,
    queryFn: async () => { const response = await fetch(`/api/courses/${id}/curriculum`); if (!response.ok) throw new Error("Curriculum unavailable"); return response.json(); },
  });

  if (isLoading) return <div className="portal-loading"><Loader2 className="animate-spin" /></div>;
  if (!course) return <main className="application-status-page"><BookOpen className="status-seal" /><h1>{isRTL ? "المسار غير موجود" : "Pathway not found"}</h1><Link href="/courses" className="text-link"><ArrowLeft />{isRTL ? "العودة إلى المسارات" : "Back to pathways"}</Link></main>;

  const title = isRTL ? course.titleAr || course.title : course.title;
  const description = isRTL ? course.descriptionAr || course.description : course.description;
  const duration = isRTL ? course.durationAr || course.duration : course.duration;
  const level = isRTL ? course.levelAr || course.level : course.level;
  const classDetails = isRTL ? course.classDetailsAr || course.classDetails : course.classDetails;
  const list = outcomes[course.category] || outcomes.quran;

  return <div className="public-site pathway-page"><Navbar /><main>
    <header className="pathway-hero">
      <div className="pathway-hero__copy"><Link href="/courses" className="pathway-back"><ArrowLeft />{isRTL ? "كل المسارات" : "All pathways"}</Link><p className="eyebrow"><span />{course.category.replace("-", " ")} · {level}</p><h1>{title}</h1><p>{description}</p><div className="hero-actions"><Link href={`/contact?tab=trial&course=${encodeURIComponent(course.title)}`} className="academy-button academy-button--large">{isRTL ? "احجز تقييم هذا المسار" : "Assess me for this pathway"}<ArrowUpRight /></Link></div></div>
      <aside className="pathway-brief"><header><BookOpen /><span>{isRTL ? "ملخص المسار" : "Pathway brief"}</span></header><dl><div><dt>{isRTL ? "المستوى" : "Level"}</dt><dd>{level}</dd></div><div><dt>{isRTL ? "الإيقاع" : "Pace"}</dt><dd>{duration}</dd></div><div><dt>{isRTL ? "صيغة الحصة" : "Lesson format"}</dt><dd>{classDetails}</dd></div><div><dt>{isRTL ? "الرسوم" : "Tuition"}</dt><dd>{course.price}</dd></div></dl><footer><UserCheck /><p>{isRTL ? "يُسند المعلم بعد مراجعة هدفك ووقت الحصة المناسب." : "Teacher matching follows your goal and preferred lesson time."}</p></footer></aside>
    </header>

    <section className="pathway-outcomes"><div><p className="eyebrow">{isRTL ? "النتيجة المقصودة" : "What this pathway builds"}</p><h2>{isRTL ? "تقدّم يمكن شرحه، لا مجرد حصص تمضي." : "Progress you can explain, not lessons that simply pass."}</h2></div><ol>{(isRTL ? list.ar : list.en).map((item, index) => <li key={item}><span>0{index + 1}</span><Check /><p>{item}</p></li>)}</ol></section>

    <section className="pathway-curriculum"><header><div><p className="eyebrow">{isRTL ? "خريطة المنهج" : "Curriculum map"}</p><h2>{isRTL ? "مسار ظاهر لك، ومرن لمعلمك." : "Visible to you. Adaptable by your teacher."}</h2></div><p>{isRTL ? "تعرض اللوحة الوحدات المنشورة فقط، بينما يستطيع المعلم ترتيب الأنشطة والواجبات وفق أدائك." : "Your dashboard shows published units while your teacher can adjust activities and practice to your performance."}</p></header><div className="curriculum-public-list">{curriculum.map((node, index) => <article key={node.id} className={`curriculum-public-item curriculum-public-item--${node.type}`}><span>{String(index + 1).padStart(2,"0")}</span><div><p>{node.type}</p><h3>{isRTL ? node.titleAr || node.title : node.title}</h3><small>{isRTL ? node.descriptionAr || node.description : node.description}</small></div><strong><Clock3 />{node.estimatedMinutes} {isRTL ? "د" : "min"}</strong></article>)}{!curriculum.length && <div className="curriculum-personal"><Layers3 /><div><h3>{isRTL ? "يُبنى التسلسل بعد التقييم" : "The sequence is set after assessment"}</h3><p>{isRTL ? "سيظهر المنهج المنشور هنا بمجرد اعتماده لهذا المسار." : "Published curriculum will appear here once it is approved for this pathway."}</p></div></div>}</div></section>

    <section className="pathway-rhythm"><div><Headphones /><span>01</span><h3>{isRTL ? "نسمع" : "Listen"}</h3><p>{isRTL ? "تلاوة أو قراءة تكشف نقطة البداية." : "A recitation or reading reveals the starting point."}</p></div><div><MessageSquareText /><span>02</span><h3>{isRTL ? "نصحح" : "Correct"}</h3><p>{isRTL ? "تصحيح مفهوم يمكنك تكراره وحدك." : "Useful correction you can repeat independently."}</p></div><div><BookOpen /><span>03</span><h3>{isRTL ? "نثبت" : "Retain"}</h3><p>{isRTL ? "واجب قصير ومراجعة في موعدها." : "Short practice and review at the right interval."}</p></div></section>

    <section className="catalogue-assessment"><div><p className="eyebrow">{isRTL ? "الخطوة التالية" : "Your next step"}</p><h2>{isRTL ? "ابدأ بتقييم، لا بتخمين المستوى." : "Start with an assessment, not a guessed level."}</h2></div><p>{isRTL ? "نرسل لك بعد الجلسة توصية بالمسار والإيقاع والمعلم المناسب." : "After the session, we recommend the pathway, pace and suitable teacher."}</p><Link href="/contact?tab=trial" className="academy-button">{isRTL ? "طلب تقييم مجاني" : "Request a free assessment"}<ArrowUpRight /></Link></section>
  </main><Footer /></div>;
}
