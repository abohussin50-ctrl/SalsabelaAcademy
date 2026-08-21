import { and, asc, desc, eq, or } from "drizzle-orm";
import { db } from "./db";
import { hashPassword, withoutPassword } from "./auth";
import {
  assignments,
  auditLogs,
  classSessions,
  courses,
  curriculumNodes,
  enrollments,
  inquiries,
  notifications,
  posts,
  teacherApplications,
  users,
  type Assignment,
  type AuditLog,
  type ClassSession,
  type Course,
  type CurriculumNode,
  type Enrollment,
  type Inquiry,
  type InsertCourse,
  type InsertInquiry,
  type InsertPost,
  type InsertTeacherApplication,
  type Notification,
  type Post,
  type PublicUser,
  type TeacherApplication,
  type User,
} from "@shared/schema";

type TeacherCard = { user: PublicUser; application: TeacherApplication };
type EnrollmentView = Enrollment & { course?: Course; teacher?: PublicUser; student?: PublicUser };
type SessionView = ClassSession & { course?: Course; student?: PublicUser; teacher?: PublicUser };
type AssignmentView = Assignment & { course?: Course; student?: PublicUser; teacher?: PublicUser };

const now = () => new Date();

const courseSeeds: Course[] = [
  {
    id: 1, slug: "quran-reading", title: "Quran Reading Foundations", titleAr: "تأسيس تلاوة القرآن",
    description: "Build a confident, accurate recitation from Arabic letters to fluent reading with personal correction in every session.",
    descriptionAr: "ابنِ تلاوة صحيحة وواثقة من الحروف العربية حتى القراءة المتقنة، مع تصحيح شخصي في كل حصة.",
    imageUrl: "https://i.postimg.cc/3RBgfgjF/Quran-Reading-for-Beginners.jpg", imageUrlAr: "https://i.postimg.cc/Y931D1ND/tlawt-alqran-llmbtdyyn.jpg",
    duration: "Personal learning plan", durationAr: "خطة تعلم شخصية", classDetails: "30, 45 or 60-minute private sessions", classDetailsAr: "حصص فردية لمدة 30 أو 45 أو 60 دقيقة",
    price: "From $9 / hour", priceCents: 900, currency: "USD", level: "Beginner", levelAr: "مبتدئ", category: "quran", status: "published", featured: true, sortOrder: 1, createdAt: now(), updatedAt: now(),
  },
  {
    id: 2, slug: "tajweed-mastery", title: "Applied Tajweed", titleAr: "التجويد التطبيقي",
    description: "Learn Tajweed as a practical recitation skill through guided examples, listening drills and precise teacher feedback.",
    descriptionAr: "تعلّم التجويد كمهارة تلاوة عملية من خلال الأمثلة والتدريب السمعي وملاحظات المعلم الدقيقة.",
    imageUrl: "https://i.postimg.cc/Kc0PnD8R/Advanced-Tajweed-Rules.jpg", imageUrlAr: "https://i.postimg.cc/fW8cxfRt/ahkam-altjwyd-almtqdmt.jpg",
    duration: "12 learning stages", durationAr: "12 مرحلة تعليمية", classDetails: "Private live instruction", classDetailsAr: "تعليم مباشر وفردي",
    price: "From $9 / hour", priceCents: 900, currency: "USD", level: "Intermediate", levelAr: "متوسط", category: "tajweed", status: "published", featured: true, sortOrder: 2, createdAt: now(), updatedAt: now(),
  },
  {
    id: 3, slug: "quran-memorization", title: "Quran Memorization", titleAr: "حفظ القرآن الكريم",
    description: "A balanced Hifz system combining new memorization, recent revision and long-term review around your pace.",
    descriptionAr: "نظام متوازن للحفظ يجمع بين الحفظ الجديد والمراجعة القريبة والتثبيت طويل المدى وفق قدرتك.",
    imageUrl: "https://i.postimg.cc/L6q1jdWb/Quran-Memorization-(Hifz).jpg", imageUrlAr: "https://i.postimg.cc/X7Ty8HMm/hfz-alqran-alkrym.jpg",
    duration: "Adaptive Hifz plan", durationAr: "خطة حفظ مرنة", classDetails: "Progress and revision tracking", classDetailsAr: "متابعة الحفظ والمراجعة",
    price: "From $9 / hour", priceCents: 900, currency: "USD", level: "All Levels", levelAr: "جميع المستويات", category: "quran", status: "published", featured: true, sortOrder: 3, createdAt: now(), updatedAt: now(),
  },
  {
    id: 4, slug: "arabic-language", title: "Arabic Language Pathway", titleAr: "مسار اللغة العربية",
    description: "A structured route through reading, listening, conversation, vocabulary and grammar for children and adults.",
    descriptionAr: "مسار منظم في القراءة والاستماع والمحادثة والمفردات والقواعد للأطفال والكبار.",
    imageUrl: "https://i.postimg.cc/43GHCYxM/Arabic-Language-Mastery.jpg", imageUrlAr: "https://i.postimg.cc/43GHCY3g/atqan-allght-al%CA%BFrbyt.jpg",
    duration: "Six progressive levels", durationAr: "ستة مستويات متدرجة", classDetails: "Placement-led private lessons", classDetailsAr: "حصص فردية تبدأ بتحديد المستوى",
    price: "From $9 / hour", priceCents: 900, currency: "USD", level: "All Levels", levelAr: "جميع المستويات", category: "arabic", status: "published", featured: false, sortOrder: 4, createdAt: now(), updatedAt: now(),
  },
  {
    id: 5, slug: "tafsir-tadabbur", title: "Tafsir & Reflection", titleAr: "التفسير والتدبر",
    description: "Understand Quranic meanings through clear, source-led lessons and practical reflection appropriate to each learner.",
    descriptionAr: "افهم معاني القرآن من خلال دروس واضحة قائمة على المصادر وتدبر عملي يناسب مستوى كل طالب.",
    imageUrl: "https://i.postimg.cc/XNrLLdfV/1quran-interpretation-and-reflection.jpg", imageUrlAr: "https://i.postimg.cc/qqK7Rj9k/kwrs-altfsyr-1waltdbr.jpg",
    duration: "Topic-based pathway", durationAr: "مسار موضوعي", classDetails: "Guided reading and discussion", classDetailsAr: "قراءة ونقاش موجهان",
    price: "From $9 / hour", priceCents: 900, currency: "USD", level: "All Levels", levelAr: "جميع المستويات", category: "islamic-studies", status: "published", featured: false, sortOrder: 5, createdAt: now(), updatedAt: now(),
  },
  {
    id: 6, slug: "custom-path", title: "Personal Learning Path", titleAr: "مسار تعليمي مخصص",
    description: "Combine Quran, Tajweed and Arabic objectives in one teacher-designed plan built around your assessment.",
    descriptionAr: "اجمع أهداف القرآن والتجويد والعربية في خطة واحدة يصممها المعلم بناءً على تقييم مستواك.",
    imageUrl: "https://i.postimg.cc/0546kWNV/on-demand-course.jpg", imageUrlAr: "https://i.postimg.cc/HWNJYZLv/dwrt-hsb-altlb.jpg",
    duration: "Designed after assessment", durationAr: "تُصمم بعد التقييم", classDetails: "One-to-one mentoring", classDetailsAr: "متابعة فردية",
    price: "Tailored plan", priceCents: null, currency: "USD", level: "All Levels", levelAr: "جميع المستويات", category: "custom", status: "published", featured: false, sortOrder: 6, createdAt: now(), updatedAt: now(),
  },
];

