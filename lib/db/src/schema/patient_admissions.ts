import { pgTable, text, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { hospitalProfilesTable } from "./hospital_profiles";
import { usersTable } from "./users";

export const admissionStatusEnum = pgEnum("admission_status", [
  "admitted",
  "discharged",
  "transferred",
]);

export const patientAdmissionsTable = pgTable("patient_admissions", {
  id: serial("id").primaryKey(),
  hospitalId: integer("hospital_id").notNull().references(() => hospitalProfilesTable.id),
  patientId: integer("patient_id").notNull().references(() => usersTable.id),
  doctorId: integer("doctor_id").references(() => usersTable.id),
  ward: text("ward").notNull().default("General"),
  bedNumber: text("bed_number"),
  admissionReason: text("admission_reason").notNull(),
  admissionDate: text("admission_date").notNull(),
  dischargeDate: text("discharge_date"),
  status: admissionStatusEnum("status").notNull().default("admitted"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type PatientAdmission = typeof patientAdmissionsTable.$inferSelect;
export type InsertPatientAdmission = typeof patientAdmissionsTable.$inferInsert;
