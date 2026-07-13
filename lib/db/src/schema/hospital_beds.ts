import { pgTable, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { hospitalProfilesTable } from "./hospital_profiles";

export const wardTypeEnum = pgEnum("ward_type", [
  "general",
  "icu",
  "emergency",
  "maternity",
  "pediatric",
  "surgical",
]);

export const hospitalBedsTable = pgTable("hospital_beds", {
  id: serial("id").primaryKey(),
  hospitalId: integer("hospital_id").notNull().references(() => hospitalProfilesTable.id),
  wardType: wardTypeEnum("ward_type").notNull(),
  total: integer("total").notNull().default(0),
  available: integer("available").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type HospitalBed = typeof hospitalBedsTable.$inferSelect;
export type InsertHospitalBed = typeof hospitalBedsTable.$inferInsert;
