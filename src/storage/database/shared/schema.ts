import { pgTable, serial, varchar, text, timestamp, integer, boolean, jsonb, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

// 系统健康检查表（由 Supabase 管理，禁止删除或修改）
export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 项目信息表
export const projects = pgTable(
  "projects",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 255 }).notNull(),
    location: varchar("location", { length: 255 }),
    startDate: varchar("start_date", { length: 20 }),
    endDate: varchar("end_date", { length: 20 }),
    manager: varchar("manager", { length: 100 }),
    workers: integer("workers").default(0),
    status: varchar("status", { length: 20 }).default('在建'),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("projects_status_idx").on(table.status),
  ]
);

// 安全隐患表
export const safetyHazards = pgTable(
  "safety_hazards",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    projectId: varchar("project_id", { length: 36 }),
    projectName: varchar("project_name", { length: 255 }).notNull(),
    category: varchar("category", { length: 50 }).notNull(),
    level: varchar("level", { length: 20 }).notNull(),
    description: text("description").notNull(),
    location: varchar("location", { length: 255 }),
    discoverDate: varchar("discover_date", { length: 20 }),
    discoverer: varchar("discoverer", { length: 100 }),
    status: varchar("status", { length: 20 }).default('待整改'),
    rectificationMeasure: text("rectification_measure"),
    rectificationDeadline: varchar("rectification_deadline", { length: 20 }),
    rectificationPerson: varchar("rectification_person", { length: 100 }),
    rectificationUnit: varchar("rectification_unit", { length: 255 }),
    completeDate: varchar("complete_date", { length: 20 }),
    images: jsonb("images"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("hazards_status_idx").on(table.status),
    index("hazards_level_idx").on(table.level),
    index("hazards_project_idx").on(table.projectId),
  ]
);

// 安全检查表
export const safetyChecks = pgTable(
  "safety_checks",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    projectId: varchar("project_id", { length: 36 }),
    projectName: varchar("project_name", { length: 255 }).notNull(),
    checkType: varchar("check_type", { length: 50 }).notNull(),
    checkDate: varchar("check_date", { length: 20 }),
    checker: varchar("checker", { length: 100 }),
    checkContent: text("check_content").notNull(),
    result: varchar("result", { length: 20 }).default('合格'),
    issues: jsonb("issues"),
    rectificationRequire: text("rectification_require"),
    checkedPerson: varchar("checked_person", { length: 100 }),
    checkedUnit: varchar("checked_unit", { length: 255 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("checks_result_idx").on(table.result),
    index("checks_type_idx").on(table.checkType),
    index("checks_project_idx").on(table.projectId),
  ]
);

// 安全培训表（以个人为单位）
export const safetyTrainings = pgTable(
  "safety_trainings",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 100 }).notNull(),
    gender: varchar("gender", { length: 10 }),
    unit: varchar("unit", { length: 255 }),
    position: varchar("position", { length: 100 }),
    phone: varchar("phone", { length: 20 }),
    trainingType: varchar("training_type", { length: 50 }).notNull(),
    trainingDate: varchar("training_date", { length: 20 }),
    trainingContent: text("training_content").notNull(),
    duration: integer("duration").default(0),
    trainer: varchar("trainer", { length: 100 }),
    location: varchar("location", { length: 255 }),
    remark: text("remark"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("trainings_type_idx").on(table.trainingType),
    index("trainings_name_idx").on(table.name),
  ]
);

// 特种作业人员表
export const specialWorkers = pgTable(
  "special_workers",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    projectId: varchar("project_id", { length: 36 }),
    projectName: varchar("project_name", { length: 255 }).notNull(),
    name: varchar("name", { length: 100 }).notNull(),
    gender: varchar("gender", { length: 10 }),
    idCard: varchar("id_card", { length: 20 }),
    phone: varchar("phone", { length: 20 }),
    workType: varchar("work_type", { length: 50 }).notNull(),
    certificateNo: varchar("certificate_no", { length: 100 }),
    certificateIssueDate: varchar("certificate_issue_date", { length: 20 }),
    certificateExpiryDate: varchar("certificate_expiry_date", { length: 20 }),
    certificateStatus: varchar("certificate_status", { length: 20 }).default('有效'),
    workUnit: varchar("work_unit", { length: 255 }),
    workYears: integer("work_years").default(0),
    photo: varchar("photo", { length: 500 }),
    certificateImage: varchar("certificate_image", { length: 500 }),
    remark: text("remark"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("workers_status_idx").on(table.certificateStatus),
    index("workers_type_idx").on(table.workType),
    index("workers_project_idx").on(table.projectId),
  ]
);

// 作业许可表
export const workPermits = pgTable(
  "work_permits",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    permitNo: varchar("permit_no", { length: 50 }).notNull(),
    permitType: varchar("permit_type", { length: 50 }).notNull(),
    workLocation: varchar("work_location", { length: 255 }),
    workContent: text("work_content").notNull(),
    workUnit: varchar("work_unit", { length: 255 }),
    workLeader: varchar("work_leader", { length: 100 }),
    workers: text("workers"),
    startDate: varchar("start_date", { length: 20 }),
    endDate: varchar("end_date", { length: 20 }),
    safetyMeasures: text("safety_measures"),
    hazards: text("hazards"),
    emergencyPlan: text("emergency_plan"),
    status: varchar("status", { length: 20 }).default('待审批'),
    applicant: varchar("applicant", { length: 100 }),
    applyDate: varchar("apply_date", { length: 20 }),
    approver: varchar("approver", { length: 100 }),
    approveDate: varchar("approve_date", { length: 20 }),
    remark: text("remark"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("permits_status_idx").on(table.status),
    index("permits_type_idx").on(table.permitType),
  ]
);

// HSE考核表
export const hseAssessments = pgTable(
  "hse_assessments",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    assessmentNo: varchar("assessment_no", { length: 50 }).notNull(),
    assessmentType: varchar("assessment_type", { length: 50 }).notNull(),
    targetType: varchar("target_type", { length: 50 }).notNull(),
    targetName: varchar("target_name", { length: 255 }).notNull(),
    assessmentReason: text("assessment_reason"),
    assessmentDate: varchar("assessment_date", { length: 20 }),
    assessmentContent: text("assessment_content").notNull(),
    score: integer("score").default(0),
    result: varchar("result", { length: 20 }).default('合格'),
    assessor: varchar("assessor", { length: 100 }),
    issues: text("issues"),
    rectificationRequire: text("rectification_require"),
    rectificationDeadline: varchar("rectification_deadline", { length: 20 }),
    rectificationStatus: varchar("rectification_status", { length: 20 }),
    assessmentFileKey: varchar("assessment_file_key", { length: 500 }),
    remark: text("remark"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("assessments_result_idx").on(table.result),
    index("assessments_type_idx").on(table.assessmentType),
    index("assessments_target_idx").on(table.targetType),
  ]
);
