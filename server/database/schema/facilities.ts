import {
  mysqlTable,
  int,
  varchar,
  timestamp,
  boolean,
  datetime,
} from "drizzle-orm/mysql-core";
import { tb_users } from "./users";

export const tb_facilties = mysqlTable("tb_facilties", {
  facility_id: int("facility_id").primaryKey().autoincrement(),
  sfaff_id: varchar("sfaff_id", { length: 36 })
    .notNull()
    .references(() => tb_users.user_id, { onDelete: "restrict" }),
  facility_name: varchar("facility_name", { length: 255 }).notNull(),
  sport_type: varchar("sport_type", { length: 150 }).notNull(),
  max_player: int("max_player").default(1),
  open_time: datetime("open_time").notNull(),
  close_time: datetime("close_time").notNull(),
  status: boolean("status").default(true).notNull(),
  update_at: timestamp("update_at"),
});

export const tb_bookings = mysqlTable("tb_bookings", {
  booking_id: int("booking_id").primaryKey().autoincrement(),
  user_id: varchar("user_id", { length: 36 })
    .notNull()
    .references(() => tb_users.user_id, { onDelete: "restrict" }),
  facility_id: int("facility_id")
    .notNull()
    .references(() => tb_facilties.facility_id, { onDelete: "restrict" }),
  booking_code: varchar("booking_code", { length: 20 }).notNull().unique(),
  booking_date: timestamp("booking_date"),
  booking_type: varchar("booking_type", { length: 50 }).notNull(),
  status: boolean("status").default(false).notNull(),
  checkin_time: datetime("checkin_time").notNull(),
});
