import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const enquiries = sqliteTable("enquiries", {
  reference: text("reference").primaryKey(),
  kind: text("kind").notNull(),
  state: text("state").notNull(),
  tonnes: integer("tonnes_kg").notNull(),
  created: integer("created").notNull(),
  revised: integer("revised").notNull(),
  stage: text("stage").notNull(),
  followup: text("followup").notNull(),
  notes: text("notes").notNull(),
  payload: text("payload").notNull(),
  signature: text("signature").notNull(),
  consent: text("consent_version").notNull(),
  workflow: text("workflow").notNull().default("{}"),
  receipt: text("receipt").notNull().default(""),
  replies: text("replies").notNull().default("[]"),
  notifications: text("notifications").notNull().default("{}"),
}, table => [
  index("enquiry_signature").on(table.signature, table.created),
  index("enquiry_created").on(table.created),
]);

export const intake = sqliteTable("intake", {
  principal: text("principal").primaryKey(),
  reset: integer("reset").notNull(),
  attempts: integer("attempts").notNull(),
});

export const operators = sqliteTable("operators", {
  role: text("role").primaryKey(),
  identity: text("identity").notNull(),
  created: integer("created").notNull(),
});

export const content = sqliteTable("content", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  category: text("category").notNull(),
  live: integer("live").notNull(),
  media: text("media").notNull().default("{}"),
  draft: text("draft").notNull().default(""),
  prior: text("prior").notNull().default(""),
  published: integer("published").notNull().default(0),
  version: integer("version").notNull().default(0),
  revised: integer("revised").notNull(),
});

export const audit = sqliteTable("audit", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  created: integer("created").notNull(),
  event: text("event").notNull(),
  subject: text("subject").notNull(),
  actor: text("actor").notNull(),
});
