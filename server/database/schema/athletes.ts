import {
  mysqlTable,
  varchar,
  time,
  datetime,
  json,
  int,
  boolean,
  timestamp,
  longtext,
  decimal,
} from "drizzle-orm/mysql-core";
import { tb_users } from "./users";
import { tb_facilties } from "./facilities";
import type { RadarChartData } from "../../../app/types/athetes";

export const tb_athletes = mysqlTable("tb_athletes", {
  user_id: varchar("user_id", { length: 36 })
    .primaryKey()
    .notNull()
    .references(() => tb_users.user_id, { onDelete: "cascade" }),
  coach_id: varchar("coach_id", { length: 36 })
    .notNull()
    .references(() => tb_users.user_id, { onDelete: "cascade" }),
  primary_sport: varchar("primary_sport", { length: 50 }).notNull(),
  consent_status: boolean("consent_status").default(false).notNull(),
  radar_chart_data: json("radar_chart_data").$type<RadarChartData>(),
  selection_status: boolean("selection_status").default(false).notNull(),
  registered_date: timestamp("registered_date"),
});

export const tb_training_records = mysqlTable("tb_training_records", {
  record_id: int("record_id").primaryKey().autoincrement(),
  athlete: varchar("athlete", { length: 36 })
    .notNull()
    .references(() => tb_athletes.user_id, { onDelete: "cascade" }),
  coach_id: varchar("coach_id", { length: 36 })
    .notNull()
    .references(() => tb_users.user_id, { onDelete: "cascade" }),
  faci_id: int("faci_id")
    .notNull()
    .references(() => tb_facilties.facility_id, { onDelete: "cascade" }),
  training_date: datetime("training_date", { mode: "string" }).notNull(),
  start_time: time("start_time"),
  end_time: time("end_time"),
  attendance_status: boolean("attendance_status").default(false).notNull(),
  fitness_score: decimal("fitness_score", { precision: 12, scale: 2, mode: "number" })
    .default(0)
    .notNull(),
  effort_score: decimal("effort_score", { precision: 12, scale: 2, mode: "number" })
    .default(0)
    .notNull(),
  coach_notes: longtext("coach_notes"),
});
