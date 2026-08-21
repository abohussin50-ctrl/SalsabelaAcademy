import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Activity, Archive, ArrowUpRight, BadgeCheck, Bell, BookCopy, BookOpen, CalendarClock, Check,
  ChevronDown, ChevronRight, CircleDollarSign, ClipboardCheck, Clock3, Eye, FileEdit, FileText,
  Filter, GraduationCap, Inbox, LayoutDashboard, ListTree, Loader2, LockKeyhole, LogOut, Menu,
  MoreHorizontal, Plus, Search, Settings, ShieldCheck, Sparkles, UserCheck, UserRound, UsersRound, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";

type AdminTab = "overview" | "teachers" | "curriculum" | "students" | "schedule" | "admissions" | "content" | "audit";

const tabs = [
  { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
  { id: "teachers" as const, label: "Teacher review", icon: BadgeCheck },
  { id: "curriculum" as const, label: "Curriculum", icon: ListTree },
  { id: "students" as const, label: "Students", icon: GraduationCap },
  { id: "schedule" as const, label: "Lessons", icon: CalendarClock },
  { id: "admissions" as const, label: "Admissions", icon: Inbox },
  { id: "content" as const, label: "Content", icon: FileEdit },
  { id: "audit" as const, label: "Audit & security", icon: ShieldCheck },
];

export default function Admin() {
  const { user, loading, logout } = useAuth();
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [data, setData] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [curriculum, setCurriculum] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) navigate("/login");
    if (!loading && user && user.role !== "admin") navigate("/dashboard");
  }, [loading, user]);

  async function load() {
    try {
      const [overviewResponse, usersResponse, curriculumResponse] = await Promise.all([
        fetch("/api/admin/overview", { credentials: "include", cache: "no-store" }),
        fetch("/api/admin/users", { credentials: "include", cache: "no-store" }),
        fetch("/api/admin/curriculum", { credentials: "include", cache: "no-store" }),
      ]);
      if ([overviewResponse, usersResponse, curriculumResponse].some(response => response.status === 401 || response.status === 403)) return navigate("/login");
      if (!overviewResponse.ok) throw new Error("The command centre could not be loaded");
      setData(await overviewResponse.json());
      setUsers(usersResponse.ok ? await usersResponse.json() : []);
      setCurriculum(curriculumResponse.ok ? await curriculumResponse.json() : []);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load admin data"); }
  }

  useEffect(() => { if (user?.role === "admin") load(); }, [user]);

  async function mutate(method: string, url: string, payload?: unknown) {
    setBusy(true); setError("");
    try { const response = await apiRequest(method, url, payload); const result = response.status === 204 ? null : await response.json(); await load(); return result; }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The action could not be completed"); throw reason; }
    finally { setBusy(false); }
  }

  async function signOut() { await logout(); navigate("/"); }
  if (loading || !user || !data) return <div className="admin-loading">{error ? <p>{error}</p> : <Loader2 className="animate-spin" />}</div>;

  const pending = data.applications?.filter((item: any) => ["submitted", "review", "interview", "trial_lesson"].includes(item.application.status)).length || 0;

  return <div className="admin-shell">
    <aside className={`admin-sidebar ${mobileNav ? "open" : ""}`}>
      <div className="admin-brand"><div><BookOpen /></div><span>Salsabela <strong>Academy</strong><small>Command centre</small></span><button onClick={() => setMobileNav(false)}><X /></button></div>
      <div className="admin-workspace"><span>Workspace</span><strong>Academy operations</strong><ChevronDown /></div>
      <nav>{tabs.map(item => <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => { setTab(item.id); setMobileNav(false); }}><item.icon /><span>{item.label}</span>{item.id === "teachers" && pending > 0 && <b>{pending}</b>}</button>)}</nav>
      <div className="admin-sidebar__bottom"><Link href="/"><Eye />View public site</Link><button onClick={signOut}><LogOut />Sign out</button></div>
    </aside>
    {mobileNav && <button className="admin-overlay" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}

    <main className="admin-main">
      <header className="admin-topbar"><button className="admin-menu" onClick={() => setMobileNav(true)}><Menu /></button><div className="admin-search"><Search /><input aria-label="Search command centre" placeholder="Search students, teachers, courses…" /></div><div className="admin-topbar__right"><span className={`system-state ${data.preview ? "preview" : "live"}`}><i />{data.preview ? "Preview data" : "Production"}</span><button className="notification-button"><Bell /><span>{pending}</span></button><div className="avatar">{user.firstName[0]}{user.lastName[0]}</div><div><strong>{user.firstName} {user.lastName}</strong><small>Super admin</small></div></div></header>
      {error && <div className="admin-error"><span>{error}</span><button onClick={() => setError("")}><X /></button></div>}
      {tab === "overview" && <AdminOverview data={data} setTab={setTab} />}
      {tab === "teachers" && <TeacherReview applications={data.applications || []} mutate={mutate} busy={busy} />}
      {tab === "curriculum" && <CurriculumManager courses={data.courses || []} nodes={curriculum} mutate={mutate} busy={busy} />}
      {tab === "students" && <StudentManager users={users} enrollments={[]} mutate={mutate} busy={busy} />}
      {tab === "schedule" && <ScheduleManager sessions={data.sessions || []} mutate={mutate} busy={busy} />}
      {tab === "admissions" && <AdmissionsManager inquiries={data.inquiries || []} mutate={mutate} busy={busy} />}
      {tab === "content" && <ContentManager />}
      {tab === "audit" && <AuditView logs={data.logs || []} preview={data.preview} />}
    </main>
  </div>;
}

