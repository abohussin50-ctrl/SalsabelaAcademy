import { useState } from "react";
import { Link, useLocation } from "wouter";
import { BookOpen, Check, Eye, EyeOff, Loader2, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";

type Mode = "login" | "register";

export default function Auth() {
  const { isRTL, language } = useLanguage();
  const { login, register } = useAuth();
  const [, navigate] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const [mode, setMode] = useState<Mode>(params.get("mode") === "register" ? "register" : "login");
  const [role, setRole] = useState<"student" | "teacher">(params.get("role") === "teacher" ? "teacher" : "student");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "" });

  const update = (key: keyof typeof form, value: string) => setForm(current => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const next = mode === "login"
        ? await login(form.email, form.password)
        : await register({
            ...form,
            role,
            language,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
          });
      navigate(next);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (isRTL ? "تعذر إكمال العملية" : "We could not complete that request"));
    } finally {
      setBusy(false);
    }
  }

  const localPreview = ["localhost", "127.0.0.1"].includes(window.location.hostname);

  return (
    <div className="min-h-screen bg-[#f6f2e9] text-[#172823]">
      <Navbar />
      <main className="auth-shell pt-28 lg:pt-32">
        <section className="auth-story" aria-label={isRTL ? "عن تجربة الأكاديمية" : "About the academy experience"}>
          <div className="auth-story__mark"><BookOpen aria-hidden="true" /></div>
          <p className="eyebrow">{isRTL ? "مساحة تعليم خاصة بك" : "Your learning space"}</p>
          <h1>{isRTL ? "رحلة واضحة بينك وبين معلمك والقرآن." : "A clear journey between you, your teacher and the Quran."}</h1>
          <p className="auth-story__lead">
            {isRTL
              ? "تابع حصصك وواجباتك وخطة الحفظ والمراجعة من مكان واحد، مع تقارير تشرح تقدمك بوضوح."
              : "Keep lessons, assignments, memorisation and revision in one place, with progress notes that are genuinely useful."}
          </p>
          <div className="auth-benefits">
            {[
              isRTL ? "جدول مضبوط حسب منطقتك الزمنية" : "A schedule in your own timezone",
              isRTL ? "خطة حفظ ومراجعة شخصية" : "A personal memorisation and review plan",
              isRTL ? "ملاحظات المعلم بعد كل حصة" : "Teacher notes after every lesson",
            ].map(item => <div key={item}><Check aria-hidden="true" />{item}</div>)}
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-tabs" role="tablist">
            <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>
              {isRTL ? "تسجيل الدخول" : "Sign in"}
            </button>
            <button type="button" className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>
              {isRTL ? "حساب جديد" : "Create account"}
            </button>
          </div>

          <div className="auth-panel__heading">
            <p className="eyebrow">{mode === "login" ? (isRTL ? "مرحبًا بعودتك" : "Welcome back") : (isRTL ? "ابدأ من هنا" : "Start here")}</p>
            <h2>{mode === "login" ? (isRTL ? "ادخل إلى لوحتك" : "Open your dashboard") : (isRTL ? "أنشئ حساب الأكاديمية" : "Create your academy account")}</h2>
          </div>

          {mode === "register" && (
            <div className="role-choice" aria-label={isRTL ? "نوع الحساب" : "Account type"}>
              <button type="button" className={role === "student" ? "active" : ""} onClick={() => setRole("student")}>
                <UserRound aria-hidden="true" /><span><strong>{isRTL ? "طالب" : "Student"}</strong><small>{isRTL ? "التعلم ومتابعة التقدم" : "Learn and track progress"}</small></span>
              </button>
              <button type="button" className={role === "teacher" ? "active" : ""} onClick={() => setRole("teacher")}>
                <UsersRound aria-hidden="true" /><span><strong>{isRTL ? "معلم" : "Teacher"}</strong><small>{isRTL ? "تقديم طلب اعتماد" : "Apply for approval"}</small></span>
              </button>
            </div>
          )}

          <form onSubmit={submit} className="auth-form">
            {mode === "register" && (
              <div className="grid grid-cols-2 gap-3">
                <div><Label htmlFor="firstName">{isRTL ? "الاسم الأول" : "First name"}</Label><Input id="firstName" value={form.firstName} onChange={event => update("firstName", event.target.value)} required autoComplete="given-name" /></div>
                <div><Label htmlFor="lastName">{isRTL ? "اسم العائلة" : "Last name"}</Label><Input id="lastName" value={form.lastName} onChange={event => update("lastName", event.target.value)} required autoComplete="family-name" /></div>
              </div>
            )}
            <div><Label htmlFor="email">{isRTL ? "البريد الإلكتروني" : "Email address"}</Label><Input id="email" type="email" value={form.email} onChange={event => update("email", event.target.value)} required autoComplete="email" /></div>
            <div>
              <Label htmlFor="password">{isRTL ? "كلمة المرور" : "Password"}</Label>
              <div className="password-field"><Input id="password" type={showPassword ? "text" : "password"} value={form.password} onChange={event => update("password", event.target.value)} required minLength={mode === "register" ? 10 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff /> : <Eye />}</button></div>
            </div>
            {mode === "register" && <div><Label htmlFor="confirmPassword">{isRTL ? "تأكيد كلمة المرور" : "Confirm password"}</Label><Input id="confirmPassword" type="password" value={form.confirmPassword} onChange={event => update("confirmPassword", event.target.value)} required minLength={10} autoComplete="new-password" /></div>}

            {error && <div className="form-error" role="alert">{error}</div>}
            <Button type="submit" className="academy-button w-full h-12" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : mode === "login" ? (isRTL ? "دخول آمن" : "Sign in securely") : role === "teacher" ? (isRTL ? "إنشاء الحساب وتقديم الطلب" : "Create account and apply") : (isRTL ? "إنشاء حساب الطالب" : "Create student account")}</Button>
          </form>

          {localPreview && mode === "login" && (
            <div className="preview-access">
              <div><ShieldCheck aria-hidden="true" /><span>{isRTL ? "حسابات المعاينة المحلية" : "Local preview accounts"}</span></div>
              <button type="button" onClick={() => setForm(current => ({ ...current, email: "admin@salsabela.academy", password: "SalsabelaAdmin2026!" }))}>{isRTL ? "الإدارة" : "Admin"}</button>
              <button type="button" onClick={() => setForm(current => ({ ...current, email: "teacher@salsabela.academy", password: "TeacherDemo2026!" }))}>{isRTL ? "المعلم" : "Teacher"}</button>
              <button type="button" onClick={() => setForm(current => ({ ...current, email: "student@salsabela.academy", password: "StudentDemo2026!" }))}>{isRTL ? "الطالب" : "Student"}</button>
            </div>
          )}

          <p className="auth-legal">{isRTL ? "بالمتابعة أنت توافق على شروط الأكاديمية وسياسة الخصوصية." : "By continuing, you agree to the academy terms and privacy policy."} <Link href="/contact">{isRTL ? "تحتاج مساعدة؟" : "Need help?"}</Link></p>
        </section>
      </main>
    </div>
  );
}
