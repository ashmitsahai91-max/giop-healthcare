import { pgTable, text, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const labReportStatusEnum = pgEnum("lab_report_status", [
  "pending",
  "completed",
  "cancelled",
]);

export const labReportsTable = pgTable("lab_reports", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => usersTable.id),
  doctorId: integer("doctor_id").references(() => usersTable.id),
  testName: text("test_name").notNull(),
  orderedBy: text("ordered_by").notNull(),
  reportDate: text("report_date").notNull(),
  status: labReportStatusEnum("status").notNull().default("pending"),
  result: text("result"),
  referenceRange: text("reference_range"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type LabReport = typeof labReportsTable.$inferSelect;
export type InsertLabReport = typeof labReportsTable.$inferInsert;
