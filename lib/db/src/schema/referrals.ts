import { pgTable, text, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const referralStatusEnum = pgEnum("referral_status", [
  "pending",
  "accepted",
  "completed",
  "cancelled",
]);

export const referralTypeEnum = pgEnum("referral_type", [
  "doctor",
  "hospital",
]);

export const referralsTable = pgTable("referrals", {
  id: serial("id").primaryKey(),
  doctorId: integer("doctor_id").notNull().references(() => usersTable.id),
  patientId: integer("patient_id").notNull().references(() => usersTable.id),
  referredToName: text("referred_to_name").notNull(),
  referralType: referralTypeEnum("referral_type").notNull().default("doctor"),
  reason: text("reason").notNull(),
  notes: text("notes"),
  status: referralStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Referral = typeof referralsTable.$inferSelect;
export type InsertReferral = typeof referralsTable.$inferInsert;