class MemoryState {
  users: User[] = [
    { id: 1, email: "admin@salsabela.academy", passwordHash: hashPassword("SalsabelaAdmin2026!"), role: "admin", firstName: "Ahmed", lastName: "Academy", phone: null, avatarUrl: null, language: "ar", timezone: "Africa/Cairo", status: "active", emailVerified: true, lastLoginAt: null, createdAt: now(), updatedAt: now() },
    { id: 2, email: "teacher@salsabela.academy", passwordHash: hashPassword("TeacherDemo2026!"), role: "teacher", firstName: "Yusuf", lastName: "Mahmoud", phone: null, avatarUrl: null, language: "en", timezone: "Africa/Cairo", status: "active", emailVerified: true, lastLoginAt: null, createdAt: now(), updatedAt: now() },
    { id: 3, email: "student@salsabela.academy", passwordHash: hashPassword("StudentDemo2026!"), role: "student", firstName: "Omar", lastName: "Hassan", phone: null, avatarUrl: null, language: "en", timezone: "Europe/London", status: "active", emailVerified: true, lastLoginAt: null, createdAt: now(), updatedAt: now() },
    { id: 4, email: "maryam.teacher@example.com", passwordHash: hashPassword("TeacherApplicant2026!"), role: "teacher", firstName: "Maryam", lastName: "Ali", phone: null, avatarUrl: null, language: "en", timezone: "America/New_York", status: "pending", emailVerified: true, lastLoginAt: null, createdAt: now(), updatedAt: now() },
  ];
  courses: Course[] = structuredClone(courseSeeds).map(c => ({ ...c, createdAt: now(), updatedAt: now() }));
  applications: TeacherApplication[] = [
    { id: 1, userId: 2, status: "approved", country: "Egypt", headline: "Quran and Tajweed instructor", bio: "Ijazah-qualified Quran teacher focused on careful recitation, practical Tajweed and supportive lesson plans for learners of different ages.", languages: ["Arabic", "English"], specializations: ["Quran Reading", "Tajweed", "Hifz"], ageGroups: ["Children", "Adults"], yearsExperience: 8, education: "Faculty of Arabic and Islamic Studies", ijazat: "Hafs 'an Asim", documentUrls: [], introductionUrl: null, availability: {}, adminNotes: "Verified in preview data", reviewScore: 94, isPublic: true, reviewedBy: 1, reviewedAt: now(), submittedAt: now(), updatedAt: now() },
    { id: 2, userId: 4, status: "submitted", country: "United States", headline: "Arabic and Quran teacher for children", bio: "Arabic and Quran educator with a patient, structured approach. I use short learning goals, parent-friendly reports and age-appropriate activities in every lesson.", languages: ["Arabic", "English"], specializations: ["Arabic", "Noorani Qaida"], ageGroups: ["Children", "Teens"], yearsExperience: 5, education: "BA in Arabic Language", ijazat: "Currently completing an Ijazah pathway", documentUrls: [], introductionUrl: null, availability: {}, adminNotes: "", reviewScore: null, isPublic: false, reviewedBy: null, reviewedAt: null, submittedAt: now(), updatedAt: now() },
  ];
  curriculum: CurriculumNode[] = [
    { id: 1, courseId: 1, parentId: null, type: "level", title: "Reading Foundations", titleAr: "أساسيات القراءة", description: "Letters, vowels and connected forms", descriptionAr: "الحروف والحركات وأشكال الاتصال", content: {}, estimatedMinutes: 240, sortOrder: 1, status: "published", createdAt: now(), updatedAt: now() },
    { id: 2, courseId: 1, parentId: 1, type: "unit", title: "Letters and articulation", titleAr: "الحروف والمخارج", description: "Recognise and pronounce each letter", descriptionAr: "تمييز كل حرف ونطقه", content: {}, estimatedMinutes: 120, sortOrder: 1, status: "published", createdAt: now(), updatedAt: now() },
    { id: 3, courseId: 1, parentId: 2, type: "lesson", title: "Letter groups 1–7", titleAr: "مجموعات الحروف 1–7", description: "Guided recognition and listening practice", descriptionAr: "تدريب موجه على التمييز والاستماع", content: { activity: "listening" }, estimatedMinutes: 45, sortOrder: 1, status: "published", createdAt: now(), updatedAt: now() },
    { id: 4, courseId: 3, parentId: null, type: "level", title: "Juz Amma Plan", titleAr: "خطة جزء عم", description: "New memorization and spaced review", descriptionAr: "حفظ جديد ومراجعة متباعدة", content: { reviewCycle: [1, 3, 7, 14] }, estimatedMinutes: 600, sortOrder: 1, status: "published", createdAt: now(), updatedAt: now() },
  ];
  enrollments: Enrollment[] = [
    { id: 1, studentId: 3, courseId: 3, teacherId: 2, status: "active", progress: 42, learningGoal: "Memorise Juz Amma with stable revision", startedAt: now(), completedAt: null },
    { id: 2, studentId: 3, courseId: 2, teacherId: 2, status: "active", progress: 18, learningGoal: "Apply core Tajweed rules in recitation", startedAt: now(), completedAt: null },
  ];
  sessions: ClassSession[] = [
    { id: 1, courseId: 3, studentId: 3, teacherId: 2, title: "Surah An-Naba · verses 1–16", titleAr: "سورة النبأ · الآيات 1–16", scheduledAt: new Date(Date.now() + 86400000), durationMinutes: 45, meetingUrl: "https://meet.google.com/", status: "scheduled", attendance: "pending", teacherNotes: "", homework: "Review verses 1–10 five times", createdAt: now(), updatedAt: now() },
    { id: 2, courseId: 2, studentId: 3, teacherId: 2, title: "Madd rules · guided practice", titleAr: "أحكام المد · تدريب تطبيقي", scheduledAt: new Date(Date.now() + 3 * 86400000), durationMinutes: 45, meetingUrl: "https://meet.google.com/", status: "scheduled", attendance: "pending", teacherNotes: "", homework: "Listen and mark the natural madd examples", createdAt: now(), updatedAt: now() },
  ];
  assignments: Assignment[] = [
    { id: 1, courseId: 3, studentId: 3, teacherId: 2, title: "Record verses 1–10", instructions: "Submit one clear recording without background noise.", type: "audio", dueAt: new Date(Date.now() + 2 * 86400000), status: "assigned", score: null, feedback: "", submissionUrl: null, createdAt: now(), updatedAt: now() },
    { id: 2, courseId: 2, studentId: 3, teacherId: 2, title: "Identify natural madd", instructions: "Complete the examples from the lesson sheet.", type: "worksheet", dueAt: new Date(Date.now() + 4 * 86400000), status: "assigned", score: null, feedback: "", submissionUrl: null, createdAt: now(), updatedAt: now() },
  ];
  notifications: Notification[] = [
    { id: 1, userId: 3, title: "Next lesson confirmed", body: "Your Quran memorization lesson is scheduled for tomorrow.", type: "session", read: false, createdAt: now() },
    { id: 2, userId: 2, title: "New teacher guidance", body: "Remember to submit the session report after every lesson.", type: "info", read: false, createdAt: now() },
  ];
  inquiries: Inquiry[] = [
    { id: 1, name: "Amina Khan", email: "amina@example.com", phone: "+44 0000 000000", courseInterest: "Quran Reading Foundations", message: "I would like a trial lesson for my daughter.", status: "pending", createdAt: now() },
    { id: 2, name: "Ibrahim Saleh", email: "ibrahim@example.com", phone: null, courseInterest: "Arabic Language Pathway", message: "Adult beginner, evening availability.", status: "contacted", createdAt: new Date(Date.now() - 86400000) },
  ];
  posts: Post[] = [];
  logs: AuditLog[] = [];
}

