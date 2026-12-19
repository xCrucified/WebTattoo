"use client";

import { useState } from "react";
import { deleteGalleryImage } from "@/app/actions/upload";
import { cn } from "@/lib/utils";

interface Props {
  className?: string;
  id: number;
}

export const DeleteButton: React.FC<Props> = ({ className, id }) => {
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm(`Delete image ${id}? This can't be undone.`)) return;
    setLoading(true);
    try {
      await deleteGalleryImage(id);
    } catch (error) {
      alert("Error deleting image: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className={cn(
        "bg-red-600 text-white p-1 rounded hover:bg-red-700",
        loading && "opacity-50 cursor-not-allowed",
        className,
      )}
    >
      {loading ? "..." : "Delete"}
    </button>
  );
};
