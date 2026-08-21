import { Link } from "wouter";
import { ArrowUpRight, BookOpen, Check, ClipboardCheck, HeartHandshake, SearchCheck, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/hooks/use-language";

export default function About() {
  const { isRTL } = useLanguage();
  return <div className="public-site about-editorial"><Navbar /><main>
    <header className="editorial-hero editorial-hero--about"><div><p className="eyebrow"><span />{isRTL ? "عن أكاديمية سلسبيلا" : "About Salsabela Academy"}</p><h1>{isRTL ? <>منهج يحترم القرآن،<br /><em>ووقت المتعلم.</em></> : <>A method that respects the Quran—<br /><em>and the learner's time.</em></>}</h1></div><p>{isRTL ? "بُنيت الأكاديمية حول فكرة بسيطة: لا يكفي أن تكون الحصة جيدة لحظتها؛ يجب أن تترك للطالب طريقًا واضحًا حتى الحصة التالية." : "The academy is built around a simple idea: a lesson should not only feel good in the moment; it should leave the learner with a clear route to the next one."}</p></header>

    <section className="about-manifesto"><div className="about-manifesto__mark"><BookOpen /></div><blockquote>{isRTL ? "نعلّم الفرد أمامنا، لا صورة عامة عن الطالب." : "We teach the person in front of us, not a generic idea of a student."}</blockquote><p>{isRTL ? "لهذا يبدأ المسار بالتقييم، ويُكتب الواجب على قدر الهدف، وتبقى قرارات المنهج قابلة للمراجعة عندما يتغير مستوى الطالب." : "That is why every path begins with assessment, practice is set around the goal, and curriculum decisions stay open to review as the learner develops."}</p></section>

    <section className="about-standards"><header><p className="eyebrow">{isRTL ? "ما نلتزم به" : "Our operating standard"}</p><h2>{isRTL ? "الجودة ليست عبارة في الصفحة الرئيسية." : "Quality is not a sentence on a homepage."}</h2></header><div>
      <article><span>01</span><SearchCheck /><h3>{isRTL ? "تقييم صادق" : "Honest assessment"}</h3><p>{isRTL ? "نحدد ما يعرفه الطالب فعلًا وما يحتاجه الآن، دون وعود مختصرة أو مستوى مفترض." : "We identify what the learner truly knows and needs now, without shortcuts or assumed levels."}</p></article>
      <article><span>02</span><ShieldCheck /><h3>{isRTL ? "اعتماد المعلم" : "Teacher approval"}</h3><p>{isRTL ? "لا يظهر معلم للطلاب قبل مراجعة خبرته ومؤهلاته وطريقته، ويمكن للإدارة إيقاف الملف عند الحاجة." : "No teacher appears publicly before their experience, qualifications and approach are reviewed."}</p></article>
      <article><span>03</span><ClipboardCheck /><h3>{isRTL ? "أثر مكتوب" : "A written record"}</h3><p>{isRTL ? "الحصص والواجبات والتقدم تُحفظ في لوحة الطالب والمعلم بدل أن تضيع في الرسائل." : "Lessons, assignments and progress stay visible in the learner and teacher dashboards."}</p></article>
      <article><span>04</span><HeartHandshake /><h3>{isRTL ? "تعليم برفق وانضباط" : "Kindness with rigour"}</h3><p>{isRTL ? "نصحح بدقة دون إحراج، ونضع هدفًا يمكن تحقيقه دون إضعاف جودة التعلم." : "We correct precisely without embarrassment, and set achievable goals without lowering the standard."}</p></article>
    </div></section>

    <section className="about-governance"><div><p className="eyebrow">{isRTL ? "الأكاديمية تنمو دون أن تفقد معيارها" : "Built to grow without losing its standard"}</p><h2>{isRTL ? "النظام واضح من أول معلم إلى الفريق القادم." : "The process stays clear from the first teacher to the future team."}</h2><p>{isRTL ? "تتحكم الإدارة في قبول المعلمين، ونشر ملفاتهم، وربطهم بالدورات، وبناء المناهج، ومراجعة الجداول والقبول. هذا يجعل التوسع قرارًا منضبطًا، لا إضافة أسماء فقط." : "Administration controls teacher approval, public profiles, course assignment, curriculum, schedules and admissions. Growth becomes a governed decision, not merely adding names."}</p></div><ol><li><span>1</span>{isRTL ? "طلب معلم مفصل" : "Detailed teacher application"}</li><li><span>2</span>{isRTL ? "مراجعة ومقابلة" : "Review and interview"}</li><li><span>3</span>{isRTL ? "اعتماد ونشر متحكم" : "Controlled approval and publication"}</li><li><span>4</span>{isRTL ? "متابعة جودة مستمرة" : "Ongoing quality oversight"}</li></ol></section>

    <section className="catalogue-assessment"><div><p className="eyebrow">{isRTL ? "ابدأ بخطوة صغيرة" : "Begin with one useful step"}</p><h2>{isRTL ? "دعنا نحدد نقطة البداية معك." : "Let us find your starting point with you."}</h2></div><p>{isRTL ? "احجز تقييمًا أوليًا، ثم قرر بهدوء إذا كان أسلوب الأكاديمية مناسبًا لك." : "Book an initial assessment, then decide calmly whether the academy's approach fits you."}</p><Link href="/contact?tab=trial" className="academy-button">{isRTL ? "احجز التقييم" : "Book an assessment"}<ArrowUpRight /></Link></section>
  </main><Footer /></div>;
}
