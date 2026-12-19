"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { put, del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE, isValidSessionToken } from "@/lib/auth";

// The gallery that the site shows and the admin panel uploads into.
const GALLERY_ID = 7;
// Matches experimental.serverActions.bodySizeLimit in next.config.ts.
const MAX_FILE_BYTES = 10 * 1024 * 1024;

// Server actions are public HTTP endpoints, so each one checks the session
// itself; the proxy only guards the /admin pages.
async function requireAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await isValidSessionToken(token))) {
    throw new Error("Unauthorized");
  }
}

function getImageFile(formData: FormData): File {
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("No file selected");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files can be uploaded");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Image is larger than 10 MB");
  }
  return file;
}

function revalidateGallery() {
  revalidatePath("/");
  revalidatePath("/admin");
}

// Removing the old blob is cleanup: if it fails, the DB is already correct,
// so log it instead of reporting the whole action as failed.
async function deleteBlobQuietly(url: string) {
  try {
    await del(url);
  } catch (error) {
    console.error("Could not delete blob", url, error);
  }
}

export async function uploadGalleryImage(formData: FormData) {
  await requireAdmin();
  const file = getImageFile(formData);

  const blob = await put(file.name, file, {
    access: "public",
    addRandomSuffix: true,
  });

  await prisma.galleryImage.create({
    data: { imageUrl: blob.url, galleryId: GALLERY_ID },
  });

  revalidateGallery();
}

export async function deleteGalleryImage(id: number) {
  await requireAdmin();

  const image = await prisma.galleryImage.delete({ where: { id } });
  await deleteBlobQuietly(image.imageUrl);

  revalidateGallery();
}

export async function updateGalleryImage(id: number, formData: FormData) {
  await requireAdmin();
  const file = getImageFile(formData);

  const existing = await prisma.galleryImage.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Image not found");
  }

  const blob = await put(file.name, file, {
    access: "public",
    addRandomSuffix: true,
  });

  await prisma.galleryImage.update({
    where: { id },
    data: { imageUrl: blob.url },
  });
  await deleteBlobQuietly(existing.imageUrl);

  revalidateGallery();
}
