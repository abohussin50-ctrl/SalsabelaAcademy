import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Award, BookMarked, CheckCircle2, ChevronRight, FileCheck2, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { apiRequest } from "@/lib/queryClient";

const specializationOptions = ["Quran Reading", "Tajweed", "Hifz", "Noorani Qaida", "Arabic", "Tafsir"];
const languageOptions = ["Arabic", "English", "French", "German", "Spanish", "Urdu"];
const ageOptions = ["Children", "Teens", "Adults"];

type ApplicationForm = {
  country: string; headline: string; bio: string; yearsExperience: string; education: string; ijazat: string;
  introductionUrl: string; languages: string[]; specializations: string[]; ageGroups: string[];
};

export default function TeacherApplicationPage() {
  const { user, loading } = useAuth();
  const { isRTL } = useLanguage();
  const [, navigate] = useLocation();
  const [existing, setExisting] = useState<any>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<ApplicationForm>({ country: "", headline: "", bio: "", yearsExperience: "", education: "", ijazat: "", introductionUrl: "", languages: [], specializations: [], ageGroups: [] });

  useEffect(() => {
    if (!loading && !user) navigate("/login");
    if (!loading && user && user.role !== "teacher") navigate("/dashboard");
  }, [loading, user]);

  useEffect(() => {
    if (!user || user.role !== "teacher") return;
    fetch("/api/teacher/application", { credentials: "include", cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        setExisting(data);
        if (data) setForm({
          country: data.country || "", headline: data.headline || "", bio: data.bio || "", yearsExperience: String(data.yearsExperience ?? ""), education: data.education || "", ijazat: data.ijazat || "", introductionUrl: data.introductionUrl || "", languages: data.languages || [], specializations: data.specializations || [], ageGroups: data.ageGroups || [],
        });
      })
      .finally(() => setChecking(false));
  }, [user]);

  function toggle(key: "languages" | "specializations" | "ageGroups", value: string) {
    setForm(current => ({ ...current, [key]: current[key].includes(value) ? current[key].filter(item => item !== value) : [...current[key], value] }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const response = await apiRequest("POST", "/api/teacher/application", {
        ...form,
        yearsExperience: Number(form.yearsExperience),
        introductionUrl: form.introductionUrl || null,
        documentUrls: [], availability: {},
      });
      const data = await response.json();
      setExisting(data); setSubmitted(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not submit application");
    } finally { setBusy(false); }
  }

  if (loading || checking) return <div className="portal-loading"><Loader2 className="animate-spin" /></div>;

  if (submitted || (existing && existing.status !== "rejected" && existing.status !== "submitted")) {
    const labels: Record<string, string> = { submitted: isRTL ? "تم استلام الطلب" : "Application received", review: isRTL ? "قيد مراجعة الوثائق" : "Document review", interview: isRTL ? "مرحلة المقابلة" : "Interview stage", trial_lesson: isRTL ? "الحصة التجريبية" : "Trial lesson", approved: isRTL ? "معلم معتمد" : "Approved teacher", suspended: isRTL ? "موقوف مؤقتًا" : "Temporarily suspended" };
    return (
      <main className="application-status-page">
        <div className="status-seal"><FileCheck2 /></div>
        <p className="eyebrow">{isRTL ? "طلب الانضمام" : "Teacher application"}</p>
        <h1>{labels[existing?.status || "submitted"]}</h1>
        <p>{isRTL ? "ستراجع الإدارة مؤهلاتك وخبرتك، ولن يظهر ملفك للطلاب قبل اكتمال الاعتماد." : "The academy will review your experience and qualifications. Your profile will not appear to students until approval is complete."}</p>
        <div className="application-steps">
          {[isRTL ? "البيانات" : "Profile", isRTL ? "المراجعة" : "Review", isRTL ? "المقابلة" : "Interview", isRTL ? "الاعتماد" : "Approval"].map((step, index) => <div className={index === 0 || existing?.status === "approved" ? "done" : ""} key={step}><span>{index + 1}</span>{step}</div>)}
        </div>
        <Link href="/dashboard"><Button className="academy-button">{isRTL ? "العودة إلى اللوحة" : "Go to dashboard"}<ChevronRight /></Button></Link>
      </main>
    );
  }

  return (
    <main className="teacher-application-page">
      <header className="application-header">
        <Link href="/" className="application-brand"><BookMarked /><span>Salsabela <strong>Academy</strong></span></Link>
        <div><ShieldCheck />{isRTL ? "يُراجع كل طلب يدويًا" : "Every application is reviewed manually"}</div>
      </header>
      <div className="application-layout">
        <aside>
          <p className="eyebrow">{isRTL ? "انضم إلى الأكاديمية" : "Teach with us"}</p>
          <h1>{isRTL ? "عرّفنا بخبرتك وطريقتك في التعليم." : "Tell us about your experience and your teaching craft."}</h1>
          <p>{isRTL ? "نبحث عن معلمين يجمعون بين صحة العلم، حسن التواصل، والالتزام بخطة الطالب." : "We look for sound knowledge, thoughtful communication and a dependable commitment to each learner's plan."}</p>
          <div className="application-principles">
            <div><Award /><span><strong>{isRTL ? "تحقق حقيقي" : "Meaningful verification"}</strong><small>{isRTL ? "المؤهلات لا تُنشر دون مراجعة" : "Credentials are reviewed before publication"}</small></span></div>
            <div><CheckCircle2 /><span><strong>{isRTL ? "ملف واضح" : "A clear profile"}</strong><small>{isRTL ? "يرى الطالب المعلومات المناسبة فقط" : "Students see only relevant public details"}</small></span></div>
          </div>
        </aside>

        <form onSubmit={submit} className="application-form">
          <div className="form-section-heading"><span>01</span><div><h2>{isRTL ? "الملف المهني" : "Professional profile"}</h2><p>{isRTL ? "المعلومات التي تساعدنا على تقييم الطلب." : "The details we need to assess your application."}</p></div></div>
          <div className="grid sm:grid-cols-2 gap-4"><div><Label>{isRTL ? "الدولة" : "Country"}</Label><Input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} required /></div><div><Label>{isRTL ? "سنوات الخبرة" : "Years of experience"}</Label><Input type="number" min="0" max="70" value={form.yearsExperience} onChange={e => setForm({ ...form, yearsExperience: e.target.value })} required /></div></div>
          <div><Label>{isRTL ? "عنوان مهني مختصر" : "Professional headline"}</Label><Input value={form.headline} onChange={e => setForm({ ...form, headline: e.target.value })} placeholder={isRTL ? "معلم قرآن وتجويد للأطفال والكبار" : "Quran and Tajweed teacher for children and adults"} required minLength={8} /></div>
          <div><Label>{isRTL ? "نبذة عنك وأسلوبك" : "Biography and teaching approach"}</Label><Textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} required minLength={80} rows={6} /><small>{form.bio.length}/2000</small></div>

          <div className="form-section-heading"><span>02</span><div><h2>{isRTL ? "المؤهلات والتخصص" : "Qualifications and focus"}</h2></div></div>
          <div><Label>{isRTL ? "المؤهل العلمي" : "Education"}</Label><Textarea value={form.education} onChange={e => setForm({ ...form, education: e.target.value })} required rows={3} /></div>
          <div><Label>{isRTL ? "الإجازات أو السند" : "Ijazah or sanad"}</Label><Textarea value={form.ijazat} onChange={e => setForm({ ...form, ijazat: e.target.value })} rows={3} placeholder={isRTL ? "اكتب التفاصيل بدقة، أو اذكر أنك في مرحلة الدراسة" : "Be precise, or say if you are currently completing a pathway"} /></div>
          <ChoiceGroup label={isRTL ? "التخصصات" : "Specialisations"} values={specializationOptions} selected={form.specializations} onToggle={value => toggle("specializations", value)} />
          <ChoiceGroup label={isRTL ? "اللغات" : "Teaching languages"} values={languageOptions} selected={form.languages} onToggle={value => toggle("languages", value)} />
          <ChoiceGroup label={isRTL ? "الفئات العمرية" : "Age groups"} values={ageOptions} selected={form.ageGroups} onToggle={value => toggle("ageGroups", value)} />
          <div><Label>{isRTL ? "رابط فيديو أو تسجيل تعريفي (اختياري)" : "Introduction video or audio link (optional)"}</Label><Input type="url" value={form.introductionUrl} onChange={e => setForm({ ...form, introductionUrl: e.target.value })} placeholder="https://" /></div>
          {error && <div className="form-error">{error}</div>}
          <div className="application-submit"><p>{isRTL ? "بإرسال الطلب تؤكد صحة المعلومات. ستظل الوثائق الخاصة غير ظاهرة للطلاب." : "By submitting, you confirm the information is accurate. Private documents are never shown to students."}</p><Button type="submit" className="academy-button" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : (isRTL ? "إرسال طلب الاعتماد" : "Submit for review")}</Button></div>
        </form>
      </div>
    </main>
  );
}

function ChoiceGroup({ label, values, selected, onToggle }: { label: string; values: string[]; selected: string[]; onToggle: (value: string) => void }) {
  return <fieldset className="choice-group"><legend>{label}</legend><div>{values.map(value => <button type="button" key={value} className={selected.includes(value) ? "active" : ""} onClick={() => onToggle(value)}>{selected.includes(value) && <CheckCircle2 />}{value}</button>)}</div></fieldset>;
}
