import { pgTable, text, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const sosStatusEnum = pgEnum("sos_status", [
  "active",
  "acknowledged",
  "resolved",
]);

export const sosEventsTable = pgTable("sos_events", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull().references(() => usersTable.id),
  latitude: text("latitude"),
  longitude: text("longitude"),
  message: text("message"),
  status: sosStatusEnum("sos_status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SOSEvent = typeof sosEventsTable.$inferSelect;
export type InsertSOSEvent = typeof sosEventsTable.$inferInsert;
