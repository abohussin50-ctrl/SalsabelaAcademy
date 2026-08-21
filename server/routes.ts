import type { Express, Request } from "express";
import type { Server } from "http";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Resend } from "resend";
import { z } from "zod";
import {
  insertCourseSchema,
  insertCurriculumNodeSchema,
  insertInquirySchema,
  insertPostSchema,
  insertTeacherApplicationSchema,
  loginSchema,
  registerSchema,
} from "@shared/schema";
import { api } from "@shared/routes";
import { beginSession, hashPassword, requireAuth, requireCsrf, requireRole, verifyPassword, withoutPassword } from "./auth";
import { storage } from "./storage";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@salsabela.academy";
const allowedApplicationStatuses = new Set(["submitted", "review", "interview", "trial_lesson", "approved", "rejected", "suspended"]);
const allowedInquiryStatuses = new Set(["pending", "contacted", "qualified", "enrolled", "closed"]);
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]!);
}

function plainText(value: string) {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function conciseMeta(title: string, content: string) {
  const text = plainText(content);
  const base = text || title;
  if (base.length <= 155) return base;
  const shortened = base.slice(0, 152).replace(/\s+\S*$/, "").trim();
  return `${shortened || base.slice(0, 152).trim()}…`;
}

function limitedLogin(req: Request) {
  const key = req.ip || "unknown";
  const timestamp = Date.now();
  const current = loginAttempts.get(key);
  if (!current || current.resetAt < timestamp) {
    loginAttempts.set(key, { count: 1, resetAt: timestamp + 15 * 60 * 1000 });
    return false;
  }
  current.count += 1;
  return current.count > 12;
}

function idParam(value: unknown) {
  const id = Number(Array.isArray(value) ? value[0] : value);
  if (!Number.isInteger(id) || id < 1) throw new Error("Invalid identifier");
  return id;
}

async function audit(req: Request, action: string, entityType: string, entityId: string | number, details: Record<string, unknown> = {}) {
  await storage.addAuditLog({ actorId: req.session.userId || null, action, entityType, entityId: String(entityId), details, ipAddress: req.ip });
}

async function sendInquiryEmail(inquiry: { name: string; email: string; phone?: string | null; courseInterest: string; message?: string | null }, language: string, inquiryType: string) {
  if (!process.env.RESEND_API_KEY) return;
  const isArabic = language === "ar";
  const resend = new Resend(process.env.RESEND_API_KEY);
  const safe = {
    name: escapeHtml(inquiry.name), email: escapeHtml(inquiry.email), phone: escapeHtml(inquiry.phone || "—"),
    course: escapeHtml(inquiry.courseInterest), message: escapeHtml(inquiry.message || "—"),
  };
  await resend.emails.send({
    from: process.env.RESEND_FROM || "Salsabela Academy <onboarding@resend.dev>",
    to: ADMIN_EMAIL,
    replyTo: inquiry.email,
    subject: isArabic ? `طلب ${inquiryType === "enroll" ? "اشتراك" : "حصة تجريبية"} جديد` : `New ${inquiryType === "enroll" ? "enrollment" : "trial"} request`,
    html: `<div dir="${isArabic ? "rtl" : "ltr"}" style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:28px;border:1px solid #dfe7df;border-radius:18px"><h2 style="color:#183a32">Salsabela Academy</h2><p><strong>${isArabic ? "الاسم" : "Name"}:</strong> ${safe.name}</p><p><strong>${isArabic ? "البريد" : "Email"}:</strong> ${safe.email}</p><p><strong>${isArabic ? "الهاتف" : "Phone"}:</strong> ${safe.phone}</p><p><strong>${isArabic ? "الدورة" : "Course"}:</strong> ${safe.course}</p><p><strong>${isArabic ? "الرسالة" : "Message"}:</strong><br>${safe.message}</p></div>`,
  });
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  await storage.ensureSeedData();

  app.get("/api/health", (_req, res) => res.json({ ok: true, database: !storage.isPreview, time: new Date().toISOString() }));

  app.get(api.courses.list.path, async (_req, res) => res.json(await storage.getCourses()));
  app.get(api.courses.get.path, async (req, res) => {
    const course = await storage.getCourse(idParam(req.params.id));
    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  });
  app.get("/api/courses/:id/curriculum", async (req, res) => {
    const nodes = await storage.getCurriculum(idParam(req.params.id));
    res.json(nodes.filter(node => node.status === "published"));
  });
  app.get("/api/teachers", async (_req, res) => res.json(await storage.listPublicTeachers()));

  app.post("/api/auth/register", async (req, res) => {
    try {
      const input = registerSchema.parse(req.body);
      const email = input.email.trim().toLowerCase();
      if (await storage.getUserByEmail(email)) return res.status(409).json({ message: "An account with this email already exists" });
      const user = await storage.createUser({
        email,
        passwordHash: hashPassword(input.password),
        role: input.role,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone || null,
        avatarUrl: input.avatarUrl || null,
        language: input.language || "en",
        timezone: input.timezone || "UTC",
        status: input.role === "teacher" ? "pending" : "active",
        emailVerified: false,
      });
      const csrfToken = await beginSession(req, user);
      await audit(req, "register", "user", user.id, { role: user.role });
      res.status(201).json({ user: withoutPassword(user), csrfToken, next: user.role === "teacher" ? "/teacher/apply" : "/dashboard" });
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json({ message: error.issues[0]?.message || "Invalid account data", field: error.issues[0]?.path.join(".") });
      throw error;
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    if (limitedLogin(req)) return res.status(429).json({ message: "Too many sign-in attempts. Please wait and try again." });
    try {
      const input = loginSchema.parse(req.body);
      const user = await storage.getUserByEmail(input.email);
      if (!user || !verifyPassword(input.password, user.passwordHash)) return res.status(401).json({ message: "The email or password is incorrect" });
      if (["suspended", "rejected"].includes(user.status)) return res.status(403).json({ message: "This account is not currently active" });
      const csrfToken = await beginSession(req, user);
      await storage.touchLogin(user.id);
      res.json({ user: withoutPassword(user), csrfToken, next: user.role === "admin" ? "/admin" : user.role === "teacher" && user.status === "pending" ? "/teacher/apply" : "/dashboard" });
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json({ message: "Enter a valid email and password" });
      throw error;
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ message: "Not signed in" });
    const user = await storage.getUser(req.session.userId);
    if (!user) return res.status(401).json({ message: "Account no longer exists" });
    res.json({ user: withoutPassword(user), csrfToken: req.session.csrfToken, preview: storage.isPreview });
  });

  app.post("/api/auth/logout", requireAuth, requireCsrf, (req, res, next) => {
    req.session.destroy(error => {
      if (error) return next(error);
      res.clearCookie("salsabela.sid");
      res.status(204).end();
    });
  });

  app.get("/api/dashboard", requireAuth, async (req, res) => {
    res.json(await storage.dashboard(req.session.userId!, req.session.role!));
  });

  app.get("/api/teacher/application", requireRole("teacher"), async (req, res) => {
    res.json((await storage.getTeacherApplicationByUser(req.session.userId!)) || null);
  });
  app.post("/api/teacher/application", requireRole("teacher"), requireCsrf, async (req, res) => {
    try {
      const input = insertTeacherApplicationSchema.parse(req.body);
      const application = await storage.createTeacherApplication(req.session.userId!, input);
      await audit(req, "submit", "teacher_application", application.id);
      res.status(201).json(application);
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json({ message: error.issues[0]?.message || "Invalid application", field: error.issues[0]?.path.join(".") });
      throw error;
    }
  });

  app.get("/api/admin/overview", requireRole("admin"), async (req, res) => res.json(await storage.dashboard(req.session.userId!, "admin")));
  app.get("/api/admin/users", requireRole("admin"), async (req, res) => res.json(await storage.listUsers(typeof req.query.role === "string" ? req.query.role : undefined)));
  app.patch("/api/admin/users/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const schema = z.object({ status: z.enum(["active", "pending", "suspended"]).optional(), role: z.enum(["student", "teacher", "parent", "admin"]).optional() });
    const input = schema.parse(req.body);
    const user = await storage.updateUser(idParam(req.params.id), input);
    if (!user) return res.status(404).json({ message: "User not found" });
    await audit(req, "update", "user", user.id, input);
    res.json(user);
  });

  app.get("/api/admin/teacher-applications", requireRole("admin"), async (req, res) => res.json(await storage.listTeacherApplications(typeof req.query.status === "string" ? req.query.status : undefined)));
  app.patch("/api/admin/teacher-applications/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const schema = z.object({ status: z.string().refine(value => allowedApplicationStatuses.has(value)), adminNotes: z.string().max(4000).optional(), reviewScore: z.number().int().min(0).max(100).nullable().optional(), isPublic: z.boolean().optional() });
    const input = schema.parse(req.body);
    const reviewed = ["approved", "rejected", "suspended"].includes(input.status);
    const application = await storage.updateTeacherApplication(idParam(req.params.id), { ...input, reviewedBy: reviewed ? req.session.userId : undefined, reviewedAt: reviewed ? new Date() : undefined, isPublic: input.status === "approved" ? (input.isPublic ?? true) : (input.isPublic ?? false) });
    if (!application) return res.status(404).json({ message: "Application not found" });
    await audit(req, input.status, "teacher_application", application.id, { score: input.reviewScore });
    res.json(application);
  });

  app.get("/api/admin/courses", requireRole("admin"), async (_req, res) => res.json(await storage.getCourses(true)));
  app.post("/api/admin/courses", requireRole("admin"), requireCsrf, async (req, res) => {
    const input = insertCourseSchema.parse(req.body);
    const course = await storage.createCourse(input);
    await audit(req, "create", "course", course.id);
    res.status(201).json(course);
  });
  app.patch("/api/admin/courses/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const input = insertCourseSchema.partial().parse(req.body);
    const course = await storage.updateCourse(idParam(req.params.id), input);
    if (!course) return res.status(404).json({ message: "Course not found" });
    await audit(req, "update", "course", course.id);
    res.json(course);
  });
  app.delete("/api/admin/courses/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const id = idParam(req.params.id);
    await storage.deleteCourse(id);
    await audit(req, "delete", "course", id);
    res.status(204).end();
  });

  app.get("/api/admin/curriculum", requireRole("admin"), async (req, res) => res.json(await storage.getCurriculum(typeof req.query.courseId === "string" ? idParam(req.query.courseId) : undefined)));
  app.post("/api/admin/curriculum", requireRole("admin"), requireCsrf, async (req, res) => {
    const input = insertCurriculumNodeSchema.parse(req.body);
    const node = await storage.createCurriculumNode(input);
    await audit(req, "create", "curriculum_node", node.id, { type: node.type, courseId: node.courseId });
    res.status(201).json(node);
  });
  app.patch("/api/admin/curriculum/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const input = insertCurriculumNodeSchema.partial().parse(req.body);
    const node = await storage.updateCurriculumNode(idParam(req.params.id), input);
    if (!node) return res.status(404).json({ message: "Curriculum item not found" });
    await audit(req, "update", "curriculum_node", node.id);
    res.json(node);
  });
  app.delete("/api/admin/curriculum/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const id = idParam(req.params.id);
    await storage.deleteCurriculumNode(id);
    await audit(req, "delete", "curriculum_node", id);
    res.status(204).end();
  });

  app.get("/api/admin/sessions", requireRole("admin"), async (_req, res) => res.json(await storage.listSessions()));
  app.post("/api/admin/sessions", requireRole("admin"), requireCsrf, async (req, res) => {
    const schema = z.object({ courseId: z.coerce.number().int().positive(), studentId: z.coerce.number().int().positive(), teacherId: z.coerce.number().int().positive(), title: z.string().min(2), titleAr: z.string().default(""), scheduledAt: z.coerce.date(), durationMinutes: z.coerce.number().int().min(15).max(180), meetingUrl: z.string().url().nullable().optional(), status: z.string().default("scheduled"), attendance: z.string().default("pending"), teacherNotes: z.string().default(""), homework: z.string().default("") });
    const input = schema.parse(req.body);
    const session = await storage.createSession(input);
    await audit(req, "create", "class_session", session.id);
    res.status(201).json(session);
  });
  app.patch("/api/admin/sessions/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const schema = z.object({ title: z.string().min(2).optional(), titleAr: z.string().optional(), scheduledAt: z.coerce.date().optional(), durationMinutes: z.coerce.number().int().min(15).max(180).optional(), meetingUrl: z.string().url().nullable().optional(), status: z.enum(["scheduled", "completed", "cancelled", "rescheduled"]).optional(), attendance: z.enum(["pending", "present", "absent", "late", "excused"]).optional(), teacherNotes: z.string().max(5000).optional(), homework: z.string().max(5000).optional() });
    const item = await storage.updateSession(idParam(req.params.id), schema.parse(req.body));
    if (!item) return res.status(404).json({ message: "Session not found" });
    await audit(req, "update", "class_session", item.id);
    res.json(item);
  });

  app.get("/api/admin/assignments", requireRole("admin"), async (_req, res) => res.json(await storage.listAssignments()));
  app.get("/api/admin/inquiries", requireRole("admin"), async (_req, res) => res.json(await storage.listInquiries()));
  app.patch("/api/admin/inquiries/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const { status } = z.object({ status: z.string().refine(value => allowedInquiryStatuses.has(value)) }).parse(req.body);
    const inquiry = await storage.updateInquiry(idParam(req.params.id), status);
    if (!inquiry) return res.status(404).json({ message: "Inquiry not found" });
    await audit(req, status, "inquiry", inquiry.id);
    res.json(inquiry);
  });

  app.get("/api/posts", async (req, res) => {
    const opts: { language?: string; status?: string } = {};
    if (typeof req.query.lang === "string") opts.language = req.query.lang;
    if (!req.query.all) opts.status = "published";
    res.json(await storage.getPosts(opts));
  });
  app.get("/api/posts/id/:id", requireRole("admin"), async (req, res) => {
    const post = await storage.getPost(idParam(req.params.id));
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  });
  app.get("/api/posts/:slug", async (req, res) => {
    const post = await storage.getPostBySlug(String(req.params.slug));
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  });
  app.post("/api/posts/generate-meta", requireRole("admin"), requireCsrf, async (req, res) => {
    const input = z.object({
      title: z.string().trim().min(1).max(160),
      content: z.string().max(100_000),
      language: z.enum(["en", "ar"]),
    }).parse(req.body);
    const fallback = conciseMeta(input.title, input.content);
    if (!process.env.GEMINI_API_KEY) return res.json({ metaDescription: fallback });

    try {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const prompt = input.language === "ar"
        ? `اكتب وصف ميتا عربيًا واضحًا بين 120 و155 حرفًا لهذه المقالة. لا تضف علامات اقتباس أو معلومات غير موجودة. العنوان: ${input.title}\nالمحتوى: ${plainText(input.content).slice(0, 4000)}`
        : `Write one clear English meta description of 120–155 characters for this article. Do not use quotation marks or add unsupported facts. Title: ${input.title}\nContent: ${plainText(input.content).slice(0, 4000)}`;
      const result = await model.generateContent(prompt);
      const generated = result.response.text().replace(/^["'“”]+|["'“”]+$/g, "").trim();
      res.json({ metaDescription: conciseMeta(input.title, generated || fallback) });
    } catch (error: any) {
      console.error("Meta generation failed:", error?.message || error);
      res.json({ metaDescription: fallback });
    }
  });
  app.post("/api/posts", requireRole("admin"), requireCsrf, async (req, res) => {
    const post = await storage.createPost(insertPostSchema.parse(req.body));
    await audit(req, "create", "post", post.id);
    res.status(201).json(post);
  });
  app.put("/api/posts/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const post = await storage.updatePost(idParam(req.params.id), insertPostSchema.partial().parse(req.body));
    if (!post) return res.status(404).json({ message: "Post not found" });
    await audit(req, "update", "post", post.id);
    res.json(post);
  });
  app.delete("/api/posts/:id", requireRole("admin"), requireCsrf, async (req, res) => {
    const id = idParam(req.params.id);
    await storage.deletePost(id);
    await audit(req, "delete", "post", id);
    res.status(204).end();
  });

  app.post(api.inquiries.create.path, async (req, res) => {
    try {
      const input = insertInquirySchema.parse(req.body);
      const inquiry = await storage.createInquiry(input);
      const language = req.body.language === "ar" ? "ar" : "en";
      const type = req.body.inquiryType === "enroll" ? "enroll" : "trial";
      sendInquiryEmail(inquiry, language, type).catch(error => console.error("Inquiry email failed:", error?.message || error));
      res.status(201).json(inquiry);
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json({ message: error.issues[0]?.message || "Invalid inquiry", field: error.issues[0]?.path.join(".") });
      throw error;
    }
  });

  app.post("/api/chat", async (req, res) => {
    const message = typeof req.body.message === "string" ? req.body.message.trim().slice(0, 1200) : "";
    const language = req.body.language === "ar" ? "ar" : "en";
    if (!message) return res.status(400).json({ error: "Message is required" });
    if (!process.env.GEMINI_API_KEY) {
      return res.json({ reply: language === "ar" ? "يسعدنا مساعدتك في اختيار برنامج القرآن أو التجويد أو اللغة العربية. احجز حصة تقييم مجانية من صفحة التواصل، وسنقترح لك المسار الأنسب." : "We can help you choose a Quran, Tajweed or Arabic pathway. Book a free assessment from the contact page and we will recommend the right starting point." });
    }
    try {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const courses = await storage.getCourses();
      const courseNames = courses.map(course => language === "ar" ? course.titleAr : course.title).join(", ");
      const instruction = language === "ar"
        ? `أنت مساعد قبول لأكاديمية سلسبيلا. أجب بالعربية بإيجاز اعتماداً فقط على هذه المعلومات: الدورات: ${courseNames}. توجد حصة تقييم مجانية وحصص فردية 30 أو 45 أو 60 دقيقة. لا تقدم فتاوى ولا تخترع مؤهلات أو أسعاراً. عند عدم اليقين وجّه المستخدم لصفحة التواصل.`
        : `You are Salsabela Academy's admissions assistant. Reply briefly in English using only this information: courses: ${courseNames}. A free assessment and private 30, 45 or 60-minute lessons are available. Do not give religious rulings or invent credentials or prices. When uncertain, direct the user to the contact page.`;
      const result = await model.generateContent(`${instruction}\n\nVisitor question: ${message}`);
      res.json({ reply: result.response.text() });
    } catch (error: any) {
      console.error("Chat error:", error?.message || error);
      res.status(503).json({ error: language === "ar" ? "تعذر الرد الآن. يمكنك التواصل معنا مباشرة." : "The assistant is unavailable right now. Please contact us directly." });
    }
  });

  return httpServer;
}
