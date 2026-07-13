import { pgTable, text, serial, integer, timestamp, boolean, pgEnum } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const hospitalTypeEnum = pgEnum("hospital_type", [
  "general",
  "specialty",
  "clinic",
  "teaching",
  "community",
]);

export const hospitalProfilesTable = pgTable("hospital_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id).unique(),
  name: text("name").notNull().default(""),
  type: hospitalTypeEnum("type").notNull().default("general"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  pincode: text("pincode"),
  phone: text("phone"),
  emergencyContact: text("emergency_contact"),
  website: text("website"),
  description: text("description"),
  totalBeds: integer("total_beds").notNull().default(0),
  icuBeds: integer("icu_beds").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type HospitalProfile = typeof hospitalProfilesTable.$inferSelect;
export type InsertHospitalProfile = typeof hospitalProfilesTable.$inferInsert;