const memory = new MemoryState();

function nextId<T extends { id: number }>(items: T[]) {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

function publicUsersMap(items: User[]) {
  return new Map(items.map(user => [user.id, withoutPassword(user)]));
}

export class AcademyStorage {
  readonly isPreview = !db;

  async ensureSeedData() {
    if (!db) return;
    const existingCourses = await db.select({ id: courses.id }).from(courses).limit(1);
    if (!existingCourses.length) {
      for (const seed of courseSeeds) {
        const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...course } = seed;
        await db.insert(courses).values(course);
      }
    }
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (adminEmail && adminPassword && adminPassword.length >= 12) {
      const [existingAdmin] = await db.select().from(users).where(eq(users.email, adminEmail));
      if (!existingAdmin) {
        await db.insert(users).values({
          email: adminEmail,
          passwordHash: hashPassword(adminPassword),
          role: "admin",
          firstName: process.env.ADMIN_FIRST_NAME || "Academy",
          lastName: process.env.ADMIN_LAST_NAME || "Owner",
          language: "ar",
          timezone: process.env.ACADEMY_TIMEZONE || "Africa/Cairo",
          status: "active",
          emailVerified: true,
        });
      }
    } else {
      console.warn("ADMIN_EMAIL and a 12+ character ADMIN_PASSWORD are required to bootstrap the production owner account.");
    }
  }

  async getCourses(includeAll = false): Promise<Course[]> {
    if (!db) return memory.courses.filter(c => includeAll || c.status === "published").sort((a, b) => a.sortOrder - b.sortOrder);
    if (includeAll) return db.select().from(courses).orderBy(asc(courses.sortOrder));
    return db.select().from(courses).where(eq(courses.status, "published")).orderBy(asc(courses.sortOrder));
  }

  async getCourse(id: number): Promise<Course | undefined> {
    if (!db) return memory.courses.find(c => c.id === id);
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async createCourse(input: InsertCourse): Promise<Course> {
    if (!db) {
      const course = { ...input, id: nextId(memory.courses), createdAt: now(), updatedAt: now() } as Course;
      memory.courses.push(course);
      return course;
    }
    const [course] = await db.insert(courses).values(input).returning();
    return course;
  }

  async updateCourse(id: number, input: Partial<InsertCourse>): Promise<Course | undefined> {
    if (!db) {
      const index = memory.courses.findIndex(c => c.id === id);
      if (index < 0) return undefined;
      memory.courses[index] = { ...memory.courses[index], ...input, updatedAt: now() };
      return memory.courses[index];
    }
    const [course] = await db.update(courses).set({ ...input, updatedAt: now() }).where(eq(courses.id, id)).returning();
    return course;
  }

  async deleteCourse(id: number) {
    if (!db) {
      memory.courses = memory.courses.filter(c => c.id !== id);
      memory.curriculum = memory.curriculum.filter(n => n.courseId !== id);
      return;
    }
    await db.delete(courses).where(eq(courses.id, id));
  }

  async getUser(id: number): Promise<User | undefined> {
    if (!db) return memory.users.find(u => u.id === id);
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const normalized = email.trim().toLowerCase();
    if (!db) return memory.users.find(u => u.email === normalized);
    const [user] = await db.select().from(users).where(eq(users.email, normalized));
    return user;
  }

  async createUser(input: Omit<User, "id" | "createdAt" | "updatedAt" | "lastLoginAt">): Promise<User> {
    const value = { ...input, email: input.email.trim().toLowerCase() };
    if (!db) {
      const user: User = { ...value, id: nextId(memory.users), lastLoginAt: null, createdAt: now(), updatedAt: now() };
      memory.users.push(user);
      return user;
    }
    const [user] = await db.insert(users).values(value).returning();
    return user;
  }

  async touchLogin(id: number) {
    if (!db) {
      const user = memory.users.find(u => u.id === id);
      if (user) user.lastLoginAt = now();
      return;
    }
    await db.update(users).set({ lastLoginAt: now() }).where(eq(users.id, id));
  }

  async listUsers(role?: string): Promise<PublicUser[]> {
    let result: User[];
    if (!db) result = memory.users.filter(u => !role || u.role === role);
    else result = role
      ? await db.select().from(users).where(eq(users.role, role)).orderBy(desc(users.createdAt))
      : await db.select().from(users).orderBy(desc(users.createdAt));
    return result.map(withoutPassword);
  }

  async updateUser(id: number, input: Partial<Pick<User, "status" | "role" | "firstName" | "lastName" | "phone" | "timezone" | "language">>): Promise<PublicUser | undefined> {
    if (!db) {
      const index = memory.users.findIndex(u => u.id === id);
      if (index < 0) return undefined;
      memory.users[index] = { ...memory.users[index], ...input, updatedAt: now() };
      return withoutPassword(memory.users[index]);
    }
    const [user] = await db.update(users).set({ ...input, updatedAt: now() }).where(eq(users.id, id)).returning();
    return user ? withoutPassword(user) : undefined;
  }

  async createTeacherApplication(userId: number, input: InsertTeacherApplication): Promise<TeacherApplication> {
    const existing = await this.getTeacherApplicationByUser(userId);
    if (existing) return (await this.updateTeacherApplication(existing.id, { ...input, status: "submitted" }))!;
    if (!db) {
      const application = { ...input, id: nextId(memory.applications), userId, status: "submitted", adminNotes: "", reviewScore: null, isPublic: false, reviewedBy: null, reviewedAt: null, submittedAt: now(), updatedAt: now() } as TeacherApplication;
      memory.applications.push(application);
      return application;
    }
    const [application] = await db.insert(teacherApplications).values({ ...input, userId }).returning();
    return application;
  }

  async getTeacherApplicationByUser(userId: number) {
    if (!db) return memory.applications.find(a => a.userId === userId);
    const [application] = await db.select().from(teacherApplications).where(eq(teacherApplications.userId, userId));
    return application;
  }

  async listTeacherApplications(status?: string): Promise<TeacherCard[]> {
    if (!db) {
      const userMap = publicUsersMap(memory.users);
      return memory.applications.filter(a => !status || a.status === status).map(application => ({ user: userMap.get(application.userId)!, application }));
    }
    const rows = status
      ? await db.select({ user: users, application: teacherApplications }).from(teacherApplications).innerJoin(users, eq(teacherApplications.userId, users.id)).where(eq(teacherApplications.status, status)).orderBy(desc(teacherApplications.submittedAt))
      : await db.select({ user: users, application: teacherApplications }).from(teacherApplications).innerJoin(users, eq(teacherApplications.userId, users.id)).orderBy(desc(teacherApplications.submittedAt));
    return rows.map(row => ({ user: withoutPassword(row.user), application: row.application }));
  }

  async listPublicTeachers(): Promise<TeacherCard[]> {
    const items = await this.listTeacherApplications("approved");
    return items.filter(item => item.application.isPublic && item.user.status === "active");
  }

  async updateTeacherApplication(id: number, input: Partial<TeacherApplication>): Promise<TeacherApplication | undefined> {
    const clean = { ...input, id: undefined, userId: undefined, updatedAt: now() } as Partial<TeacherApplication>;
    delete clean.id;
    delete clean.userId;
    if (!db) {
      const index = memory.applications.findIndex(a => a.id === id);
      if (index < 0) return undefined;
      memory.applications[index] = { ...memory.applications[index], ...clean };
      const user = memory.users.find(u => u.id === memory.applications[index].userId);
      if (user && clean.status === "approved") user.status = "active";
      return memory.applications[index];
    }
    const [application] = await db.update(teacherApplications).set(clean).where(eq(teacherApplications.id, id)).returning();
    if (application && clean.status === "approved") {
      await db.update(users).set({ status: "active", updatedAt: now() }).where(eq(users.id, application.userId));
    }
    return application;
  }

  async getCurriculum(courseId?: number): Promise<CurriculumNode[]> {
    if (!db) return memory.curriculum.filter(n => !courseId || n.courseId === courseId).sort((a, b) => a.sortOrder - b.sortOrder);
    return courseId
      ? db.select().from(curriculumNodes).where(eq(curriculumNodes.courseId, courseId)).orderBy(asc(curriculumNodes.sortOrder))
      : db.select().from(curriculumNodes).orderBy(asc(curriculumNodes.courseId), asc(curriculumNodes.sortOrder));
  }

  async createCurriculumNode(input: typeof curriculumNodes.$inferInsert): Promise<CurriculumNode> {
    if (!db) {
      const node: CurriculumNode = { ...input, id: nextId(memory.curriculum), createdAt: now(), updatedAt: now() } as CurriculumNode;
      memory.curriculum.push(node);
      return node;
    }
    const [node] = await db.insert(curriculumNodes).values(input).returning();
    return node;
  }

  async updateCurriculumNode(id: number, input: Partial<typeof curriculumNodes.$inferInsert>): Promise<CurriculumNode | undefined> {
    if (!db) {
      const index = memory.curriculum.findIndex(n => n.id === id);
      if (index < 0) return undefined;
      memory.curriculum[index] = { ...memory.curriculum[index], ...input, updatedAt: now() };
      return memory.curriculum[index];
    }
    const [node] = await db.update(curriculumNodes).set({ ...input, updatedAt: now() }).where(eq(curriculumNodes.id, id)).returning();
    return node;
  }

  async deleteCurriculumNode(id: number) {
    if (!db) {
      const descendants = new Set<number>([id]);
      let changed = true;
      while (changed) {
        changed = false;
        for (const node of memory.curriculum) if (node.parentId && descendants.has(node.parentId) && !descendants.has(node.id)) { descendants.add(node.id); changed = true; }
      }
      memory.curriculum = memory.curriculum.filter(n => !descendants.has(n.id));
      return;
    }
    await db.delete(curriculumNodes).where(or(eq(curriculumNodes.id, id), eq(curriculumNodes.parentId, id)));
  }

  async getEnrollmentsForUser(userId: number, role: string): Promise<EnrollmentView[]> {
    const records = !db
      ? memory.enrollments.filter(e => role === "student" ? e.studentId === userId : role === "teacher" ? e.teacherId === userId : true)
      : role === "student"
        ? await db.select().from(enrollments).where(eq(enrollments.studentId, userId))
        : role === "teacher"
          ? await db.select().from(enrollments).where(eq(enrollments.teacherId, userId))
          : await db.select().from(enrollments);
    const allCourses = await this.getCourses(true);
    const allUsers = await this.listUsers();
    const courseMap = new Map(allCourses.map(c => [c.id, c]));
    const userMap = new Map(allUsers.map(u => [u.id, u]));
    return records.map(record => ({ ...record, course: courseMap.get(record.courseId), teacher: record.teacherId ? userMap.get(record.teacherId) : undefined, student: userMap.get(record.studentId) }));
  }

  async listSessions(filter?: { userId?: number; role?: string }): Promise<SessionView[]> {
    let records: ClassSession[];
    if (!db) records = memory.sessions.filter(s => !filter?.userId || (filter.role === "student" ? s.studentId === filter.userId : filter.role === "teacher" ? s.teacherId === filter.userId : true));
    else if (filter?.userId && filter.role === "student") records = await db.select().from(classSessions).where(eq(classSessions.studentId, filter.userId)).orderBy(asc(classSessions.scheduledAt));
    else if (filter?.userId && filter.role === "teacher") records = await db.select().from(classSessions).where(eq(classSessions.teacherId, filter.userId)).orderBy(asc(classSessions.scheduledAt));
    else records = await db.select().from(classSessions).orderBy(asc(classSessions.scheduledAt));
    const allCourses = await this.getCourses(true);
    const allUsers = await this.listUsers();
    const courseMap = new Map(allCourses.map(c => [c.id, c]));
    const userMap = new Map(allUsers.map(u => [u.id, u]));
    return records.map(record => ({ ...record, course: courseMap.get(record.courseId), student: userMap.get(record.studentId), teacher: userMap.get(record.teacherId) }));
  }

  async createSession(input: typeof classSessions.$inferInsert): Promise<ClassSession> {
    if (!db) {
      const item: ClassSession = { ...input, id: nextId(memory.sessions), createdAt: now(), updatedAt: now() } as ClassSession;
      memory.sessions.push(item);
      return item;
    }
    const [item] = await db.insert(classSessions).values(input).returning();
    return item;
  }

  async updateSession(id: number, input: Partial<typeof classSessions.$inferInsert>) {
    if (!db) {
      const index = memory.sessions.findIndex(s => s.id === id);
      if (index < 0) return undefined;
      memory.sessions[index] = { ...memory.sessions[index], ...input, updatedAt: now() };
      return memory.sessions[index];
    }
    const [item] = await db.update(classSessions).set({ ...input, updatedAt: now() }).where(eq(classSessions.id, id)).returning();
    return item;
  }

  async listAssignments(filter?: { userId?: number; role?: string }): Promise<AssignmentView[]> {
    let records: Assignment[];
    if (!db) records = memory.assignments.filter(a => !filter?.userId || (filter.role === "student" ? a.studentId === filter.userId : filter.role === "teacher" ? a.teacherId === filter.userId : true));
    else if (filter?.userId && filter.role === "student") records = await db.select().from(assignments).where(eq(assignments.studentId, filter.userId)).orderBy(asc(assignments.dueAt));
    else if (filter?.userId && filter.role === "teacher") records = await db.select().from(assignments).where(eq(assignments.teacherId, filter.userId)).orderBy(asc(assignments.dueAt));
    else records = await db.select().from(assignments).orderBy(asc(assignments.dueAt));
    const allCourses = await this.getCourses(true);
    const allUsers = await this.listUsers();
    const courseMap = new Map(allCourses.map(c => [c.id, c]));
    const userMap = new Map(allUsers.map(u => [u.id, u]));
    return records.map(record => ({ ...record, course: courseMap.get(record.courseId), student: userMap.get(record.studentId), teacher: userMap.get(record.teacherId) }));
  }

  async createAssignment(input: typeof assignments.$inferInsert): Promise<Assignment> {
    if (!db) {
      const item: Assignment = { ...input, id: nextId(memory.assignments), createdAt: now(), updatedAt: now() } as Assignment;
      memory.assignments.push(item);
      return item;
    }
    const [item] = await db.insert(assignments).values(input).returning();
    return item;
  }

  async updateAssignment(id: number, input: Partial<typeof assignments.$inferInsert>) {
    if (!db) {
      const index = memory.assignments.findIndex(a => a.id === id);
      if (index < 0) return undefined;
      memory.assignments[index] = { ...memory.assignments[index], ...input, updatedAt: now() };
      return memory.assignments[index];
    }
    const [item] = await db.update(assignments).set({ ...input, updatedAt: now() }).where(eq(assignments.id, id)).returning();
    return item;
  }

  async listNotifications(userId: number) {
    if (!db) return memory.notifications.filter(n => n.userId === userId).sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
    return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }

  async createInquiry(input: InsertInquiry): Promise<Inquiry> {
    if (!db) {
      const item: Inquiry = { ...input, id: nextId(memory.inquiries), phone: input.phone || null, message: input.message || null, status: "pending", createdAt: now() };
      memory.inquiries.push(item);
      return item;
    }
    const [item] = await db.insert(inquiries).values(input).returning();
    return item;
  }

  async listInquiries() {
    if (!db) return [...memory.inquiries].sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
    return db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
  }

  async updateInquiry(id: number, status: string) {
    if (!db) {
      const item = memory.inquiries.find(i => i.id === id);
      if (item) item.status = status;
      return item;
    }
    const [item] = await db.update(inquiries).set({ status }).where(eq(inquiries.id, id)).returning();
    return item;
  }

  async getPosts(opts?: { language?: string; status?: string }): Promise<Post[]> {
    if (!db) return memory.posts.filter(p => (!opts?.language || p.language === opts.language) && (!opts?.status || p.status === opts.status)).sort((a, b) => Number(b.createdAt) - Number(a.createdAt));
    const conditions = [];
    if (opts?.language) conditions.push(eq(posts.language, opts.language));
    if (opts?.status) conditions.push(eq(posts.status, opts.status));
    if (!conditions.length) return db.select().from(posts).orderBy(desc(posts.createdAt));
    return db.select().from(posts).where(and(...conditions)).orderBy(desc(posts.createdAt));
  }

  async getPostBySlug(slug: string) {
    if (!db) return memory.posts.find(p => p.slug === slug);
    const [post] = await db.select().from(posts).where(eq(posts.slug, slug));
    return post;
  }

  async getPost(id: number) {
    if (!db) return memory.posts.find(p => p.id === id);
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async createPost(input: InsertPost): Promise<Post> {
    if (!db) {
      const item = { ...input, id: nextId(memory.posts), coverImage: input.coverImage || null, metaDescription: input.metaDescription || null, createdAt: now(), updatedAt: now() } as Post;
      memory.posts.push(item);
      return item;
    }
    const [item] = await db.insert(posts).values(input).returning();
    return item;
  }

  async updatePost(id: number, input: Partial<InsertPost>): Promise<Post | undefined> {
    if (!db) {
      const index = memory.posts.findIndex(p => p.id === id);
      if (index < 0) return undefined;
      memory.posts[index] = { ...memory.posts[index], ...input, updatedAt: now() };
      return memory.posts[index];
    }
    const [item] = await db.update(posts).set({ ...input, updatedAt: now() }).where(eq(posts.id, id)).returning();
    return item;
  }

  async deletePost(id: number) {
    if (!db) { memory.posts = memory.posts.filter(p => p.id !== id); return; }
    await db.delete(posts).where(eq(posts.id, id));
  }

  async addAuditLog(input: Omit<typeof auditLogs.$inferInsert, "id" | "createdAt">) {
    if (!db) {
      memory.logs.push({ ...input, id: nextId(memory.logs), actorId: input.actorId || null, ipAddress: input.ipAddress || null, createdAt: now() } as AuditLog);
      return;
    }
    await db.insert(auditLogs).values(input);
  }

  async listAuditLogs(limit = 40) {
    if (!db) return [...memory.logs].sort((a, b) => Number(b.createdAt) - Number(a.createdAt)).slice(0, limit);
    return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit);
  }

  async dashboard(userId: number, role: string) {
    if (role === "admin") {
      const [allUsers, applications, allCourses, sessions, allInquiries, logs] = await Promise.all([
        this.listUsers(), this.listTeacherApplications(), this.getCourses(true), this.listSessions(), this.listInquiries(), this.listAuditLogs(12),
      ]);
      return {
        role, preview: this.isPreview,
        metrics: {
          students: allUsers.filter(u => u.role === "student").length,
          activeTeachers: applications.filter(a => a.application.status === "approved" && a.application.isPublic).length,
          pendingTeachers: applications.filter(a => ["submitted", "review", "interview"].includes(a.application.status)).length,
          publishedCourses: allCourses.filter(c => c.status === "published").length,
          upcomingSessions: sessions.filter(s => s.status === "scheduled" && new Date(s.scheduledAt) > now()).length,
          pendingInquiries: allInquiries.filter(i => i.status === "pending").length,
        },
        applications, courses: allCourses, sessions: sessions.slice(0, 12), inquiries: allInquiries.slice(0, 12), logs,
      };
    }
    const [user, userEnrollments, sessions, userAssignments, userNotifications, application] = await Promise.all([
      this.getUser(userId), this.getEnrollmentsForUser(userId, role), this.listSessions({ userId, role }), this.listAssignments({ userId, role }), this.listNotifications(userId), role === "teacher" ? this.getTeacherApplicationByUser(userId) : Promise.resolve(undefined),
    ]);
    return { role, preview: this.isPreview, user: user ? withoutPassword(user) : null, enrollments: userEnrollments, sessions, assignments: userAssignments, notifications: userNotifications, application };
  }
}

export const storage = new AcademyStorage();
