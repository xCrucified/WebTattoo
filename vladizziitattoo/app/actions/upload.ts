"use server";

import { revalidatePath } from "next/cache";
import { put, del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

// The gallery that the site shows and the admin panel uploads into.
const GALLERY_ID = 7;
// Matches experimental.serverActions.bodySizeLimit in next.config.ts.
const MAX_FILE_BYTES = 10 * 1024 * 1024;

// Actions return a result instead of throwing: in production Next.js hides
// thrown error messages, and the admin panel needs to show the reason.
export type ActionResult = { ok: true } | { ok: false; error: string };

function fail(error: string): ActionResult {
  return { ok: false, error };
}

function checkImageFile(formData: FormData): File | string {
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return "No file selected.";
  if (!file.type.startsWith("image/")) return `"${file.name}" is not an image.`;
  if (file.size > MAX_FILE_BYTES) return `"${file.name}" is larger than 10 MB.`;
  return file;
}

function revalidateGallery() {
  // The home page in every language.
  revalidatePath("/[lang]", "page");
  revalidatePath("/admin");
}

// Removing old blobs is cleanup: if it fails, the DB is already correct,
// so log it instead of reporting the whole action as failed.
async function deleteBlobsQuietly(urls: string | string[]) {
  try {
    await del(urls);
  } catch (error) {
    console.error("Could not delete blob(s)", urls, error);
  }
}

export async function uploadGalleryImage(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const file = checkImageFile(formData);
  if (typeof file === "string") return fail(file);

  try {
    const blob = await put(file.name, file, { access: "public", addRandomSuffix: true });
    await prisma.galleryImage.create({ data: { imageUrl: blob.url, galleryId: GALLERY_ID } });
  } catch (error) {
    console.error("Upload failed", error);
    return fail(`Couldn't upload "${file.name}". Please try again.`);
  }

  revalidateGallery();
  return { ok: true };
}

export async function updateGalleryImage(id: number, formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  const file = checkImageFile(formData);
  if (typeof file === "string") return fail(file);

  const existing = await prisma.galleryImage.findUnique({ where: { id } });
  if (!existing) return fail("This photo no longer exists. Reload the page.");

  try {
    const blob = await put(file.name, file, { access: "public", addRandomSuffix: true });
    await prisma.galleryImage.update({ where: { id }, data: { imageUrl: blob.url } });
  } catch (error) {
    console.error("Replace failed", error);
    return fail("Couldn't replace the photo. Please try again.");
  }
  await deleteBlobsQuietly(existing.imageUrl);

  revalidateGallery();
  return { ok: true };
}

/** Deletes one or more photos (database rows and their files). */
export async function deleteGalleryImages(ids: number[]): Promise<ActionResult> {
  await requireAdmin();
  const unique = [...new Set(ids)].filter(Number.isInteger);
  if (unique.length === 0) return fail("No photos selected.");

  const images = await prisma.galleryImage.findMany({ where: { id: { in: unique } } });
  if (images.length === 0) return fail("These photos no longer exist. Reload the page.");

  await prisma.galleryImage.deleteMany({ where: { id: { in: images.map((i) => i.id) } } });
  await deleteBlobsQuietly(images.map((i) => i.imageUrl));

  revalidateGallery();
  return { ok: true };
}

/** The site shows the newest photos first, so "move to front" makes a photo the newest. */
export async function moveGalleryImageToFront(id: number): Promise<ActionResult> {
  await requireAdmin();
  try {
    await prisma.galleryImage.update({ where: { id }, data: { createdAt: new Date() } });
  } catch {
    return fail("This photo no longer exists. Reload the page.");
  }
  revalidateGallery();
  return { ok: true };
}
