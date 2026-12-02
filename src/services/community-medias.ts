import {
  collection,
  doc,
  type DocumentData,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  type QueryConstraint,
  type QueryDocumentSnapshot,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import { MEDIA_NAME_MAX, MEDIA_NAME_MIN } from "@/constants/media-rules";
import type { Media, MediaType } from "@/models/media";
import { db } from "@/services/firebase";

// Médias publiés par les photographes (source "user"), stockés dans la collection "medias".
// Les fichiers sont sur le serveur : Firestore ne garde que leurs URLs (path, thumbnail).

const PAGE_SIZE = 24;
// Limite d'écritures d'un lot Firestore
const BATCH_SIZE = 500;

const mediasCollection = collection(db, "medias");

// Champs fournis à la création ; source, credit et les dates sont remplis ici
export type NewMedia = Pick<Media, "name" | "type" | "size" | "path" | "thumbnail" | "author_id">;

// Champs modifiables ; id, source, author_id et created_at ne le sont jamais
export type MediaChanges = Partial<Pick<Media, "name" | "type" | "size" | "path" | "thumbnail">>;

export interface MediaPage {
  medias: Media[];
  // À repasser à la fonction de liste pour obtenir la page suivante ; null s'il n'y en a plus
  cursor: QueryDocumentSnapshot | null;
}

export interface ListOptions {
  authorId?: string;
  type?: MediaType;
  includeDeleted?: boolean;
  cursor?: QueryDocumentSnapshot | null;
}

// Juste après un serverTimestamp(), la date peut encore être absente en local
function toDate(value: unknown): Date {
  return value instanceof Timestamp ? value.toDate() : new Date();
}

function toMedia(id: string, data: DocumentData): Media {
  return {
    id,
    source: "user",
    name: data.name,
    type: data.type,
    size: data.size ?? null,
    path: data.path,
    thumbnail: data.thumbnail ?? null,
    author_id: data.author_id,
    credit: null,
    created_at: toDate(data.created_at),
    updated_at: toDate(data.updated_at),
    deleted_at: data.deleted_at ? toDate(data.deleted_at) : null,
    deleted_reason: data.deleted_reason ?? null,
  };
}

// Titre nettoyé des espaces, entre 3 et 100 caractères
export function normalizeMediaName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length < MEDIA_NAME_MIN || trimmed.length > MEDIA_NAME_MAX) {
    throw new Error(`Le titre doit contenir entre ${MEDIA_NAME_MIN} et ${MEDIA_NAME_MAX} caractères.`);
  }
  return trimmed;
}

// L'id est réservé avant l'envoi du fichier : il sert au chemin uploads/medias/{author_id}/{id}/
export function newMediaId(): string {
  return doc(mediasCollection).id;
}

export async function createMedia(id: string, media: NewMedia): Promise<void> {
  await setDoc(doc(mediasCollection, id), {
    ...media,
    name: normalizeMediaName(media.name),
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
    deleted_at: null,
  });
}

// Renvoie aussi un média supprimé : c'est à l'écran de décider s'il l'affiche (admin) ou non
export async function getMedia(id: string): Promise<Media | null> {
  const snapshot = await getDoc(doc(mediasCollection, id));
  return snapshot.exists() ? toMedia(snapshot.id, snapshot.data()) : null;
}

// Du plus récent au plus ancien, par pages. Sans includeDeleted, les médias supprimés sont exclus.
export async function listMedias({ authorId, type, includeDeleted = false, cursor = null }: ListOptions = {}): Promise<MediaPage> {
  const constraints: QueryConstraint[] = [];
  if (authorId) constraints.push(where("author_id", "==", authorId));
  if (type) constraints.push(where("type", "==", type));
  if (!includeDeleted) constraints.push(where("deleted_at", "==", null));
  constraints.push(orderBy("created_at", "desc"));
  if (cursor) constraints.push(startAfter(cursor));
  constraints.push(limit(PAGE_SIZE));

  const snapshot = await getDocs(query(mediasCollection, ...constraints));
  const last = snapshot.docs[snapshot.docs.length - 1];

  return {
    medias: snapshot.docs.map((d) => toMedia(d.id, d.data())),
    cursor: snapshot.docs.length === PAGE_SIZE ? last : null,
  };
}

export async function updateMedia(id: string, changes: MediaChanges): Promise<void> {
  await updateDoc(doc(mediasCollection, id), {
    ...changes,
    ...(changes.name !== undefined && { name: normalizeMediaName(changes.name) }),
    updated_at: serverTimestamp(),
  });
}

// Suppression logique : le document et le fichier sont conservés
export async function deleteMedia(id: string): Promise<void> {
  await updateDoc(doc(mediasCollection, id), {
    deleted_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
}

// Réservé à l'admin (vérifié par l'écran et par les règles Firestore)
export async function restoreMedia(id: string): Promise<void> {
  await updateDoc(doc(mediasCollection, id), {
    deleted_at: null,
    deleted_reason: null,
    updated_at: serverTimestamp(),
  });
}

// ---------- Changement de rôle de l'auteur ----------

// Nombre de médias publiés (non supprimés) d'un auteur, pour prévenir avant de les masquer
export async function countPublishedMedias(authorId: string): Promise<number> {
  const snapshot = await getCountFromServer(
    query(mediasCollection, where("author_id", "==", authorId), where("deleted_at", "==", null)),
  );
  return snapshot.data().count;
}

async function updateAll(constraints: QueryConstraint[], changes: Record<string, unknown>): Promise<number> {
  const snapshot = await getDocs(query(mediasCollection, ...constraints));
  for (let i = 0; i < snapshot.docs.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    snapshot.docs.slice(i, i + BATCH_SIZE).forEach((d) => batch.update(d.ref, changes));
    await batch.commit();
  }
  return snapshot.docs.length;
}

// L'auteur passe Utilisateur : ses médias publiés sont masqués (suppression logique avec raison "role_change")
export function hideMediasOfAuthor(authorId: string): Promise<number> {
  return updateAll([where("author_id", "==", authorId), where("deleted_at", "==", null)], {
    deleted_at: serverTimestamp(),
    deleted_reason: "role_change",
    updated_at: serverTimestamp(),
  });
}

// L'auteur redevient Photographe : seuls les médias masqués par le changement de rôle réapparaissent,
// pas ceux qu'il ou un admin a supprimés
export function restoreMediasOfAuthor(authorId: string): Promise<number> {
  return updateAll([where("author_id", "==", authorId), where("deleted_reason", "==", "role_change")], {
    deleted_at: null,
    deleted_reason: null,
    updated_at: serverTimestamp(),
  });
}
