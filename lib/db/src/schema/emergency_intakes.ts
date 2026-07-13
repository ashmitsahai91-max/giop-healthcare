import { pgTable, text, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { hospitalProfilesTable } from "./hospital_profiles";
import { usersTable } from "./users";
import { patientAdmissionsTable } from "./patient_admissions";

export const emergencySeverityEnum = pgEnum("emergency_severity", [
  "critical",
  "serious",
  "moderate",
  "stable",
]);

export const emergencyStatusEnum = pgEnum("emergency_status", [
  "waiting",
  "in_treatment",
  "admitted",
  "discharged",
]);

export const emergencyIntakesTable = pgTable("emergency_intakes", {
  id: serial("id").primaryKey(),
  hospitalId: integer("hospital_id").notNull().references(() => hospitalProfilesTable.id),
  patientId: integer("patient_id").references(() => usersTable.id),
  patientName: text("patient_name").notNull(),
  patientAge: integer("patient_age"),
  patientPhone: text("patient_phone"),
  emergencyType: text("emergency_type").notNull(),
  severity: emergencySeverityEnum("severity").notNull().default("moderate"),
  triageNotes: text("triage_notes"),
  status: emergencyStatusEnum("status").notNull().default("waiting"),
  admissionId: integer("admission_id").references(() => patientAdmissionsTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type EmergencyIntake = typeof emergencyIntakesTable.$inferSelect;
export type InsertEmergencyIntake = typeof emergencyIntakesTable.$inferInsert;
