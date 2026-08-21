import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Bell, BookOpen, CalendarDays, CheckCircle2, ChevronRight, ClipboardCheck, Clock3, GraduationCap,
  Headphones, LayoutDashboard, ListTodo, Loader2, LogOut, Menu, MessageSquareText, Play, Settings,
  Sparkles, UserRound, UsersRound, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";

type PortalTab = "overview" | "schedule" | "courses" | "assignments" | "students";

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const { isRTL } = useLanguage();
  const [, navigate] = useLocation();
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState<PortalTab>("overview");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate("/login");
    if (!loading && user?.role === "admin") navigate("/admin");
  }, [loading, user]);

  useEffect(() => {
    if (!user || user.role === "admin") return;
    fetch("/api/dashboard", { credentials: "include", cache: "no-store" }).then(response => {
      if (!response.ok) throw new Error("Could not load dashboard");
      return response.json();
    }).then(setData).catch(() => setData({ error: true }));
  }, [user]);

  async function signOut() { await logout(); navigate("/"); }
  if (loading || !user || !data) return <div className="portal-loading"><Loader2 className="animate-spin" /></div>;

  const teacher = user.role === "teacher";
  const nav = [
    { id: "overview" as const, icon: LayoutDashboard, label: isRTL ? "نظرة عامة" : "Overview" },
    { id: "schedule" as const, icon: CalendarDays, label: isRTL ? "الحصص" : "Lessons" },
    { id: "courses" as const, icon: BookOpen, label: isRTL ? "المسارات" : "Learning paths" },
    { id: "assignments" as const, icon: ListTodo, label: isRTL ? "الواجبات" : "Assignments" },
    ...(teacher ? [{ id: "students" as const, icon: UsersRound, label: isRTL ? "الطلاب" : "Students" }] : []),
  ];

  return (
    <div className="portal-shell">
      <aside className={`portal-sidebar ${mobileNav ? "open" : ""}`}>
        <div className="portal-brand"><div><BookOpen /></div><span>Salsabela <strong>Academy</strong></span><button type="button" onClick={() => setMobileNav(false)} className="portal-close"><X /></button></div>
        <nav>{nav.map(item => <button key={item.id} type="button" className={tab === item.id ? "active" : ""} onClick={() => { setTab(item.id); setMobileNav(false); }}><item.icon />{item.label}</button>)}</nav>
        <div className="portal-help"><Sparkles /><strong>{isRTL ? "تحتاج مساعدة؟" : "Need help?"}</strong><p>{isRTL ? "تواصل مع إدارة الأكاديمية من صفحة الدعم." : "Contact the academy team from the support page."}</p><Link href="/contact">{isRTL ? "فتح الدعم" : "Open support"}<ChevronRight /></Link></div>
        <button type="button" onClick={signOut} className="portal-logout"><LogOut />{isRTL ? "تسجيل الخروج" : "Sign out"}</button>
      </aside>

      {mobileNav && <button className="portal-overlay" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}

      <main className="portal-main">
        <header className="portal-topbar">
          <button type="button" className="portal-menu" onClick={() => setMobileNav(true)}><Menu /></button>
          <div><p>{teacher ? (isRTL ? "لوحة المعلم" : "Teacher workspace") : (isRTL ? "لوحة الطالب" : "Student dashboard")}</p><h1>{isRTL ? `السلام عليكم، ${user.firstName}` : `Assalamu alaikum, ${user.firstName}`}</h1></div>
          <div className="portal-account"><button type="button" className="notification-button"><Bell /><span>{data.notifications?.filter((item: any) => !item.read).length || 0}</span></button><div className="avatar">{user.firstName[0]}{user.lastName[0]}</div><div><strong>{user.firstName} {user.lastName}</strong><small>{teacher ? (isRTL ? "معلم" : "Teacher") : (isRTL ? "طالب" : "Student")}</small></div></div>
        </header>

        {tab === "overview" && (teacher ? <TeacherOverview data={data} isRTL={isRTL} setTab={setTab} /> : <StudentOverview data={data} isRTL={isRTL} setTab={setTab} />)}
        {tab === "schedule" && <ScheduleView sessions={data.sessions || []} isRTL={isRTL} teacher={teacher} />}
        {tab === "courses" && <CoursesView enrollments={data.enrollments || []} isRTL={isRTL} teacher={teacher} />}
        {tab === "assignments" && <AssignmentsView assignments={data.assignments || []} isRTL={isRTL} teacher={teacher} />}
        {tab === "students" && teacher && <StudentsView enrollments={data.enrollments || []} isRTL={isRTL} />}
      </main>
    </div>
  );
}

