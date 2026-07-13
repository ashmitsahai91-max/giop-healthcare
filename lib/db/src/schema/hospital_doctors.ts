import { pgTable, serial, integer, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { hospitalProfilesTable } from "./hospital_profiles";
import { usersTable } from "./users";

export const hospitalDoctorsTable = pgTable("hospital_doctors", {
  id: serial("id").primaryKey(),
  hospitalId: integer("hospital_id").notNull().references(() => hospitalProfilesTable.id),
  doctorId: integer("doctor_id").notNull().references(() => usersTable.id),
  department: text("department"),
  designation: text("designation"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type HospitalDoctor = typeof hospitalDoctorsTable.$inferSelect;
export type InsertHospitalDoctor = typeof hospitalDoctorsTable.$inferInsert;
