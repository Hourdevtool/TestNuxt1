import { mysqlTable, int, varchar, decimal } from "drizzle-orm/mysql-core";
import { tb_users } from "./users";

export const tb_fiscal_years = mysqlTable("tb_fiscal_years", {
  fiscal_id: int("fiscal_id").primaryKey().autoincrement(),
  years: varchar("years", { length: 4 }),
});

export const tb_budgets = mysqlTable("tb_budgets", {
  budget_id: int("budget_id").primaryKey().autoincrement(),
  fiscal_id: int("fiscal_id")
    .notNull()
    .references(() => tb_fiscal_years.fiscal_id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
  allocated_amount: decimal("allocated_amount", { precision: 12, scale: 2, mode: "number" })
    .default(0)
    .notNull(),
  remaining_amout: decimal("remaining_amout", { precision: 12, scale: 2, mode: "number" })
    .default(0)
    .notNull(),
});

export const tb_budgets_detail = mysqlTable("tb_budgets_detail", {
  detail_id: int("detail_id").primaryKey().autoincrement(),
  budget_id: int("budget_id")
    .notNull()
    .references(() => tb_budgets.budget_id, {
      onDelete: "cascade",
    }),
  create_by: varchar("create_by", { length: 36 })
    .notNull()
    .references(() => tb_users.user_id, { onDelete: "restrict" }),
  Amount: decimal("Amount", { precision: 12, scale: 2, mode: "number" })
    .default(0)
    .notNull(),
  Source: varchar("Source", { length: 255 }),
});
