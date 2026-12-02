import { mysqlTable, int, varchar, timestamp } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  userId: int("userId").autoincrement().primaryKey(),
  userName: varchar("userName", { length: 255 }).notNull().unique(),
  userEmail: varchar("userEmail", { length: 255 }).notNull(),
  userPassword: varchar("userPassword", { length: 255 }).notNull(),
  userFullName: varchar("userFullName", { length: 255 }).notNull(),
  createAt: timestamp("created_at").defaultNow(),
});

export * from "./schema/users";
export * from "./schema/facilities";
export * from "./schema/athletes";
export * from "./schema/budgets";
export * from "./schema/report";
