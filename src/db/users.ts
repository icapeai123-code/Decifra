import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { documents, users } from './schema.ts';
import type { SavedDocument, UserSettings } from '../types.ts';

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateUserSettingsSql(
  uid: string,
  settings: Pick<UserSettings, 'language'>
) {
  try {
    const result = await db
      .update(users)
      .set({
        language: settings.language,
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Database user settings update failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getDocumentsForFirebaseUid(uid: string): Promise<SavedDocument[]> {
  try {
    const rows = await db
      .select({
        externalId: documents.externalId,
        tipo: documents.tipo,
        remetente: documents.remetente,
        tituloCurto: documents.tituloCurto,
        resumo: documents.resumo,
        passos: documents.passos,
        prazoData: documents.prazoData,
        prazoDescricao: documents.prazoDescricao,
        valorMontante: documents.valorMontante,
        valorMoeda: documents.valorMoeda,
        urgenciaNivel: documents.urgenciaNivel,
        urgenciaRazao: documents.urgenciaRazao,
        respostaPronta: documents.respostaPronta,
        respostaEditada: documents.respostaEditada,
        perguntasAFazer: documents.perguntasAFazer,
        confianca: documents.confianca,
        categoria: documents.categoria,
        tratado: documents.tratado,
        idiomaAnalise: documents.idiomaAnalise,
        createdAtIso: documents.createdAtIso,
      })
      .from(documents)
      .innerJoin(users, eq(documents.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(documents.createdAtIso));

    return rows.map((r) => ({
      id: r.externalId,
      tipo: r.tipo as SavedDocument['tipo'],
      remetente: r.remetente,
      titulo_curto: r.tituloCurto,
      resumo: r.resumo,
      passos: r.passos,
      prazo: {
        data: r.prazoData,
        descricao: r.prazoDescricao,
      },
      valor: {
        montante: r.valorMontante,
        moeda: r.valorMoeda,
      },
      urgencia: {
        nivel: r.urgenciaNivel as SavedDocument['urgencia']['nivel'],
        razao: r.urgenciaRazao,
      },
      resposta_pronta: r.respostaPronta,
      respostaEditada: r.respostaEditada ?? undefined,
      perguntas_a_fazer: r.perguntasAFazer,
      confianca: r.confianca as SavedDocument['confianca'],
      categoria: r.categoria as SavedDocument['categoria'],
      tratado: r.tratado,
      idiomaAnalise: r.idiomaAnalise as SavedDocument['idiomaAnalise'],
      createdAt: r.createdAtIso,
    }));
  } catch (error) {
    console.error('Database documents query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function upsertDocumentForUser(
  userId: number,
  doc: SavedDocument
) {
  try {
    const result = await db
      .insert(documents)
      .values({
        externalId: doc.id,
        userId,
        tipo: doc.tipo,
        remetente: doc.remetente,
        tituloCurto: doc.titulo_curto,
        resumo: doc.resumo,
        passos: doc.passos,
        prazoData: doc.prazo.data,
        prazoDescricao: doc.prazo.descricao,
        valorMontante: doc.valor.montante,
        valorMoeda: doc.valor.moeda,
        urgenciaNivel: doc.urgencia.nivel,
        urgenciaRazao: doc.urgencia.razao,
        respostaPronta: doc.resposta_pronta,
        respostaEditada: doc.respostaEditada ?? null,
        perguntasAFazer: doc.perguntas_a_fazer,
        confianca: doc.confianca,
        categoria: doc.categoria,
        tratado: doc.tratado,
        idiomaAnalise: doc.idiomaAnalise,
        createdAtIso: doc.createdAt,
      })
      .onConflictDoUpdate({
        target: documents.externalId,
        set: {
          categoria: doc.categoria,
          tratado: doc.tratado,
          respostaEditada: doc.respostaEditada ?? null,
        },
        where: eq(documents.userId, userId),
      })
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Database document upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function deleteDocumentForUser(userId: number, externalId: string) {
  try {
    await db
      .delete(documents)
      .where(and(eq(documents.userId, userId), eq(documents.externalId, externalId)));
  } catch (error) {
    console.error('Database document delete failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function deleteAllDocumentsForUser(userId: number) {
  try {
    await db.delete(documents).where(eq(documents.userId, userId));
  } catch (error) {
    console.error('Database clear documents failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