function AdminOverview({ data, setTab }: { data: any; setTab: (tab: AdminTab) => void }) {
  const metrics = [
    { label: "Active students", value: data.metrics.students, note: "Learner accounts", icon: GraduationCap, tone: "green" },
    { label: "Approved teachers", value: data.metrics.activeTeachers, note: `${data.metrics.pendingTeachers} awaiting review`, icon: BadgeCheck, tone: "blue" },
    { label: "Upcoming lessons", value: data.metrics.upcomingSessions, note: "Scheduled sessions", icon: CalendarClock, tone: "gold" },
    { label: "New admissions", value: data.metrics.pendingInquiries, note: "Need a response", icon: Inbox, tone: "red" },
  ];
  return <div className="admin-content"><PageHeader eyebrow="Academy pulse" title="Good decisions start with a clear view." description="The command centre surfaces what needs attention now, then keeps the detail one click away." actions={<Button className="admin-primary" onClick={() => setTab("curriculum")}><Plus />Create curriculum item</Button>} />
    <div className="admin-metrics">{metrics.map(metric => <article key={metric.label} className={`metric-card metric-card--${metric.tone}`}><div><metric.icon /></div><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.note}</small></article>)}</div>
    <div className="admin-overview-grid">
      <section className="attention-queue"><SectionHeader title="Attention queue" subtitle="Items that need a decision" action="View all" /><div>{data.applications.filter((item: any) => item.application.status !== "approved").slice(0, 4).map((item: any) => <button key={item.application.id} onClick={() => setTab("teachers")}><span className="queue-avatar">{item.user.firstName[0]}{item.user.lastName[0]}</span><span><strong>{item.user.firstName} {item.user.lastName}</strong><small>Teacher application · {item.application.specializations.slice(0, 2).join(", ")}</small></span><Status value={item.application.status} /><ChevronRight /></button>)}{!data.applications.some((item: any) => item.application.status !== "approved") && <EmptyRow text="No teacher applications need attention." />}</div></section>
      <section className="operations-panel"><SectionHeader title="Today's operations" subtitle="Live academy workload" /><div className="operation-list"><div><CalendarClock /><span><strong>{data.metrics.upcomingSessions} lessons</strong><small>scheduled ahead</small></span></div><div><Inbox /><span><strong>{data.metrics.pendingInquiries} admission requests</strong><small>awaiting first response</small></span></div><div><BookCopy /><span><strong>{data.metrics.publishedCourses} published paths</strong><small>available to learners</small></span></div></div><button onClick={() => setTab("schedule")}>Open lesson calendar<ArrowUpRight /></button></section>
    </div>
    <section className="admin-table-card"><SectionHeader title="Upcoming lessons" subtitle="The next scheduled student meetings" action="Open schedule" onAction={() => setTab("schedule")} /><div className="admin-table"><div className="admin-table__head"><span>Lesson</span><span>Student</span><span>Teacher</span><span>Time</span><span>Status</span></div>{data.sessions.slice(0, 6).map((session: any) => <div key={session.id}><span><strong>{session.title}</strong><small>{session.course?.title}</small></span><span>{session.student?.firstName} {session.student?.lastName}</span><span>{session.teacher?.firstName} {session.teacher?.lastName}</span><span>{formatDateTime(session.scheduledAt)}</span><span><Status value={session.status} /></span></div>)}</div></section>
  </div>;
}

