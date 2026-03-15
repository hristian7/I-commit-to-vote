import { pgTable, uuid, varchar, text, timestamp, integer, jsonb } from 'drizzle-orm/pg-core';

export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerToken: uuid('owner_token').defaultRandom().notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  status: varchar('status', { length: 20 }).notNull().default('gathering'),
  prdContent: text('prd_content'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const stakeholders = pgTable('stakeholders', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  token: uuid('token').defaultRandom().notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  role: varchar('role', { length: 100 }).notNull(),
  context: text('context'),
  status: varchar('status', { length: 20 }).notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const interviewMessages = pgTable('interview_messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  stakeholderId: uuid('stakeholder_id')
    .notNull()
    .references(() => stakeholders.id, { onDelete: 'cascade' }),
  sender: varchar('sender', { length: 20 }).notNull(),
  content: text('content').notNull(),
  options: jsonb('options'),
  questionNumber: integer('question_number').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type Stakeholder = typeof stakeholders.$inferSelect;
export type InterviewMessage = typeof interviewMessages.$inferSelect;
