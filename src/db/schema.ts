import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  language: text('language').notNull().default('pt-PT'),
  plan: text('plan').notNull().default('free'),
  freeAnalysesUsed: integer('free_analyses_used').notNull().default(0),
  docCredits: integer('doc_credits').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  tipo: text('tipo').notNull(),
  remetente: text('remetente'),
  tituloCurto: text('titulo_curto').notNull(),
  resumo: jsonb('resumo').$type<string[]>().notNull(),
  passos: jsonb('passos').$type<Array<{ ordem: number; acao: string }>>().notNull(),
  prazoData: text('prazo_data'),
  prazoDescricao: text('prazo_descricao'),
  valorMontante: doublePrecision('valor_montante'),
  valorMoeda: text('valor_moeda').notNull().default('EUR'),
  urgenciaNivel: text('urgencia_nivel').notNull(),
  urgenciaRazao: text('urgencia_razao').notNull(),
  respostaPronta: text('resposta_pronta'),
  respostaEditada: text('resposta_editada'),
  perguntasAFazer: jsonb('perguntas_a_fazer').$type<string[]>().notNull(),
  confianca: text('confianca').notNull(),
  categoria: text('categoria').notNull(),
  tratado: boolean('tratado').notNull().default(false),
  idiomaAnalise: text('idioma_analise').notNull().default('pt-PT'),
  createdAtIso: text('created_at_iso').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  documents: many(documents),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  owner: one(users, {
    fields: [documents.userId],
    references: [users.id],
  }),
}));