function StudentOverview({ data, isRTL, setTab }: any) {
  const nextSession = [...(data.sessions || [])].filter((session: any) => new Date(session.scheduledAt) > new Date() && session.status === "scheduled").sort((a: any, b: any) => +new Date(a.scheduledAt) - +new Date(b.scheduledAt))[0];
  const due = (data.assignments || []).filter((assignment: any) => assignment.status === "assigned");
  const overall = data.enrollments?.length ? Math.round(data.enrollments.reduce((total: number, item: any) => total + item.progress, 0) / data.enrollments.length) : 0;
  return <div className="portal-content">
    <section className="student-welcome">
      <div><p className="eyebrow">{isRTL ? "خطتك هذا الأسبوع" : "Your week at a glance"}</p><h2>{isRTL ? "خطوة صغيرة ثابتة، ثم خطوة أخرى." : "One steady step, then the next."}</h2><p>{isRTL ? "راجع واجبك قبل الحصة القادمة، وسيظهر تقرير المعلم هنا بعد انتهائها." : "Review your assignment before the next lesson. Your teacher's notes will appear here afterwards."}</p></div>
      <div className="weekly-ring" style={{ "--progress": `${overall * 3.6}deg` } as React.CSSProperties}><span><strong>{overall}%</strong><small>{isRTL ? "تقدم عام" : "overall"}</small></span></div>
    </section>
    <div className="portal-grid portal-grid--primary">
      <section className="next-lesson-card">
        <div className="section-title"><div><span>{isRTL ? "الحصة القادمة" : "Next live lesson"}</span><h3>{nextSession ? (isRTL ? nextSession.titleAr || nextSession.title : nextSession.title) : (isRTL ? "لا توجد حصة مجدولة" : "No lesson scheduled")}</h3></div><Headphones /></div>
        {nextSession && <><div className="lesson-time"><CalendarDays /><div><strong>{formatDate(nextSession.scheduledAt, isRTL)}</strong><small>{nextSession.durationMinutes} {isRTL ? "دقيقة" : "minutes"} · {nextSession.course?.title}</small></div></div><div className="lesson-actions"><a href={nextSession.meetingUrl || "#"} target="_blank" rel="noreferrer" className="academy-button"><Play />{isRTL ? "دخول الحصة" : "Join lesson"}</a><button type="button" onClick={() => setTab("schedule")}>{isRTL ? "عرض الجدول" : "View schedule"}</button></div></>}
      </section>
      <section className="today-list"><div className="section-title"><div><span>{isRTL ? "يحتاج انتباهك" : "Needs your attention"}</span><h3>{isRTL ? "المهام الحالية" : "Current tasks"}</h3></div><ClipboardCheck /></div>{due.slice(0, 3).map((assignment: any) => <button key={assignment.id} onClick={() => setTab("assignments")}><span className="task-icon"><BookOpen /></span><span><strong>{assignment.title}</strong><small>{formatDue(assignment.dueAt, isRTL)}</small></span><ChevronRight /></button>)}{!due.length && <Empty text={isRTL ? "لا توجد واجبات مستحقة." : "You are up to date."} />}</section>
    </div>
    <section className="learning-progress"><div className="section-title"><div><span>{isRTL ? "المسارات النشطة" : "Active learning paths"}</span><h3>{isRTL ? "تقدمك بالتفصيل" : "Your learning progress"}</h3></div><button type="button" onClick={() => setTab("courses")}>{isRTL ? "كل المسارات" : "All paths"}<ChevronRight /></button></div><div className="progress-list">{data.enrollments?.map((item: any) => <div key={item.id}><div className="course-monogram">{item.course?.category === "arabic" ? "ض" : "ق"}</div><div><strong>{isRTL ? item.course?.titleAr || item.course?.title : item.course?.title}</strong><small>{isRTL ? "مع" : "with"} {item.teacher?.firstName} {item.teacher?.lastName}</small><Progress value={item.progress} /></div><b>{item.progress}%</b></div>)}</div></section>
  </div>;
}