function TeacherReview({ applications, mutate, busy }: { applications: any[]; mutate: Function; busy: boolean }) {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<any>(applications[0] || null);
  const [notes, setNotes] = useState(selected?.application.adminNotes || "");
  const [score, setScore] = useState(String(selected?.application.reviewScore || ""));
  const visible = applications.filter(item => filter === "all" || item.application.status === filter);
  function choose(item: any) { setSelected(item); setNotes(item.application.adminNotes || ""); setScore(String(item.application.reviewScore || "")); }
  async function decision(status: string) { if (!selected) return; await mutate("PATCH", `/api/admin/teacher-applications/${selected.application.id}`, { status, adminNotes: notes, reviewScore: score ? Number(score) : null, isPublic: status === "approved" }); setSelected(null); }
  return <div className="admin-content"><PageHeader eyebrow="Quality gate" title="Teacher applications" description="Review evidence, record your reasoning and control exactly when a profile becomes public." actions={<div className="filter-select"><Filter /><select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All applications</option><option value="submitted">Submitted</option><option value="review">Document review</option><option value="interview">Interview</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></div>} />
    <div className="teacher-review-layout"><section className="application-list">{visible.map(item => <button key={item.application.id} className={selected?.application.id === item.application.id ? "active" : ""} onClick={() => choose(item)}><span className="queue-avatar">{item.user.firstName[0]}{item.user.lastName[0]}</span><span><strong>{item.user.firstName} {item.user.lastName}</strong><small>{item.application.country} · {item.application.yearsExperience} years experience</small><em>{item.application.specializations.join(" · ")}</em></span><Status value={item.application.status} /><ChevronRight /></button>)}{!visible.length && <EmptyRow text="No applications match this filter." />}</section>
      <section className="application-dossier">{selected ? <><header><div className="dossier-avatar">{selected.user.firstName[0]}{selected.user.lastName[0]}</div><div><span>Candidate dossier</span><h2>{selected.user.firstName} {selected.user.lastName}</h2><p>{selected.application.headline}</p></div><Status value={selected.application.status} /></header><div className="dossier-facts"><div><span>Experience</span><strong>{selected.application.yearsExperience} years</strong></div><div><span>Languages</span><strong>{selected.application.languages.join(", ")}</strong></div><div><span>Age groups</span><strong>{selected.application.ageGroups.join(", ")}</strong></div></div><DossierSection label="Teaching approach" text={selected.application.bio} /><DossierSection label="Education" text={selected.application.education} /><DossierSection label="Ijazah / sanad" text={selected.application.ijazat || "Not provided"} /><div className="review-fields"><div><Label>Internal review score</Label><Input type="number" min="0" max="100" value={score} onChange={event => setScore(event.target.value)} placeholder="0–100" /></div><div><Label>Private admin notes</Label><Textarea value={notes} onChange={event => setNotes(event.target.value)} rows={4} placeholder="Evidence checked, interview notes, next action…" /></div></div><footer><Button variant="outline" disabled={busy} onClick={() => decision("review")}><ClipboardCheck />Move to review</Button><Button variant="outline" disabled={busy} onClick={() => decision("interview")}><CalendarClock />Request interview</Button><Button variant="destructive" disabled={busy} onClick={() => decision("rejected")}><X />Reject</Button><Button className="admin-primary" disabled={busy} onClick={() => decision("approved")}><UserCheck />Approve & publish</Button></footer></> : <EmptyPanel icon={UserCheck} text="Select an application to open its review dossier." />}</section>
    </div>
  </div>;
}

