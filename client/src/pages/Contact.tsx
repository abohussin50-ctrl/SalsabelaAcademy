import { useMemo, useState } from "react";
import { Check, Clock3, Loader2, Mail, MapPin, Send } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCourses } from "@/hooks/use-courses";
import { useCreateInquiry } from "@/hooks/use-inquiries";
import { useLanguage } from "@/hooks/use-language";

type FormState = { name: string; email: string; phone: string; courseInterest: string; message: string };

export default function Contact() {
  const { isRTL } = useLanguage();
  const { data: courses = [] } = useCourses();
  const query = new URLSearchParams(window.location.search);
  const [type, setType] = useState<"trial" | "enroll">(query.get("tab") === "enroll" ? "enroll" : "trial");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const initialCourse = query.get("course") || "";
  const [form, setForm] = useState<FormState>({ name: "", email: "", phone: "", courseInterest: initialCourse, message: "" });
  const mutation = useCreateInquiry(isRTL ? "ar" : "en");
  const timezone = useMemo(() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return "UTC"; } }, []);

  function update(key: keyof FormState, value: string) { setForm(current => ({ ...current, [key]: value })); }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError("");
    if (form.name.trim().length < 2 || !form.email.includes("@") || !form.courseInterest) { setError(isRTL ? "أكمل الاسم والبريد والمسار المطلوب." : "Complete your name, email and pathway."); return; }
    try { await mutation.mutateAsync({ ...form, inquiryType: type, selectedPlan: query.get("length") || undefined }); setSubmitted(true); }
    catch (reason) { setError(reason instanceof Error ? reason.message : (isRTL ? "تعذر إرسال الطلب" : "Could not send request")); }
  }

  return <div className="public-site contact-editorial"><Navbar /><main>
    <header className="contact-header"><div><p className="eyebrow"><span />{isRTL ? "خطوتك الأولى" : "Your first step"}</p><h1>{isRTL ? <>أخبرنا أين أنت الآن.<br /><em>ونرتّب ما بعد ذلك.</em></> : <>Tell us where you are now.<br /><em>We will organise what comes next.</em></>}</h1><p>{isRTL ? "لا تحتاج أن تعرف اسم الدورة أو مستواك بدقة. اكتب هدفك، وسنستخدم التقييم لتحديد البداية." : "You do not need to know the exact course or your level. Tell us the goal and we will use the assessment to find the start."}</p></div><aside><div><Mail /><span><small>{isRTL ? "البريد" : "Email"}</small><a href="mailto:abohussin50@gmail.com">abohussin50@gmail.com</a></span></div><div><MapPin /><span><small>{isRTL ? "المكان" : "Location"}</small><strong>{isRTL ? "أكاديمية عبر الإنترنت" : "Online academy · worldwide"}</strong></span></div><div><Clock3 /><span><small>{isRTL ? "منطقتك الزمنية" : "Your timezone"}</small><strong>{timezone}</strong></span></div></aside></header>

    <section className="contact-workspace">
      <div className="contact-process"><p className="eyebrow">{isRTL ? "ماذا يحدث بعد الإرسال؟" : "What happens after you send?"}</p><ol><li><span>1</span><div><strong>{isRTL ? "نراجع الطلب" : "We review the request"}</strong><p>{isRTL ? "نقرأ الهدف والعمر والوقت المناسب." : "We read the goal, age and suitable time."}</p></div></li><li><span>2</span><div><strong>{isRTL ? "نتواصل للتنسيق" : "We arrange the assessment"}</strong><p>{isRTL ? "نتفق على موعد مناسب لمنطقتك." : "We agree a time that works in your timezone."}</p></div></li><li><span>3</span><div><strong>{isRTL ? "تستلم التوصية" : "You receive a recommendation"}</strong><p>{isRTL ? "مسار ومدة وسعر واضح قبل أي التزام." : "A clear path, lesson length and price before commitment."}</p></div></li></ol></div>

      {submitted ? <div className="contact-success"><div><Check /></div><p className="eyebrow">{isRTL ? "وصل طلبك" : "Request received"}</p><h2>{isRTL ? "شكرًا، سنراجع التفاصيل ونتواصل معك." : "Thank you. We will review the details and contact you."}</h2><p>{isRTL ? "احتفظ بهذه الصفحة مفتوحة إن أردت، ولا حاجة لإرسال الطلب مرة أخرى." : "There is no need to submit the form again."}</p><button onClick={() => { setSubmitted(false); setForm({ name:"", email:"", phone:"", courseInterest:"", message:"" }); }}>{isRTL ? "إرسال طلب آخر" : "Send another request"}</button></div> : <form className="contact-form" onSubmit={submit}>
        <div className="contact-tabs"><button type="button" className={type === "trial" ? "active" : ""} onClick={() => setType("trial")}>{isRTL ? "تقييم مجاني" : "Free assessment"}</button><button type="button" className={type === "enroll" ? "active" : ""} onClick={() => setType("enroll")}>{isRTL ? "طلب اشتراك" : "Enrolment enquiry"}</button></div>
        <header><p className="eyebrow">{type === "trial" ? (isRTL ? "طلب تقييم" : "Assessment request") : (isRTL ? "طلب اشتراك" : "Enrolment enquiry")}</p><h2>{isRTL ? "بعض التفاصيل لنبدأ بشكل صحيح." : "A few details to begin properly."}</h2></header>
        <div className="contact-form__grid"><label><span>{isRTL ? "الاسم" : "Name"}</span><input value={form.name} onChange={e => update("name", e.target.value)} required autoComplete="name" /></label><label><span>{isRTL ? "البريد الإلكتروني" : "Email"}</span><input type="email" value={form.email} onChange={e => update("email", e.target.value)} required autoComplete="email" /></label></div>
        <div className="contact-form__grid"><label><span>{isRTL ? "الهاتف (اختياري)" : "Phone (optional)"}</span><input value={form.phone} onChange={e => update("phone", e.target.value)} autoComplete="tel" /></label><label><span>{isRTL ? "المسار الأقرب لهدفك" : "Closest pathway to your goal"}</span><select value={form.courseInterest} onChange={e => update("courseInterest", e.target.value)} required><option value="">{isRTL ? "اختر أو اترك لنا التوجيه" : "Choose a pathway"}</option><option value="Help me choose">{isRTL ? "أحتاج مساعدتكم للاختيار" : "Help me choose"}</option>{courses.map(course => <option value={course.title} key={course.id}>{isRTL ? course.titleAr || course.title : course.title}</option>)}</select></label></div>
        <label><span>{isRTL ? "العمر والمستوى والهدف والوقت المناسب" : "Age, current level, goal and suitable time"}</span><textarea rows={6} value={form.message} onChange={e => update("message", e.target.value)} placeholder={isRTL ? "مثال: طالب عمره 12 سنة، يقرأ ببطء، والهدف تحسين التلاوة مساءً…" : "Example: learner aged 12, reads slowly, wants to improve recitation, evenings work best…"} /></label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <footer><p>{isRTL ? "تُستخدم بياناتك للرد على هذا الطلب وإدارة القبول فقط." : "Your details are used only to reply and manage this admission request."}</p><button className="academy-button" disabled={mutation.isPending}>{mutation.isPending ? <Loader2 className="animate-spin" /> : <Send />}{isRTL ? "إرسال الطلب" : "Send request"}</button></footer>
      </form>}
    </section>
  </main><Footer /></div>;
}
