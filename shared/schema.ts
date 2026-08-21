import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("student"),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: varchar("phone", { length: 32 }),
  avatarUrl: text("avatar_url"),
  language: varchar("language", { length: 8 }).notNull().default("en"),
  timezone: text("timezone").notNull().default("UTC"),
  status: text("status").notNull().default("active"),
  emailVerified: boolean("email_verified").notNull().default(false),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  emailUnique: uniqueIndex("users_email_unique").on(table.email),
}));

export const teacherApplications = pgTable("teacher_applications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("submitted"),
  country: text("country").notNull().default(""),
  headline: text("headline").notNull().default(""),
  bio: text("bio").notNull().default(""),
  languages: jsonb("languages").$type<string[]>().notNull().default([]),
  specializations: jsonb("specializations").$type<string[]>().notNull().default([]),
  ageGroups: jsonb("age_groups").$type<string[]>().notNull().default([]),
  yearsExperience: integer("years_experience").notNull().default(0),
  education: text("education").notNull().default(""),
  ijazat: text("ijazat").notNull().default(""),
  documentUrls: jsonb("document_urls").$type<string[]>().notNull().default([]),
  introductionUrl: text("introduction_url"),
  availability: jsonb("availability").$type<Record<string, string[]>>().notNull().default({}),
  adminNotes: text("admin_notes").notNull().default(""),
  reviewScore: integer("review_score"),
  isPublic: boolean("is_public").notNull().default(false),
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  submittedAt: timestamp("submitted_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userUnique: uniqueIndex("teacher_applications_user_unique").on(table.userId),
}));

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().default(""),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull().default(""),
  description: text("description").notNull(),
  descriptionAr: text("description_ar").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  imageUrlAr: text("image_url_ar").notNull().default(""),
  duration: text("duration").notNull().default("Flexible"),
  durationAr: text("duration_ar").notNull().default("مرن"),
  classDetails: text("class_details").notNull().default(""),
  classDetailsAr: text("class_details_ar").notNull().default(""),
  price: text("price").notNull().default("Based on plan"),
  priceCents: integer("price_cents"),
  currency: varchar("currency", { length: 8 }).notNull().default("USD"),
  level: text("level").notNull().default("All Levels"),
  levelAr: text("level_ar").notNull().default("جميع المستويات"),
  category: text("category").notNull().default("quran"),
  status: text("status").notNull().default("published"),
  featured: boolean("featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  slugUnique: uniqueIndex("courses_slug_unique").on(table.slug),
}));

