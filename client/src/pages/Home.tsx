import { Link } from "wouter";
import {
  ArrowDown, ArrowUpRight, BookOpen, CalendarCheck2, Check, ChevronRight, CirclePlay, ClipboardCheck,
  Headphones, Languages, MessageSquareText, Mic2, ShieldCheck, Sparkles, UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useCourses } from "@/hooks/use-courses";
import { useLanguage } from "@/hooks/use-language";

export default function Home() {
  const { isRTL } = useLanguage();
  const { data: courses = [] } = useCourses();

  return <div className="public-site">
    <Navbar />
    <main>
      <section className="academy-hero">
        <div className="academy-hero__copy">
          <p className="eyebrow"><span />{isRTL ? "تعليم فردي مباشر · قرآن وعربية" : "Live one-to-one teaching · Quran & Arabic"}</p>
          <h1>{isRTL ? <>تعلّم القرآن <em>بخطة واضحة،</em><br />ومعلم يعرف أين تبدأ.</> : <>Learn the Quran with <em>direction,</em><br />not guesswork.</>}</h1>
          <p className="hero-lead">{isRTL ? "نبدأ بتقييم حقيقي، ثم نبني لك مسارًا يناسب مستواك ووقتك وهدفك—مع متابعة بعد كل حصة." : "We begin with a real assessment, then build a path around your level, time and goal—with useful follow-up after every lesson."}</p>
          <div className="hero-actions"><Link href="/contact?tab=trial"><Button className="academy-button academy-button--large">{isRTL ? "احجز تقييمك المجاني" : "Book your free assessment"}<ArrowUpRight /></Button></Link><Link href="/courses" className="text-link">{isRTL ? "استكشف المسارات" : "Explore learning paths"}<ArrowDown /></Link></div>
          <div className="hero-proof"><span><ShieldCheck />{isRTL ? "معلمون يُراجعون قبل الظهور" : "Teachers reviewed before publication"}</span><span><CalendarCheck2 />{isRTL ? "مواعيد حسب منطقتك" : "Your local timezone"}</span></div>
        </div>

        <div className="academy-hero__visual" aria-label={isRTL ? "نموذج لخطة طالب" : "Example student learning plan"}>
          <div className="visual-arch" />
          <div className="lesson-journal">
            <header><div className="journal-seal"><BookOpen /></div><div><span>{isRTL ? "خطة هذا الأسبوع" : "This week's plan"}</span><strong>{isRTL ? "الحفظ والمراجعة" : "Memorisation & review"}</strong></div><b>03</b></header>
            <div className="journal-rule" />
            <section className="journal-goal"><span>{isRTL ? "الهدف" : "FOCUS"}</span><p>{isRTL ? "سورة النبأ · الآيات 1–16" : "Surah An-Naba · verses 1–16"}</p></section>
            <div className="journal-checks">
              <div className="done"><Check /><span><strong>{isRTL ? "استماع موجه" : "Guided listening"}</strong><small>{isRTL ? "3 مرات بصوت القارئ" : "3 repetitions with reciter"}</small></span></div>
              <div className="done"><Check /><span><strong>{isRTL ? "تسميع مع المعلم" : "Recite with teacher"}</strong><small>{isRTL ? "تصحيح مواضع الوقف" : "Correct stopping points"}</small></span></div>
              <div><span className="journal-dot" /><span><strong>{isRTL ? "مراجعة متباعدة" : "Spaced review"}</strong><small>{isRTL ? "بعد 1، 3، 7 أيام" : "After 1, 3 and 7 days"}</small></span></div>
            </div>
            <footer><div className="teacher-mini"><span>YM</span><div><small>{isRTL ? "معلمك" : "Your teacher"}</small><strong>Yusuf Mahmoud</strong></div></div><button><CirclePlay />{isRTL ? "الحصة القادمة" : "Next lesson"}</button></footer>
          </div>
          <div className="floating-note floating-note--audio"><Mic2 /><span><small>{isRTL ? "واجب صوتي" : "Audio assignment"}</small><strong>{isRTL ? "جاهز للمراجعة" : "Ready for review"}</strong></span></div>
          <div className="floating-note floating-note--progress"><span>42%</span><div><small>{isRTL ? "ثبات الحفظ" : "Retention"}</small><div><i /></div></div></div>
        </div>
      </section>

      <section className="academy-principles"><div className="principle-intro"><p className="eyebrow">{isRTL ? "ليست حصة عابرة" : "More than a video call"}</p><h2>{isRTL ? "التعليم الجيد له إيقاع يمكن رؤيته." : "Good teaching has a rhythm you can see."}</h2></div><div className="principle-list">
        <article><span>01</span><div><UserCheck /><h3>{isRTL ? "تقييم قبل الخطة" : "Assess before planning"}</h3><p>{isRTL ? "لا نضع كل الطلاب في المنهج نفسه. نحدد موضع البداية والهدف أولًا." : "We do not place every learner into the same sequence. First we find the right starting point."}</p></div></article>
        <article><span>02</span><div><Headphones /><h3>{isRTL ? "تصحيح أثناء التلاوة" : "Correction while reciting"}</h3><p>{isRTL ? "المعلم يسمع ويصحح ويشرح الخطأ بطريقة تستطيع تطبيقها في المرة التالية." : "Your teacher listens, corrects and explains the change so you can apply it next time."}</p></div></article>
        <article><span>03</span><div><ClipboardCheck /><h3>{isRTL ? "متابعة بين الحصص" : "Follow-through between lessons"}</h3><p>{isRTL ? "واجب واضح، ومراجعة منظمة، وتقرير مختصر يمنع ضياع التقدم." : "A clear assignment, structured revision and a concise report keep progress from slipping away."}</p></div></article>
      </div></section>

      <section className="programme-section">
        <header className="section-editorial-heading"><div><p className="eyebrow">{isRTL ? "اختر نقطة البداية" : "Choose a starting point"}</p><h2>{isRTL ? "مسارات لها بداية ووجهة." : "Pathways with a beginning and a destination."}</h2></div><p>{isRTL ? "يمكن دمج أكثر من هدف في خطة شخصية بعد حصة التقييم." : "More than one goal can be combined into a personal plan after your assessment."}</p></header>
        <div className="programme-list">{courses.slice(0, 6).map((course, index) => <Link key={course.id} href={`/courses/${course.id}`} className="programme-row"><span className="programme-index">0{index + 1}</span><div className={`programme-symbol programme-symbol--${course.category}`}>{course.category === "arabic" ? <Languages /> : course.category === "tajweed" ? <Headphones /> : <BookOpen />}</div><div className="programme-copy"><span>{course.level}</span><h3>{isRTL ? course.titleAr || course.title : course.title}</h3><p>{isRTL ? course.descriptionAr || course.description : course.description}</p></div><div className="programme-meta"><span>{isRTL ? course.durationAr || course.duration : course.duration}</span><ArrowUpRight /></div></Link>)}</div>
        <div className="programme-footer"><Link href="/courses">{isRTL ? "عرض جميع البرامج" : "View all programmes"}<ChevronRight /></Link></div>
      </section>

      <section className="method-section">
        <div className="method-copy"><p className="eyebrow">{isRTL ? "كيف تبدأ" : "How it works"}</p><h2>{isRTL ? "من أول رسالة إلى أول تقدم ملحوظ." : "From first message to meaningful progress."}</h2><p>{isRTL ? "نحافظ على العملية بسيطة للعائلة، ودقيقة للمعلم، وواضحة للطالب." : "The process stays simple for families, precise for teachers and clear for the learner."}</p><Link href="/contact?tab=trial"><Button variant="outline">{isRTL ? "ابدأ بطلب التقييم" : "Start with an assessment"}<ArrowUpRight /></Button></Link></div>
        <ol className="method-steps"><li><span>1</span><div><strong>{isRTL ? "أخبرنا بهدفك" : "Tell us your goal"}</strong><p>{isRTL ? "العمر، المستوى، اللغة والوقت المناسب." : "Age, current level, language and preferred time."}</p></div></li><li><span>2</span><div><strong>{isRTL ? "نحدد نقطة البداية" : "We find the starting point"}</strong><p>{isRTL ? "حصة تقييم قصيرة تكشف الأولويات بوضوح." : "A short assessment reveals the real priorities."}</p></div></li><li><span>3</span><div><strong>{isRTL ? "تبدأ خطتك" : "Your plan begins"}</strong><p>{isRTL ? "حصص مباشرة، واجبات مناسبة، ومراجعة مستمرة." : "Live lessons, suitable practice and steady review."}</p></div></li></ol>
      </section>

      <section className="portal-preview-section">
        <header><p className="eyebrow">{isRTL ? "بعد التسجيل" : "After enrolment"}</p><h2>{isRTL ? "لا تسأل: أين وصلت؟ لوحتك تخبرك." : "Never wonder where you are. Your dashboard keeps the record."}</h2></header>
        <div className="portal-preview-window"><div className="preview-sidebar"><div className="preview-logo"><BookOpen /></div>{[BookOpen, CalendarCheck2, ClipboardCheck, MessageSquareText].map((Icon, index) => <span className={index === 0 ? "active" : ""} key={index}><Icon /></span>)}</div><div className="preview-content"><div className="preview-greeting"><div><small>{isRTL ? "صباح الخير، عمر" : "Good morning, Omar"}</small><strong>{isRTL ? "خطتك تتحرك بثبات." : "Your plan is moving steadily."}</strong></div><span>42%</span></div><div className="preview-grid"><article><small>{isRTL ? "الحصة القادمة" : "NEXT LESSON"}</small><strong>{isRTL ? "سورة النبأ · مراجعة" : "Surah An-Naba · review"}</strong><p><CalendarCheck2 />Tomorrow · 6:30 PM</p><button><CirclePlay />{isRTL ? "دخول الحصة" : "Join lesson"}</button></article><article><small>{isRTL ? "هدف هذا الأسبوع" : "WEEKLY FOCUS"}</small><strong>{isRTL ? "تثبيت الآيات 1–16" : "Retain verses 1–16"}</strong><div className="mini-progress"><i /><i /><i /><i /></div><p>{isRTL ? "3 من 4 مهام مكتملة" : "3 of 4 tasks complete"}</p></article></div></div></div>
        <div className="portal-preview-notes"><span><Check />{isRTL ? "الطالب يرى حصصه وواجباته" : "Students see lessons and assignments"}</span><span><Check />{isRTL ? "المعلم يتابع كل طالب" : "Teachers track every learner"}</span><span><Check />{isRTL ? "الإدارة تراجع الجودة" : "The academy reviews quality"}</span></div>
      </section>

      <section className="teacher-standard-section"><div className="teacher-standard__number">04</div><div><p className="eyebrow">{isRTL ? "معيار المعلم" : "The teacher standard"}</p><h2>{isRTL ? "الخبرة مهمة. وطريقة نقلها أهم." : "Knowledge matters. So does the way it is taught."}</h2><p>{isRTL ? "لا يظهر ملف معلم للطلاب تلقائيًا. تراجع الإدارة خبرته وتخصصه وطريقته، ثم تتحكم في الدورات التي يستطيع تدريسها." : "A teacher profile is never published automatically. The academy reviews experience, focus and teaching approach, then controls which programmes that teacher can offer."}</p><div><span><Check />{isRTL ? "مراجعة الملف والمؤهلات" : "Profile and credential review"}</span><span><Check />{isRTL ? "تحديد التخصص والفئات العمرية" : "Specialisation and age-group fit"}</span><span><Check />{isRTL ? "مراقبة الالتزام وتقارير الحصص" : "Ongoing lesson-report oversight"}</span></div><Link href="/teachers">{isRTL ? "تعرّف على المعلمين" : "Meet the teachers"}<ArrowUpRight /></Link></div></section>

      <section className="final-invitation"><div className="invitation-mark"><Sparkles /></div><div><p className="eyebrow">{isRTL ? "البداية بسيطة" : "A simple beginning"}</p><h2>{isRTL ? "دعنا نحدد خطوتك التالية بدقة." : "Let us find your precise next step."}</h2><p>{isRTL ? "أرسل هدفك وموعدك المناسب. سنرتب حصة تقييم مجانية ونقترح المسار الأنسب دون التزام." : "Share your goal and preferred time. We will arrange a free assessment and recommend the most suitable path, with no commitment."}</p></div><Link href="/contact?tab=trial"><Button className="academy-button academy-button--large">{isRTL ? "احجز حصة التقييم" : "Book the assessment"}<ArrowUpRight /></Button></Link></section>
    </main>
    <Footer />
  </div>;
}