function CurriculumManager({ courses, nodes, mutate, busy }: { courses: any[]; nodes: any[]; mutate: Function; busy: boolean }) {
  const [courseId, setCourseId] = useState<number>(courses[0]?.id || 0);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showNodeForm, setShowNodeForm] = useState(false);
  const selectedCourse = courses.find(course => course.id === courseId);
  const courseNodes = nodes.filter(node => node.courseId === courseId);
  const [courseForm, setCourseForm] = useState({ title: "", titleAr: "", slug: "", description: "", descriptionAr: "", category: "quran" });
  const [nodeForm, setNodeForm] = useState({ type: "level", parentId: "", title: "", titleAr: "", description: "", descriptionAr: "", estimatedMinutes: "30", status: "draft" });
  async function createCourse(event: React.FormEvent) { event.preventDefault(); await mutate("POST", "/api/admin/courses", { ...courseForm, imageUrl: "", imageUrlAr: "", duration: "Flexible", durationAr: "مرن", classDetails: "Private live lessons", classDetailsAr: "حصص مباشرة وفردية", price: "Based on plan", priceCents: null, currency: "USD", level: "All Levels", levelAr: "جميع المستويات", status: "draft", featured: false, sortOrder: courses.length + 1 }); setShowCourseForm(false); }
  async function createNode(event: React.FormEvent) { event.preventDefault(); await mutate("POST", "/api/admin/curriculum", { ...nodeForm, courseId, parentId: nodeForm.parentId ? Number(nodeForm.parentId) : null, estimatedMinutes: Number(nodeForm.estimatedMinutes), sortOrder: courseNodes.length + 1, content: {} }); setShowNodeForm(false); setNodeForm({ type: "level", parentId: "", title: "", titleAr: "", description: "", descriptionAr: "", estimatedMinutes: "30", status: "draft" }); }
  return <div className="admin-content"><PageHeader eyebrow="Learning architecture" title="Curriculum studio" description="Build a path from course to level, unit and lesson. Draft safely, then publish when the sequence is ready." actions={<><Button variant="outline" onClick={() => setShowCourseForm(true)}><Plus />New course</Button><Button className="admin-primary" onClick={() => setShowNodeForm(true)} disabled={!courseId}><Plus />Add curriculum item</Button></>} />
    <div className="curriculum-layout"><aside className="course-index"><div className="course-index__title"><span>Courses</span><b>{courses.length}</b></div>{courses.map(course => <button key={course.id} className={courseId === course.id ? "active" : ""} onClick={() => setCourseId(course.id)}><span>0{course.sortOrder || course.id}</span><div><strong>{course.title}</strong><small>{course.category}</small></div><Status value={course.status} /></button>)}</aside><section className="curriculum-canvas">{selectedCourse ? <><header><div><span>{selectedCourse.category}</span><h2>{selectedCourse.title}</h2><p>{selectedCourse.description}</p></div><button onClick={() => mutate("PATCH", `/api/admin/courses/${selectedCourse.id}`, { status: selectedCourse.status === "published" ? "draft" : "published" })}>{selectedCourse.status === "published" ? <><Archive />Move to draft</> : <><Check />Publish course</>}</button></header><div className="curriculum-tree">{courseNodes.map(node => <article key={node.id} className={`node-${node.type}`}><span className="node-line" /><div className="node-type">{node.type === "level" ? <BookCopy /> : node.type === "unit" ? <ListTree /> : <BookOpen />}</div><div><span>{node.type} · {node.estimatedMinutes} min</span><h3>{node.title}</h3><p>{node.description || "No description yet."}</p></div><Status value={node.status} /><button className="icon-button" onClick={() => window.confirm("Delete this curriculum item and its direct children?") && mutate("DELETE", `/api/admin/curriculum/${node.id}`)}><MoreHorizontal /></button></article>)}{!courseNodes.length && <EmptyPanel icon={ListTree} text="This course has no curriculum yet. Add its first level to begin." />}</div></> : <EmptyPanel icon={BookCopy} text="Create or select a course to start building its curriculum." />}</section></div>
    {showCourseForm && <AdminModal title="Create a course" onClose={() => setShowCourseForm(false)}><form onSubmit={createCourse} className="admin-form"><div className="grid grid-cols-2 gap-4"><Field label="English title" value={courseForm.title} onChange={value => setCourseForm({ ...courseForm, title: value, slug: slugify(value) })} /><Field label="Arabic title" value={courseForm.titleAr} onChange={value => setCourseForm({ ...courseForm, titleAr: value })} /></div><Field label="URL slug" value={courseForm.slug} onChange={value => setCourseForm({ ...courseForm, slug: value })} /><div className="grid grid-cols-2 gap-4"><TextField label="English description" value={courseForm.description} onChange={value => setCourseForm({ ...courseForm, description: value })} /><TextField label="Arabic description" value={courseForm.descriptionAr} onChange={value => setCourseForm({ ...courseForm, descriptionAr: value })} /></div><div><Label>Category</Label><Select value={courseForm.category} onValueChange={value => setCourseForm({ ...courseForm, category: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="quran">Quran</SelectItem><SelectItem value="tajweed">Tajweed</SelectItem><SelectItem value="arabic">Arabic</SelectItem><SelectItem value="islamic-studies">Islamic studies</SelectItem><SelectItem value="custom">Custom</SelectItem></SelectContent></Select></div><ModalActions busy={busy} onCancel={() => setShowCourseForm(false)} submit="Create draft course" /></form></AdminModal>}
    {showNodeForm && <AdminModal title="Add curriculum item" onClose={() => setShowNodeForm(false)}><form onSubmit={createNode} className="admin-form"><div className="grid grid-cols-2 gap-4"><div><Label>Item type</Label><Select value={nodeForm.type} onValueChange={value => setNodeForm({ ...nodeForm, type: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="level">Level</SelectItem><SelectItem value="unit">Unit</SelectItem><SelectItem value="lesson">Lesson</SelectItem><SelectItem value="activity">Activity</SelectItem><SelectItem value="assessment">Assessment</SelectItem></SelectContent></Select></div><div><Label>Parent item</Label><Select value={nodeForm.parentId || "root"} onValueChange={value => setNodeForm({ ...nodeForm, parentId: value === "root" ? "" : value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="root">Course root</SelectItem>{courseNodes.map(node => <SelectItem key={node.id} value={String(node.id)}>{node.type} · {node.title}</SelectItem>)}</SelectContent></Select></div></div><div className="grid grid-cols-2 gap-4"><Field label="English title" value={nodeForm.title} onChange={value => setNodeForm({ ...nodeForm, title: value })} /><Field label="Arabic title" value={nodeForm.titleAr} onChange={value => setNodeForm({ ...nodeForm, titleAr: value })} /></div><TextField label="Learning objective" value={nodeForm.description} onChange={value => setNodeForm({ ...nodeForm, description: value })} /><div className="grid grid-cols-2 gap-4"><Field label="Estimated minutes" type="number" value={nodeForm.estimatedMinutes} onChange={value => setNodeForm({ ...nodeForm, estimatedMinutes: value })} /><div><Label>Publication state</Label><Select value={nodeForm.status} onValueChange={value => setNodeForm({ ...nodeForm, status: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="draft">Draft</SelectItem><SelectItem value="published">Published</SelectItem></SelectContent></Select></div></div><ModalActions busy={busy} onCancel={() => setShowNodeForm(false)} submit="Add to curriculum" /></form></AdminModal>}
  </div>;
}

function StudentManager({ users, mutate, busy }: { users: any[]; enrollments: any[]; mutate: Function; busy: boolean }) {
  const [search, setSearch] = useState("");
  const students = users.filter(user => user.role === "student" && `${user.firstName} ${user.lastName} ${user.email}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="admin-content"><PageHeader eyebrow="Learner records" title="Students" description="Manage access and keep the learner roster organised without exposing private account data." actions={<div className="inline-search"><Search /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search students…" /></div>} /><section className="admin-table-card"><div className="admin-table students-admin-table"><div className="admin-table__head"><span>Student</span><span>Timezone</span><span>Language</span><span>Joined</span><span>Account</span></div>{students.map(student => <div key={student.id}><span className="student-cell"><div className="avatar avatar--small">{student.firstName[0]}{student.lastName[0]}</div><span><strong>{student.firstName} {student.lastName}</strong><small>{student.email}</small></span></span><span>{student.timezone}</span><span>{student.language.toUpperCase()}</span><span>{student.createdAt ? new Date(student.createdAt).toLocaleDateString("en-GB") : "—"}</span><span><Select value={student.status} onValueChange={status => mutate("PATCH", `/api/admin/users/${student.id}`, { status })} disabled={busy}><SelectTrigger className="status-select"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent></Select></span></div>)}</div></section></div>;
}

function ScheduleManager({ sessions, mutate, busy }: { sessions: any[]; mutate: Function; busy: boolean }) {
  return <div className="admin-content"><PageHeader eyebrow="Teaching operations" title="Lesson calendar" description="Monitor meetings, attendance and reports. Times are stored in UTC and shown in the viewer's timezone." /><section className="schedule-admin-list">{sessions.map(session => <article key={session.id}><time><strong>{new Date(session.scheduledAt).toLocaleDateString("en-GB", { day: "2-digit" })}</strong><span>{new Date(session.scheduledAt).toLocaleDateString("en-GB", { month: "short" })}</span><small>{new Date(session.scheduledAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</small></time><div><span>{session.course?.title}</span><h3>{session.title}</h3><p>{session.student?.firstName} {session.student?.lastName} with {session.teacher?.firstName} {session.teacher?.lastName} · {session.durationMinutes} minutes</p></div><Select value={session.attendance} onValueChange={attendance => mutate("PATCH", `/api/admin/sessions/${session.id}`, { attendance })} disabled={busy}><SelectTrigger className="status-select"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="pending">Pending</SelectItem><SelectItem value="present">Present</SelectItem><SelectItem value="late">Late</SelectItem><SelectItem value="absent">Absent</SelectItem><SelectItem value="excused">Excused</SelectItem></SelectContent></Select><Select value={session.status} onValueChange={status => mutate("PATCH", `/api/admin/sessions/${session.id}`, { status })} disabled={busy}><SelectTrigger className="status-select"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="scheduled">Scheduled</SelectItem><SelectItem value="completed">Completed</SelectItem><SelectItem value="rescheduled">Rescheduled</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent></Select></article>)}</section></div>;
}

function AdmissionsManager({ inquiries, mutate, busy }: { inquiries: any[]; mutate: Function; busy: boolean }) {
  return <div className="admin-content"><PageHeader eyebrow="Admissions pipeline" title="Trial and enrolment requests" description="Move every family from first enquiry to a clear next step without losing context." /><div className="admissions-board">{["pending", "contacted", "qualified", "enrolled"].map(stage => <section key={stage}><header><span>{stage}</span><b>{inquiries.filter(item => item.status === stage).length}</b></header>{inquiries.filter(item => item.status === stage).map(item => <article key={item.id}><span>{item.courseInterest}</span><h3>{item.name}</h3><a href={`mailto:${item.email}`}>{item.email}</a><p>{item.message || "No message provided."}</p><Select value={item.status} onValueChange={status => mutate("PATCH", `/api/admin/inquiries/${item.id}`, { status })} disabled={busy}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="pending">Pending</SelectItem><SelectItem value="contacted">Contacted</SelectItem><SelectItem value="qualified">Qualified</SelectItem><SelectItem value="enrolled">Enrolled</SelectItem><SelectItem value="closed">Closed</SelectItem></SelectContent></Select></article>)}</section>)}</div></div>;
}

function ContentManager() { return <div className="admin-content"><PageHeader eyebrow="Publishing desk" title="Public content" description="Keep editorial work separate from daily academy operations while using the same secure owner account." /><div className="content-tools"><Link href="/admin/new"><div><FileText /></div><span><strong>Write a new article</strong><small>Open the bilingual rich-text editor</small></span><ArrowUpRight /></Link><Link href="/blog"><div><Eye /></div><span><strong>Review the public journal</strong><small>Check published articles and reading experience</small></span><ArrowUpRight /></Link><Link href="/courses"><div><BookOpen /></div><span><strong>Review course pages</strong><small>See the learner-facing course catalogue</small></span><ArrowUpRight /></Link></div></div>; }

function AuditView({ logs, preview }: { logs: any[]; preview: boolean }) { return <div className="admin-content"><PageHeader eyebrow="Control and accountability" title="Audit & security" description="Important administrative decisions are recorded with their actor, entity and timestamp." /><div className="security-strip"><div><LockKeyhole /><span><strong>Session security</strong><small>HTTP-only cookies and CSRF protection are active</small></span><Check /></div><div><ShieldCheck /><span><strong>Role boundaries</strong><small>Admin, teacher and student routes are isolated</small></span><Check /></div><div><Activity /><span><strong>Environment</strong><small>{preview ? "Seeded preview store — connect PostgreSQL before launch" : "Persistent PostgreSQL database connected"}</small></span><Status value={preview ? "preview" : "live"} /></div></div><section className="audit-log"><SectionHeader title="Recent administrative activity" subtitle="Newest entries first" />{logs.map(log => <div key={log.id}><span className="audit-icon"><Activity /></span><span><strong>{log.action.replaceAll("_", " ")}</strong><small>{log.entityType} #{log.entityId}</small></span><time>{formatDateTime(log.createdAt)}</time></div>)}{!logs.length && <EmptyRow text="Audit events will appear after the first administrative action." />}</section></div>; }

function PageHeader({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description: string; actions?: React.ReactNode }) { return <header className="admin-page-header"><div><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></div>{actions && <aside>{actions}</aside>}</header>; }
function SectionHeader({ title, subtitle, action, onAction }: { title: string; subtitle: string; action?: string; onAction?: () => void }) { return <header className="section-header"><div><h2>{title}</h2><p>{subtitle}</p></div>{action && <button onClick={onAction}>{action}<ChevronRight /></button>}</header>; }
function Status({ value }: { value: string }) { return <span className={`admin-status admin-status--${value}`}>{value.replaceAll("_", " ")}</span>; }
function DossierSection({ label, text }: { label: string; text: string }) { return <section className="dossier-section"><span>{label}</span><p>{text}</p></section>; }
function EmptyRow({ text }: { text: string }) { return <div className="admin-empty-row"><Check />{text}</div>; }
function EmptyPanel({ icon: Icon, text }: { icon: any; text: string }) { return <div className="admin-empty-panel"><Icon /><p>{text}</p></div>; }
function AdminModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="admin-modal-backdrop" role="dialog" aria-modal="true"><div className="admin-modal"><header><div><Sparkles /><h2>{title}</h2></div><button onClick={onClose}><X /></button></header>{children}</div></div>; }
function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: string }) { return <div><Label>{label}</Label><Input type={type} value={value} onChange={event => onChange(event.target.value)} required /></div>; }
function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) { return <div><Label>{label}</Label><Textarea value={value} onChange={event => onChange(event.target.value)} rows={4} required /></div>; }
function ModalActions({ busy, onCancel, submit }: { busy: boolean; onCancel: () => void; submit: string }) { return <footer className="modal-actions"><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button><Button type="submit" className="admin-primary" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : submit}</Button></footer>; }
function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function formatDateTime(value: string) { return value ? new Date(value).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—"; }