function TeacherOverview({ data, isRTL, setTab }: any) {
  const next = data.sessions?.find((session: any) => new Date(session.scheduledAt) > new Date() && session.status === "scheduled");
  const students = uniqueStudents(data.enrollments || []);
  return <div className="portal-content">
    {data.application?.status !== "approved" && <div className="approval-notice"><Clock3 /><div><strong>{isRTL ? "ملفك تحت المراجعة" : "Your profile is under review"}</strong><p>{isRTL ? "يمكنك استكمال بياناتك، ولن يظهر ملفك للطلاب قبل الاعتماد." : "You can complete your profile. It remains private until approval."}</p></div><Link href="/teacher/apply">{isRTL ? "متابعة الطلب" : "View application"}</Link></div>}
    <section className="teacher-summary"><div><p className="eyebrow">{isRTL ? "يومك التعليمي" : "Your teaching day"}</p><h2>{isRTL ? "كل ما تحتاجه قبل بدء الحصة." : "Everything you need before the lesson begins."}</h2><p>{isRTL ? "راجع هدف الطالب واكتب التقرير بعد الحصة مباشرة." : "Review the learner's goal and complete the report while the lesson is still fresh."}</p></div><div className="teacher-stat"><strong>{data.sessions?.filter((s: any) => s.status === "scheduled").length || 0}</strong><span>{isRTL ? "حصص قادمة" : "upcoming lessons"}</span></div><div className="teacher-stat"><strong>{students.length}</strong><span>{isRTL ? "طلاب نشطون" : "active students"}</span></div></section>
    <div className="portal-grid portal-grid--primary"><section className="next-lesson-card"><div className="section-title"><div><span>{isRTL ? "التالي" : "Up next"}</span><h3>{next ? (isRTL ? next.titleAr || next.title : next.title) : (isRTL ? "انتهى جدول اليوم" : "Your schedule is clear")}</h3></div><CalendarDays /></div>{next && <><div className="lesson-time"><div className="avatar avatar--small">{next.student?.firstName?.[0]}{next.student?.lastName?.[0]}</div><div><strong>{next.student?.firstName} {next.student?.lastName}</strong><small>{formatDate(next.scheduledAt, isRTL)} · {next.durationMinutes} {isRTL ? "دقيقة" : "min"}</small></div></div><div className="lesson-actions"><a href={next.meetingUrl || "#"} className="academy-button"><Play />{isRTL ? "فتح الفصل" : "Open classroom"}</a><button onClick={() => setTab("schedule")}>{isRTL ? "تفاصيل الطالب" : "Lesson details"}</button></div></>}</section><section className="today-list"><div className="section-title"><div><span>{isRTL ? "التقارير" : "Lesson records"}</span><h3>{isRTL ? "بعد الحصة" : "After each lesson"}</h3></div><MessageSquareText /></div>{data.sessions?.slice(0, 3).map((session: any) => <button key={session.id} onClick={() => setTab("schedule")}><span className="task-icon"><UserRound /></span><span><strong>{session.student?.firstName} {session.student?.lastName}</strong><small>{session.teacherNotes ? (isRTL ? "تم حفظ التقرير" : "Report saved") : (isRTL ? "التقرير لم يُكتب بعد" : "Report not completed")}</small></span><ChevronRight /></button>)}</section></div>
    <section className="learning-progress"><div className="section-title"><div><span>{isRTL ? "طلابك" : "Your learners"}</span><h3>{isRTL ? "متابعة التقدم" : "Progress at a glance"}</h3></div><button onClick={() => setTab("students")}>{isRTL ? "كل الطلاب" : "All students"}<ChevronRight /></button></div><div className="student-strip">{students.map((item: any) => <div key={item.student.id}><div className="avatar">{item.student.firstName[0]}{item.student.lastName[0]}</div><strong>{item.student.firstName} {item.student.lastName}</strong><small>{item.course?.title}</small><span>{item.progress}%</span></div>)}</div></section>
  </div>;
}

function ScheduleView({ sessions, isRTL, teacher }: any) { return <div className="portal-content"><PageHeading eyebrow={isRTL ? "التقويم" : "Calendar"} title={isRTL ? "الحصص واللقاءات" : "Lessons and meetings"} description={isRTL ? "جميع المواعيد معروضة حسب منطقتك الزمنية." : "All times are displayed in your local timezone."} /><div className="schedule-list">{sessions.map((session: any) => <article key={session.id}><time><strong>{new Date(session.scheduledAt).toLocaleDateString(isRTL ? "ar-EG" : "en-GB", { day: "2-digit" })}</strong><span>{new Date(session.scheduledAt).toLocaleDateString(isRTL ? "ar-EG" : "en-GB", { month: "short" })}</span></time><div><span className={`status-dot status-dot--${session.status}`}>{session.status}</span><h3>{isRTL ? session.titleAr || session.title : session.title}</h3><p>{teacher ? `${session.student?.firstName} ${session.student?.lastName}` : `${session.teacher?.firstName} ${session.teacher?.lastName}`} · {new Date(session.scheduledAt).toLocaleTimeString(isRTL ? "ar-EG" : "en-GB", { hour: "2-digit", minute: "2-digit" })} · {session.durationMinutes} min</p>{session.homework && <small><BookOpen />{session.homework}</small>}</div>{session.status === "scheduled" && <a href={session.meetingUrl || "#"} target="_blank" rel="noreferrer">{isRTL ? "دخول" : "Join"}<ChevronRight /></a>}</article>)}{!sessions.length && <Empty text={isRTL ? "لا توجد حصص بعد." : "No lessons yet."} />}</div></div>; }

