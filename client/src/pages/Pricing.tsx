import { Link } from "wouter";
import { ArrowUpRight, Check, Clock3, HelpCircle, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/hooks/use-language";

const lessonOptions = [
  { minutes: 30, en: "For younger learners and focused correction", ar: "للصغار والتصحيح المركز" },
  { minutes: 45, en: "A balanced choice for most learning goals", ar: "اختيار متوازن لمعظم الأهداف" },
  { minutes: 60, en: "For advanced study and combined pathways", ar: "للدراسة المتقدمة والمسارات المدمجة" },
];

export default function Pricing() {
  const { isRTL } = useLanguage();
  const common = isRTL ? ["حصة فردية مباشرة", "خطة تعلم ومراجعة", "واجب مناسب بعد الحصة", "متابعة التقدم في لوحة الطالب", "إعادة الجدولة وفق سياسة الأكاديمية"] : ["Private live instruction", "Learning and revision plan", "Appropriate practice after each lesson", "Progress tracking in the student dashboard", "Rescheduling under the academy policy"];
  return <div className="public-site pricing-editorial"><Navbar /><main>
    <header className="editorial-hero editorial-hero--pricing"><div><p className="eyebrow"><span />{isRTL ? "رسوم واضحة" : "Clear tuition"}</p><h1>{isRTL ? <>ادفع مقابل وقت تعليمي<br /><em>له خطة وأثر.</em></> : <>Pay for teaching time<br /><em>with a plan and a record.</em></>}</h1></div><div><p>{isRTL ? "تبدأ الأسعار من 9 دولارات للساعة. يتحدد السعر النهائي بحسب مدة الحصة وعدد اللقاءات والمسار، ونؤكده لك قبل بدء الاشتراك." : "Tuition starts from $9 per hour. The final rate depends on lesson length, frequency and pathway, and is confirmed before enrolment."}</p><span className="pricing-note"><ShieldCheck />{isRTL ? "لا دفع قبل معرفة الخطة والسعر" : "No payment before you know the plan and price"}</span></div></header>

    <section className="lesson-options"><header><p className="eyebrow">{isRTL ? "اختر إيقاعًا مناسبًا" : "Choose a sensible rhythm"}</p><h2>{isRTL ? "مدة الحصة تتبع قدرة المتعلم، لا العكس." : "Lesson length follows the learner—not the other way round."}</h2></header><div>{lessonOptions.map((option, index) => <article key={option.minutes}><span>0{index + 1}</span><Clock3 /><strong>{option.minutes} {isRTL ? "دقيقة" : "minutes"}</strong><p>{isRTL ? option.ar : option.en}</p><Link href={`/contact?tab=enroll&length=${option.minutes}`}>{isRTL ? "اطلب هذه المدة" : "Ask about this length"}<ArrowUpRight /></Link></article>)}</div></section>

    <section className="tuition-includes"><div><p className="eyebrow">{isRTL ? "داخل الاشتراك" : "Included in tuition"}</p><h2>{isRTL ? "ما حول الحصة مهم بقدر الحصة نفسها." : "What surrounds the lesson matters just as much."}</h2><p>{isRTL ? "لا نستخدم قوائم مزايا مبالغًا فيها. هذه هي عناصر الخدمة الأساسية التي نلتزم بها." : "No inflated feature list. These are the core parts of the service we commit to."}</p></div><ul>{common.map(item => <li key={item}><Check />{item}</li>)}</ul></section>

    <section className="pricing-process"><header><p className="eyebrow">{isRTL ? "قبل الدفع" : "Before payment"}</p><h2>{isRTL ? "ثلاث قرارات واضحة." : "Three decisions, made clearly."}</h2></header><ol><li><b>1</b><div><strong>{isRTL ? "التقييم" : "Assessment"}</strong><p>{isRTL ? "نحدد المستوى والهدف." : "We establish level and goal."}</p></div></li><li><b>2</b><div><strong>{isRTL ? "التوصية" : "Recommendation"}</strong><p>{isRTL ? "نقترح مدة الحصة وعددها." : "We suggest lesson length and frequency."}</p></div></li><li><b>3</b><div><strong>{isRTL ? "التأكيد" : "Confirmation"}</strong><p>{isRTL ? "تعرف الجدول والتكلفة ثم تختار." : "You see the schedule and cost, then choose."}</p></div></li></ol></section>

    <section className="pricing-faq"><header><HelpCircle /><div><p className="eyebrow">{isRTL ? "أسئلة عملية" : "Practical questions"}</p><h2>{isRTL ? "ما تحتاج معرفته قبل أن تبدأ." : "What you need to know before starting."}</h2></div></header><div><details open><summary>{isRTL ? "هل توجد حصة تجريبية؟" : "Is there a trial lesson?"}</summary><p>{isRTL ? "نعم، يمكنك طلب جلسة تقييم أولية مجانية. نستخدمها لتحديد المستوى والخطة المناسبة." : "Yes. You can request a free initial assessment used to identify level and a suitable plan."}</p></details><details><summary>{isRTL ? "هل يمكن تغيير مدة الحصة؟" : "Can lesson length change?"}</summary><p>{isRTL ? "نعم، تتغير بعد الاتفاق مع الإدارة والمعلم وبحسب حاجة الطالب وتوفر المواعيد." : "Yes, after agreement with the academy and teacher, based on learner need and availability."}</p></details><details><summary>{isRTL ? "هل السعر نفسه لكل طالب؟" : "Is every learner charged the same?"}</summary><p>{isRTL ? "السعر الأساسي معلن، لكن التكلفة الشهرية تتأثر بطول الحصة وعدد اللقاءات. تحصل على السعر المحدد كتابيًا قبل البدء." : "The starting rate is public, while monthly cost depends on length and frequency. You receive the exact price in writing first."}</p></details></div></section>

    <section className="catalogue-assessment"><div><p className="eyebrow">{isRTL ? "ابدأ دون التزام" : "Start without obligation"}</p><h2>{isRTL ? "اطلب التقييم، ثم اختر وأنت تعرف التفاصيل." : "Request the assessment, then choose with the details in hand."}</h2></div><p>{isRTL ? "لا تحتاج إلى اختيار باقة قبل أن نفهم هدفك." : "You do not need to choose a package before we understand your goal."}</p><Link href="/contact?tab=trial" className="academy-button">{isRTL ? "طلب التقييم المجاني" : "Request a free assessment"}<ArrowUpRight /></Link></section>
  </main><Footer /></div>;
}
