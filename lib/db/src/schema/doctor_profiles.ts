import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const doctorProfilesTable = pgTable("doctor_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id).unique(),
  specialization: text("specialization"),
  qualifications: text("qualifications"),
  licenseNumber: text("license_number"),
  hospitalName: text("hospital_name"),
  experienceYears: integer("experience_years"),
  phone: text("phone"),
  bio: text("bio"),
  consultationFee: text("consultation_fee"),
  available: boolean("available").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type DoctorProfile = typeof doctorProfilesTable.$inferSelect;
export type InsertDoctorProfile = typeof doctorProfilesTable.$inferInsert;
