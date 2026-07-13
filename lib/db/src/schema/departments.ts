import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { hospitalProfilesTable } from "./hospital_profiles";
import { usersTable } from "./users";

export const departmentsTable = pgTable("departments", {
  id: serial("id").primaryKey(),
  hospitalId: integer("hospital_id").notNull().references(() => hospitalProfilesTable.id),
  name: text("name").notNull(),
  description: text("description"),
  headDoctorId: integer("head_doctor_id").references(() => usersTable.id),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type Department = typeof departmentsTable.$inferSelect;
export type InsertDepartment = typeof departmentsTable.$inferInsert;
