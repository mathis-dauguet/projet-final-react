import type { Media, MediaType } from "@/models/media";

const API_URL = "https://images-api.nasa.gov";
const MAX_RESULTS = 10000;

export const PAGE_SIZE = 24;

interface NasaItemData {
  nasa_id: string;
  title: string;
  media_type: MediaType;
  date_created: string;
  description?: string;
  center?: string;
  photographer?: string;
  secondary_creator?: string;
}

interface NasaItemLink {
  href: string;
  rel: string;
  size?: number;
}

interface NasaItem {
  href: string;
  data: NasaItemData[];
  links?: NasaItemLink[];
}

interface NasaSearchResponse {
  collection: {
    items: NasaItem[];
    metadata: { total_hits: number };
  };
}

export interface SearchParams {
  q: string;
  media_type?: MediaType;
  page?: number;
  page_size?: number;
}

export interface SearchResult {
  medias: Media[];
  total_pages: number;
  total_hits: number;
}

function toMedia(item: NasaItem): Media {
  const data = item.data[0];
  const preview = item.links?.find((link) => link.rel === "preview");
  const canonical = item.links?.find((link) => link.rel === "canonical");
  const createdAt = new Date(data.date_created);

  return {
    id: data.nasa_id,
    source: "nasa",
    name: data.title,
    type: data.media_type,
    size: canonical?.size ?? null,
    path: encodeURI(canonical?.href ?? item.href),
    thumbnail: preview ? encodeURI(preview.href) : null,
    author_id: null,
    credit: data.photographer ?? data.secondary_creator ?? data.center ?? "NASA",
    created_at: createdAt,
    updated_at: createdAt,
    deleted_at: null,
  };
}

export async function searchMedias(
  { q, media_type, page = 1, page_size = PAGE_SIZE }: SearchParams,
  signal?: AbortSignal,
): Promise<SearchResult> {
  const params = new URLSearchParams({ q, page: String(page), page_size: String(page_size) });
  if (media_type) {
    params.set("media_type", media_type);
  }

  const response = await fetch(`${API_URL}/search?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`NASA API error: ${response.status}`);
  }

  const json: NasaSearchResponse = await response.json();
  const totalHits = json.collection.metadata.total_hits;

  return {
    medias: json.collection.items.map(toMedia),
    total_hits: totalHits,
    total_pages: Math.min(Math.ceil(totalHits / page_size), Math.floor(MAX_RESULTS / page_size)),
  };
}

// Fichiers proposés par l'API /asset, du plus adapté à l'affichage au moins adapté
// (le fichier original peut être un .tif illisible ou une vidéo très lourde)
const PLAYABLE_SUFFIXES: Record<MediaType, string[]> = {
  image: ["~large.jpg", "~medium.jpg", "~orig.jpg", "~orig.png", "~small.jpg"],
  video: ["~mobile.mp4", "~medium.mp4", "~large.mp4", "~orig.mp4", "~small.mp4"],
  audio: ["~128k.mp3", "~orig.mp3", "~128k.m4a", "~64k.m4a"],
};

interface NasaAssetResponse {
  collection: { items: { href: string }[] };
}

// URL d'un fichier que le navigateur ou le téléphone sait afficher ou lire, pour la visionneuse
export async function getPlayableUrl(nasaId: string, type: MediaType, signal?: AbortSignal): Promise<string> {
  const response = await fetch(`${API_URL}/asset/${encodeURIComponent(nasaId)}`, { signal });
  if (!response.ok) {
    throw new Error(`NASA API error: ${response.status}`);
  }

  const json: NasaAssetResponse = await response.json();
  const hrefs = json.collection.items.map((item) => item.href);
  const href = PLAYABLE_SUFFIXES[type]
    .map((suffix) => hrefs.find((candidate) => candidate.toLowerCase().endsWith(suffix)))
    .find(Boolean);
  if (!href) {
    throw new Error("Aucun fichier lisible pour ce média.");
  }
  return encodeURI(href.replace(/^http:/, "https:"));
}
