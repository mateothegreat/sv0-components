// Central client-side media upload helper for images and videos.
// Uploads through `/admin/api/uploads` -> Go REST `/uploads` -> Vercel Blob.

export type UploadFolder = "recipes" | "ingredients" | "steps" | "courses" | "lessons" | "posts" | "media";
export type MediaKind = "image" | "video" | "media";

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB

export const ALLOWED_IMAGE_TYPES: ReadonlySet<string> = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

export const ALLOWED_VIDEO_TYPES: ReadonlySet<string> = new Set(["video/mp4", "video/webm", "video/quicktime", "video/ogg"]);

const IMAGE_EXTENSIONS: ReadonlySet<string> = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const VIDEO_EXTENSIONS: ReadonlySet<string> = new Set([".mp4", ".m4v", ".webm", ".mov", ".ogv", ".ogg"]);

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";
export const VIDEO_ACCEPT = "video/mp4,video/webm,video/quicktime,video/ogg,.mp4,.m4v,.webm,.mov,.ogv";
export const MEDIA_ACCEPT = `${IMAGE_ACCEPT},${VIDEO_ACCEPT}`;

export interface UploadedMedia {
  url: string;
  pathname: string;
  contentType: string;
  kind: "image" | "video";
  size: number;
}

const extensionOf = (name: string): string => {
  const clean = name.trim().toLowerCase();
  const dot = clean.lastIndexOf(".");
  return dot >= 0 ? clean.slice(dot) : "";
};

export const detectMediaKind = (file: Pick<File, "type" | "name">): "image" | "video" | null => {
  const mime = file.type?.trim().toLowerCase() ?? "";
  if (mime) {
    if (ALLOWED_IMAGE_TYPES.has(mime)) return "image";
    if (ALLOWED_VIDEO_TYPES.has(mime)) return "video";
    return null;
  }
  const ext = extensionOf(file.name);
  if (IMAGE_EXTENSIONS.has(ext)) return "image";
  if (VIDEO_EXTENSIONS.has(ext)) return "video";
  return null;
};

export const validateMediaFile = (file: Pick<File, "name" | "size" | "type">, allowedKind: MediaKind = "media"): { ok: true; kind: "image" | "video" } | { ok: false; message: string } => {
  if (!file || file.size <= 0) {
    return {
      ok: false,
      message: allowedKind === "video" ? "Choose a video file to upload." : allowedKind === "image" ? "Choose an image file to upload." : "Choose an image or video file to upload."
    };
  }

  const detected = detectMediaKind(file);
  if (!detected) {
    if (allowedKind === "image") {
      return { ok: false, message: "Unsupported image format. Use JPEG, PNG, WebP, GIF, or AVIF." };
    }
    if (allowedKind === "video") {
      return { ok: false, message: "Unsupported video format. Use MP4, WebM, MOV, or OGG." };
    }
    return { ok: false, message: "Unsupported file format. Use an image (JPEG, PNG, WebP, GIF, AVIF) or video (MP4, WebM, MOV, OGG)." };
  }

  if (allowedKind !== "media" && detected !== allowedKind) {
    return {
      ok: false,
      message: allowedKind === "image" ? "Choose an image file (JPEG, PNG, WebP, GIF, or AVIF)." : "Choose a video file (MP4, WebM, MOV, or OGG)."
    };
  }

  if (detected === "image" && file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return { ok: false, message: "That image is too large. Choose one under 10 MB." };
  }
  if (detected === "video" && file.size > MAX_VIDEO_UPLOAD_BYTES) {
    return { ok: false, message: "That video is too large. Choose one under 100 MB." };
  }

  return { ok: true, kind: detected };
};

export const uploadMediaFile = async (
  file: File,
  options: {
    folder: UploadFolder;
    kind?: MediaKind;
    fetchFn?: typeof globalThis.fetch;
  }
): Promise<UploadedMedia> => {
  const allowedKind = options.kind ?? "media";
  const validation = validateMediaFile(file, allowedKind);
  if (!validation.ok) {
    throw new Error(validation.message);
  }

  const formData = new FormData();
  formData.append("file", file, file.name);
  formData.append("folder", options.folder);

  const fetcher = options.fetchFn ?? fetch;
  let response: Response;
  try {
    response = await fetcher("/admin/api/uploads", {
      method: "POST",
      body: formData
    });
  } catch {
    throw new Error(validation.kind === "video" ? "We couldn't reach the kitchen server to upload that video." : "We couldn't reach the kitchen server to upload that image.");
  }

  let payload: { url?: string; pathname?: string; contentType?: string; type?: string; size?: number; message?: string } = {};
  try {
    payload = (await response.json()) as typeof payload;
  } catch {
    payload = {};
  }

  if (!response.ok || !payload.url) {
    throw new Error(payload.message || (validation.kind === "video" ? "We couldn't upload that video. Try again." : "We couldn't upload that image. Try again."));
  }

  return {
    url: payload.url,
    pathname: payload.pathname ?? "",
    contentType: payload.contentType ?? file.type,
    kind: payload.type === "video" ? "video" : validation.kind,
    size: typeof payload.size === "number" ? payload.size : file.size
  };
};
