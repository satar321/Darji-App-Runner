import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const mechanicsTable = pgTable("mechanics", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 40 }).notNull(),
  whatsapp: varchar("whatsapp", { length: 40 }),
  addressText: text("address_text").notNull(),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  vehicleTypes: text("vehicle_types").array().notNull().default([]),
  specialties: text("specialties").array().notNull().default([]),
  workingHours: varchar("working_hours", { length: 200 }),
  rating: doublePrecision("rating"),
  notes: text("notes"),
  photoUrl: text("photo_url"),
  isOnline: boolean("is_online").notNull().default(false),
  lastSeen: timestamp("last_seen", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Mechanic = typeof mechanicsTable.$inferSelect;
export type InsertMechanic = typeof mechanicsTable.$inferInsert;

export const reportsTable = pgTable("reports", {
  id: serial("id").primaryKey(),
  reporterName: varchar("reporter_name", { length: 200 }).notNull(),
  reporterPhone: varchar("reporter_phone", { length: 40 }).notNull(),
  vehicleType: varchar("vehicle_type", { length: 80 }).notNull(),
  description: text("description").notNull(),
  photoUrl: text("photo_url"),
  addressText: text("address_text"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  mechanicId: integer("mechanic_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Report = typeof reportsTable.$inferSelect;
export type InsertReport = typeof reportsTable.$inferInsert;
