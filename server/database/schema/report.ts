import {
  mysqlTable,
  int,
  varchar,
  decimal,
  datetime,
  text,
  boolean,
} from "drizzle-orm/mysql-core";
import { tb_budgets } from "./budgets";
import { tb_users } from "./users";
import { tb_facilties } from "./facilities";

export const tb_budget_requests = mysqlTable("tb_budget_requests", {
  request_id: int("request_id").primaryKey().autoincrement(),
  budget_id: int("budget_id")
    .notNull()
    .references(() => tb_budgets.budget_id, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),
  requester_id: varchar("requester_id", { length: 36 })
    .notNull()
    .references(() => tb_users.user_id, { onDelete: "restrict" }),
  approved_by: varchar("approved_by", { length: 36 }).references(
    () => tb_users.user_id,
    { onDelete: "set null" }
  ),
  title: varchar("title", { length: 200 }).notNull(),
  total_estimated_amount: decimal("total_estimated_amount", {
    precision: 10,
    scale: 2,
    mode: "number",
  })
    .default(0)
    .notNull(),
  status: varchar("status", { length: 20 }).default("PENDING").notNull(),
  actual_paid_amount: decimal("actual_paid_amount", {
    precision: 10,
    scale: 2,
    mode: "number",
  }),
  approved_date: datetime("approved_date"),
  created_at: datetime("created_at").$defaultFn(() => new Date()),
  docs_url: varchar("docs_url", { length: 500 }),
});

export const tb_budget_request_items = mysqlTable("tb_budget_request_items", {
  item_id: int("item_id").primaryKey().autoincrement(),
  request_id: int("request_id")
    .notNull()
    .references(() => tb_budget_requests.request_id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
  item_name: varchar("item_name", { length: 200 }).notNull(),
  quantity: int("quantity").default(1).notNull(),
  unit_price: decimal("unit_price", { precision: 10, scale: 2, mode: "number" })
    .default(0)
    .notNull(),
  total_price: decimal("total_price", { precision: 10, scale: 2, mode: "number" })
    .default(0)
    .notNull(),
});

export const tb_repairs = mysqlTable("tb_repairs", {
  repair_id: int("repair_id").primaryKey().autoincrement(),
  reporter_id: varchar("reporter_id", { length: 36 })
    .notNull()
    .references(() => tb_users.user_id, { onDelete: "restrict" }),
  facility_id: int("facility_id")
    .notNull()
    .references(() => tb_facilties.facility_id, { onDelete: "restrict" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  severity_level: varchar("severity_level", { length: 20 })
    .default("MEDIUM")
    .notNull(),
  is_petty_cash: boolean("is_petty_cash").default(true).notNull(),
  budget_request_id: int("budget_request_id").references(
    () => tb_budget_requests.request_id,
    { onDelete: "set null" }
  ),
  actual_cost: decimal("actual_cost", { precision: 10, scale: 2, mode: "number" })
    .default(0)
    .notNull(),
  image_url: varchar("image_url", { length: 500 }),
  status: varchar("status", { length: 20 }).default("REPORTED").notNull(),
  created_at: datetime("created_at")
    .$defaultFn(() => new Date())
    .notNull(),
  completed_at: datetime("completed_at"),
});