function CoursesView({ enrollments, isRTL, teacher }: any) { return <div className="portal-content"><PageHeading eyebrow={isRTL ? "المناهج" : "Curriculum"} title={teacher ? (isRTL ? "المسارات التي تدرّسها" : "Paths you teach") : (isRTL ? "مساراتك التعليمية" : "Your learning paths")} description={isRTL ? "التقدم مبني على أهداف واضحة وتقارير الحصص." : "Progress is grounded in clear goals and lesson reports."} /><div className="portal-course-grid">{enrollments.map((item: any) => <article key={item.id}><div className="course-number">0{item.course?.sortOrder || item.id}</div><span>{item.course?.category}</span><h3>{isRTL ? item.course?.titleAr || item.course?.title : item.course?.title}</h3><p>{item.learningGoal}</p><Progress value={item.progress} /><div><small>{isRTL ? "التقدم" : "Progress"}</small><strong>{item.progress}%</strong></div></article>)}</div></div>; }

function AssignmentsView({ assignments, isRTL, teacher }: any) { return <div className="portal-content"><PageHeading eyebrow={isRTL ? "التدريب" : "Practice"} title={teacher ? (isRTL ? "واجبات الطلاب" : "Student assignments") : (isRTL ? "واجباتك" : "Your assignments")} description={isRTL ? "التدريب بين الحصص هو ما يحول الفهم إلى إتقان." : "Practice between lessons is what turns understanding into mastery."} /><div className="assignment-board">{assignments.map((item: any) => <article key={item.id}><div className="assignment-type">{item.type === "audio" ? <Headphones /> : <ClipboardCheck />}</div><div><span>{item.course?.title}</span><h3>{item.title}</h3><p>{item.instructions}</p><small><Clock3 />{formatDue(item.dueAt, isRTL)}</small></div><div className={`assignment-status assignment-status--${item.status}`}>{item.status}</div></article>)}</div></div>; }

function StudentsView({ enrollments, isRTL }: any) { const students = uniqueStudents(enrollments); return <div className="portal-content"><PageHeading eyebrow={isRTL ? "المتابعة" : "Learner care"} title={isRTL ? "طلابك النشطون" : "Your active learners"} description={isRTL ? "ملخص سريع قبل فتح ملف الطالب الكامل." : "A useful summary before opening the full learner record."} /><div className="students-table"><div className="students-table__head"><span>{isRTL ? "الطالب" : "Learner"}</span><span>{isRTL ? "المسار" : "Path"}</span><span>{isRTL ? "الهدف" : "Goal"}</span><span>{isRTL ? "التقدم" : "Progress"}</span></div>{students.map((item: any) => <div key={item.student.id}><span><div className="avatar avatar--small">{item.student.firstName[0]}{item.student.lastName[0]}</div><strong>{item.student.firstName} {item.student.lastName}</strong></span><span>{item.course?.title}</span><span>{item.learningGoal}</span><span><Progress value={item.progress} /><b>{item.progress}%</b></span></div>)}</div></div>; }

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) { return <header className="portal-page-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{description}</p></header>; }
function Empty({ text }: { text: string }) { return <div className="empty-state"><CheckCircle2 /><span>{text}</span></div>; }
function formatDate(value: string, isRTL: boolean) { return new Date(value).toLocaleString(isRTL ? "ar-EG" : "en-GB", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }); }
function formatDue(value: string | null, isRTL: boolean) { if (!value) return isRTL ? "بدون موعد نهائي" : "No due date"; return `${isRTL ? "التسليم" : "Due"} ${new Date(value).toLocaleDateString(isRTL ? "ar-EG" : "en-GB", { day: "numeric", month: "short" })}`; }
function uniqueStudents(enrollments: any[]) { const seen = new Set(); return enrollments.filter(item => item.student && !seen.has(item.student.id) && seen.add(item.student.id)); }
