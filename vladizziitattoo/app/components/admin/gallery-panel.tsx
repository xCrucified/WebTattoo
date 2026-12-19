/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpToLine,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ImagePlus,
  Loader2,
  Maximize2,
  RefreshCw,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  deleteGalleryImages,
  moveGalleryImageToFront,
  updateGalleryImage,
  uploadGalleryImage,
} from "@/app/actions/upload";
import { toast, toastResult } from "./toast";
import { ConfirmButton, EmptyState, btnGhost, runAction } from "./ui";

export interface AdminImage {
  id: number;
  imageUrl: string;
  /** ISO timestamp */
  createdAt: string;
}

/** How many of the newest photos the home page Gallery shows. */
const SHOWN_ON_SITE = 9;
const MAX_MB = 10;

type QueueItem = {
  key: string;
  name: string;
  preview: string;
  status: "waiting" | "uploading" | "done" | "error";
  error?: string;
};

/* ------------------------------ Uploader ------------------------------ */

function Uploader() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const busy = queue.some((q) => q.status === "waiting" || q.status === "uploading");

  // Free preview URLs when items leave the list.
  const queueRef = useRef(queue);
  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);
  useEffect(() => () => queueRef.current.forEach((q) => URL.revokeObjectURL(q.preview)), []);

  async function uploadFiles(files: File[]) {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (images.length < files.length) toast("Some files were skipped: only images can be uploaded.", "error");
    if (images.length === 0) return;

    const items: QueueItem[] = images.map((file, i) => ({
      key: `${Date.now()}-${i}-${file.name}`,
      name: file.name,
      preview: URL.createObjectURL(file),
      status: file.size > MAX_MB * 1024 * 1024 ? "error" : "waiting",
      error: file.size > MAX_MB * 1024 * 1024 ? `Larger than ${MAX_MB} MB` : undefined,
    }));
    setQueue((q) => [...q.filter((x) => x.status !== "done"), ...items]);

    let done = 0;
    let failed = items.filter((i) => i.status === "error").length;
    // One at a time keeps each request under the server's size limit.
    for (let i = 0; i < images.length; i++) {
      const item = items[i];
      if (item.status === "error") continue;
      setQueue((q) => q.map((x) => (x.key === item.key ? { ...x, status: "uploading" } : x)));
      const data = new FormData();
      data.append("image", images[i]);
      const result = await runAction(() => uploadGalleryImage(data));
      const ok = !!result?.ok;
      if (ok) done++;
      else failed++;
      setQueue((q) =>
        q.map((x) =>
          x.key === item.key
            ? { ...x, status: ok ? "done" : "error", error: result && !result.ok ? result.error : undefined }
            : x,
        ),
      );
    }

    if (done) toast(done === 1 ? "Photo uploaded" : `${done} photos uploaded`);
    if (failed) toast(`${failed} photo${failed === 1 ? "" : "s"} couldn't be uploaded`, "error");
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void uploadFiles(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition",
          dragging ? "border-white bg-white/10" : "border-zinc-700 bg-zinc-900/50 hover:border-zinc-500 hover:bg-zinc-900",
        )}
      >
        <ImagePlus className="h-8 w-8 text-zinc-300" />
        <span className="text-base text-white">Add photos</span>
        <span className="text-sm text-zinc-500">Tap to choose, or drop files here · several at once · up to {MAX_MB} MB each</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void uploadFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />

      {queue.length > 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="mb-2 flex items-center justify-between text-sm text-zinc-400">
            <span>{busy ? "Uploading…" : "Upload finished"}</span>
            {!busy && (
              <button type="button" onClick={() => setQueue([])} className="hover:text-white">
                Clear
              </button>
            )}
          </div>
          <ul className="flex flex-col gap-2">
            {queue.map((q) => (
              <li key={q.key} className="flex items-center gap-3">
                <img src={q.preview} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0 flex-1 truncate text-sm text-zinc-200">{q.name}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-xs">
                  {q.status === "waiting" && <span className="text-zinc-500">Waiting</span>}
                  {q.status === "uploading" && (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-zinc-300" />
                      <span className="text-zinc-300">Uploading</span>
                    </>
                  )}
                  {q.status === "done" && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                  {q.status === "error" && (
                    <>
                      <XCircle className="h-4 w-4 text-red-400" />
                      <span className="max-w-40 truncate text-red-300" title={q.error}>
                        {q.error ?? "Failed"}
                      </span>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Viewer ------------------------------ */

function Viewer({
  images,
  index,
  onClose,
  onIndex,
}: {
  images: AdminImage[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const image = images[index];
  const prev = useCallback(() => onIndex((index - 1 + images.length) % images.length), [index, images.length, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % images.length), [index, images.length, onIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose, prev, next]);

  if (!image) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] flex flex-col bg-black/95"
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-4 py-3 text-sm text-zinc-300" onClick={(e) => e.stopPropagation()}>
        <span>
          {index + 1} / {images.length}
          {index < SHOWN_ON_SITE && <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-xs">Shown on site</span>}
        </span>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-white/10">
          <X className="h-6 w-6" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-6">
        <img
          src={image.imageUrl}
          alt={`Photo ${index + 1}`}
          className="max-h-full max-w-full rounded-xl object-contain"
          onClick={(e) => e.stopPropagation()}
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white hover:bg-black/80"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white hover:bg-black/80"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------ Photo card ------------------------------ */

function PhotoCard({
  image,
  index,
  selecting,
  selected,
  onToggle,
  onView,
}: {
  image: AdminImage;
  index: number;
  selecting: boolean;
  selected: boolean;
  onToggle: () => void;
  onView: () => void;
}) {
  const [busy, setBusy] = useState<null | "replace" | "front">(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const onSite = index < SHOWN_ON_SITE;

  async function replace(file: File) {
    setBusy("replace");
    const data = new FormData();
    data.append("image", file);
    const result = await runAction(() => updateGalleryImage(image.id, data));
    if (result) toastResult(result, "Photo replaced");
    setBusy(null);
  }

  async function moveToFront() {
    setBusy("front");
    const result = await runAction(() => moveGalleryImageToFront(image.id));
    if (result) toastResult(result, "Moved to the front of the gallery");
    setBusy(null);
  }

  return (
    <li
      className={cn(
        "group overflow-hidden rounded-2xl border bg-zinc-900 transition",
        selected ? "border-white ring-2 ring-white" : "border-zinc-800",
      )}
    >
      <button
        type="button"
        onClick={selecting ? onToggle : onView}
        className="relative block aspect-square w-full overflow-hidden"
        aria-label={selecting ? (selected ? "Unselect photo" : "Select photo") : "View photo"}
      >
        <img
          src={image.imageUrl}
          alt=""
          loading="lazy"
          className={cn("h-full w-full object-cover transition duration-300", !selecting && "group-hover:scale-105", selected && "opacity-70")}
        />
        {onSite && (
          <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] text-white backdrop-blur">
            #{index + 1} on site
          </span>
        )}
        {selecting && (
          <span className="absolute right-2 top-2 text-white drop-shadow">
            {selected ? <CheckCircle2 className="h-7 w-7 fill-white text-black" /> : <Circle className="h-7 w-7" />}
          </span>
        )}
        {busy === "replace" && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/60">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </span>
        )}
      </button>

      {!selecting && (
        <div className="grid grid-cols-4 border-t border-zinc-800">
          <button type="button" title="View" onClick={onView} className="flex justify-center py-2.5 text-zinc-300 hover:bg-zinc-800 hover:text-white">
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Replace with another photo"
            disabled={!!busy}
            onClick={() => fileRef.current?.click()}
            className="flex justify-center py-2.5 text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:opacity-40"
          >
            <RefreshCw className={cn("h-4 w-4", busy === "replace" && "animate-spin")} />
          </button>
          <button
            type="button"
            title={index === 0 ? "Already first" : "Move to front"}
            disabled={!!busy || index === 0}
            onClick={moveToFront}
            className="flex justify-center py-2.5 text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:opacity-30"
          >
            {busy === "front" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpToLine className="h-4 w-4" />}
          </button>
          <ConfirmButton
            title="Delete"
            confirmLabel="Sure?"
            disabled={!!busy}
            className="flex items-center justify-center gap-1 py-2.5 text-xs text-red-300 hover:bg-red-500/15"
            onConfirm={async () => {
              const result = await runAction(() => deleteGalleryImages([image.id]));
              if (result) toastResult(result, "Photo deleted");
            }}
          >
            <Trash2 className="h-4 w-4" />
          </ConfirmButton>
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void replace(file);
        }}
      />
    </li>
  );
}

/* ------------------------------ Panel ------------------------------ */

export function GalleryPanel({ images }: { images: AdminImage[] }) {
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [viewIndex, setViewIndex] = useState<number | null>(null);

  // Drop selections of photos that no longer exist (render-time reset).
  const [prevImages, setPrevImages] = useState(images);
  if (images !== prevImages) {
    setPrevImages(images);
    const ids = new Set(images.map((i) => i.id));
    setSelected((s) => new Set([...s].filter((id) => ids.has(id))));
  }

  const toggle = (id: number) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const stopSelecting = () => {
    setSelecting(false);
    setSelected(new Set());
  };

  return (
    <section className="flex flex-col gap-5">
      <Uploader />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-400">
          {images.length} photo{images.length === 1 ? "" : "s"} · the first {SHOWN_ON_SITE} appear in the website gallery
        </p>
        {images.length > 0 &&
          (selecting ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSelected(selected.size === images.length ? new Set() : new Set(images.map((i) => i.id)))
                }
                className={btnGhost}
              >
                {selected.size === images.length ? "Unselect all" : "Select all"}
              </button>
              <ConfirmButton
                disabled={selected.size === 0}
                confirmLabel={`Delete ${selected.size}? Tap again`}
                onConfirm={async () => {
                  const count = selected.size;
                  const result = await runAction(() => deleteGalleryImages([...selected]));
                  if (result) {
                    toastResult(result, `${count} photo${count === 1 ? "" : "s"} deleted`);
                    if (result.ok) stopSelecting();
                  }
                }}
              >
                <Trash2 className="h-4 w-4" /> Delete {selected.size || ""}
              </ConfirmButton>
              <button type="button" onClick={stopSelecting} className={btnGhost}>
                Done
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setSelecting(true)} className={btnGhost}>
              Select photos
            </button>
          ))}
      </div>

      {images.length === 0 ? (
        <EmptyState title="No photos yet" text="Add your first works above. They appear on the website right away." />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <PhotoCard
              key={image.id}
              image={image}
              index={index}
              selecting={selecting}
              selected={selected.has(image.id)}
              onToggle={() => toggle(image.id)}
              onView={() => setViewIndex(index)}
            />
          ))}
        </ul>
      )}

      <AnimatePresence>
        {viewIndex !== null && (
          <Viewer images={images} index={viewIndex} onIndex={setViewIndex} onClose={() => setViewIndex(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}
