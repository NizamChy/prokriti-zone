import "server-only";
import { serviceClient } from "./supabase/service";

// Photo uploads from /admin go to the public "products" bucket, in a folder per kind.
// Not a "use server" file on purpose: nothing here may be callable from the browser.

const BUCKET = "products";
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MARKER = `/storage/v1/object/public/${BUCKET}/`;

/** Uploads one photo and returns its public URL, or an error message in Bangla. */
export async function uploadImage(name: string, file: File, folder = ""): Promise<string | { error: string }> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return { error: "ছবি JPG, PNG বা WEBP হতে হবে।" };
  if (file.size > 5 * 1024 * 1024) return { error: "ছবি ৫ MB এর কম হতে হবে।" };
  const rand = Math.random().toString(36).slice(2, 6);
  const path = `${folder ? `${folder}/` : ""}${name}-${Date.now()}${rand}.${ext}`;
  const storage = serviceClient().storage.from(BUCKET);
  const { error } = await storage.upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) {
    console.error("[admin] image upload failed", error);
    return { error: "ছবি আপলোড করা যায়নি।" };
  }
  return storage.getPublicUrl(path).data.publicUrl;
}

/** Deletes uploaded photos. URLs outside our bucket (the bundled /images ones) are ignored. */
export async function removeStoredImages(urls: (string | null | undefined)[]) {
  const paths = urls.flatMap((u) => (u?.includes(MARKER) ? [u.split(MARKER)[1]] : []));
  if (!paths.length) return;
  const { error } = await serviceClient().storage.from(BUCKET).remove(paths);
  if (error) console.error("[admin] image delete failed", error);
}

/** The photo files sent under one form field (empty entries skipped). */
export const formFiles = (form: FormData, field: string) =>
  form.getAll(field).filter((f): f is File => f instanceof File && f.size > 0);
