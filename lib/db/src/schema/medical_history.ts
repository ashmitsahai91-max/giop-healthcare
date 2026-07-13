import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const medicalHistoryTable = pgTable("medical_history", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => usersTable.id),
  doctorId: integer("doctor_id").references(() => usersTable.id),
  condition: text("condition").notNull(),
  diagnosisDate: text("diagnosis_date").notNull(),
  treatment: text("treatment"),
  doctorName: text("doctor_name"),
  status: text("status").notNull().default("active"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type MedicalRecord = typeof medicalHistoryTable.$inferSelect;
export type InsertMedicalRecord = typeof medicalHistoryTable.$inferInsert;
