import {
  mysqlTable,
  varchar,
  mysqlEnum,
  boolean,
  timestamp,
} from "drizzle-orm/mysql-core";

export const tb_users = mysqlTable("tb_users", {
  user_id: varchar("user_id", { length: 36 })
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  username: varchar("username", { length: 50 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  full_name: varchar("full_name", { length: 150 }).notNull(),
  phone_number: varchar("phone_number", { length: 20 }).notNull().unique(),
  status: boolean("status").default(true).notNull(),
  role: mysqlEnum("role", ["staff", "coach", "user", "admin"])
    .default("user")
    .notNull(),
  created_at: timestamp("created_at"),
});