export const curriculumNodes = pgTable("curriculum_nodes", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  parentId: integer("parent_id"),
  type: text("type").notNull().default("lesson"),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull().default(""),
  description: text("description").notNull().default(""),
  descriptionAr: text("description_ar").notNull().default(""),
  content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
  estimatedMinutes: integer("estimated_minutes").notNull().default(30),
  sortOrder: integer("sort_order").notNull().default(0),
  status: text("status").notNull().default("draft"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const enrollments = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  courseId: integer("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  teacherId: integer("teacher_id").references(() => users.id),
  status: text("status").notNull().default("active"),
  progress: integer("progress").notNull().default(0),
  learningGoal: text("learning_goal").notNull().default(""),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
}, (table) => ({
  studentCourseUnique: uniqueIndex("enrollments_student_course_unique").on(table.studentId, table.courseId),
}));

export const classSessions = pgTable("class_sessions", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  studentId: integer("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  teacherId: integer("teacher_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull().default(""),
  scheduledAt: timestamp("scheduled_at").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(45),
  meetingUrl: text("meeting_url"),
  status: text("status").notNull().default("scheduled"),
  attendance: text("attendance").notNull().default("pending"),
  teacherNotes: text("teacher_notes").notNull().default(""),
  homework: text("homework").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  studentId: integer("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  teacherId: integer("teacher_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  instructions: text("instructions").notNull().default(""),
  type: text("type").notNull().default("practice"),
  dueAt: timestamp("due_at"),
  status: text("status").notNull().default("assigned"),
  score: integer("score"),
  feedback: text("feedback").notNull().default(""),
  submissionUrl: text("submission_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  type: text("type").notNull().default("info"),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: varchar("phone", { length: 32 }),
  courseInterest: text("course_interest").notNull(),
  message: text("message"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  language: text("language").notNull().default("en"),
  coverImage: text("cover_image"),
  slug: text("slug").notNull(),
  metaDescription: text("meta_description"),
  status: text("status").notNull().default("published"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  slugUnique: uniqueIndex("posts_slug_unique").on(table.slug),
}));

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorId: integer("actor_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull().default(""),
  details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true, passwordHash: true, emailVerified: true, lastLoginAt: true, createdAt: true, updatedAt: true,
}).extend({
  email: z.string().email(),
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  role: z.enum(["student", "teacher", "parent"]).default("student"),
});

export const registerSchema = insertUserSchema.extend({
  password: z.string().min(10, "Password must be at least 10 characters").max(128),
  confirmPassword: z.string().min(10).max(128),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
});

export const insertTeacherApplicationSchema = createInsertSchema(teacherApplications).omit({
  id: true, userId: true, status: true, adminNotes: true, reviewScore: true, isPublic: true,
  reviewedBy: true, reviewedAt: true, submittedAt: true, updatedAt: true,
}).extend({
  country: z.string().trim().min(2).max(120),
  headline: z.string().trim().min(8).max(160),
  bio: z.string().trim().min(80).max(2000),
  yearsExperience: z.coerce.number().int().min(0).max(70),
  languages: z.array(z.string().min(1)).min(1),
  specializations: z.array(z.string().min(1)).min(1),
  ageGroups: z.array(z.string().min(1)).min(1),
  education: z.string().trim().min(2).max(1000),
  ijazat: z.string().trim().max(1000).default(""),
  documentUrls: z.array(z.string().url()).default([]),
  introductionUrl: z.string().url().nullable().optional(),
  availability: z.record(z.string(), z.array(z.string())).default({}),
});

export const insertCourseSchema = createInsertSchema(courses).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCurriculumNodeSchema = createInsertSchema(curriculumNodes).omit({ id: true, createdAt: true, updatedAt: true });
export const insertClassSessionSchema = createInsertSchema(classSessions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAssignmentSchema = createInsertSchema(assignments).omit({ id: true, createdAt: true, updatedAt: true });
export const insertInquirySchema = createInsertSchema(inquiries)
  .omit({ id: true, status: true, createdAt: true })
  .extend({
    name: z.string().trim().min(2).max(120),
    email: z.string().email(),
    phone: z.string().max(32).optional().or(z.literal("")),
    courseInterest: z.string().trim().min(1).max(160),
    message: z.string().max(2000).optional().or(z.literal("")),
  });
export const insertPostSchema = createInsertSchema(posts).omit({ id: true, createdAt: true, updatedAt: true });

export type User = typeof users.$inferSelect;
export type PublicUser = Omit<User, "passwordHash">;
export type RegisterInput = z.infer<typeof registerSchema>;
export type TeacherApplication = typeof teacherApplications.$inferSelect;
export type InsertTeacherApplication = z.infer<typeof insertTeacherApplicationSchema>;
export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type CurriculumNode = typeof curriculumNodes.$inferSelect;
export type InsertCurriculumNode = z.infer<typeof insertCurriculumNodeSchema>;
export type Enrollment = typeof enrollments.$inferSelect;
export type ClassSession = typeof classSessions.$inferSelect;
export type InsertClassSession = z.infer<typeof insertClassSessionSchema>;
export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type Notification = typeof notifications.$inferSelect;
export type Inquiry = typeof inquiries.$inferSelect;
export type InsertInquiry = z.infer<typeof insertInquirySchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
