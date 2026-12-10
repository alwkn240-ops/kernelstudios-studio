import { sqliteTable,text,integer } from "drizzle-orm/sqlite-core";
export const accounts=sqliteTable("accounts",{digest:text().primaryKey(),name:text().notNull(),role:text(),avatar:text(),title:text()});
export const orders=sqliteTable("orders",{id:text().primaryKey(),owner:text().notNull(),name:text().notNull(),service:text().notNull(),brief:text().notNull(),contactEmail:text(),deliveryIp:text(),status:text().notNull(),amount:integer(),link:text(),delivery:text(),revision:text(),created:integer().notNull()});
export const messages=sqliteTable("messages",{id:integer().primaryKey({autoIncrement:true}),orderId:text().notNull(),role:text().notNull(),body:text().notNull(),created:integer().notNull()});

export const credits=sqliteTable("credits",{id:text().primaryKey(),recipient:text().notNull(),actor:text().notNull(),amount:integer().notNull(),note:text().notNull(),created:integer().notNull()});
