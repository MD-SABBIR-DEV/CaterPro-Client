"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
}

export function ImageUpload({
  value,
  onChange,
  label = "Upload image",
  className,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG or WebP images are allowed.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Image must be 2MB or smaller.");
      return;
    }

    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const payload = (await res.json().catch(() => null)) as {
        success?: boolean;
        data?: { url?: string };
        message?: string;
      } | null;
      if (!res.ok || !payload?.data?.url) {
        throw new Error(payload?.message ?? "Upload failed.");
      }
      onChange(payload.data.url);
      toast.success("Image uploaded.");
    } catch (error) {
      setPreview(null);
      toast.error(
        error instanceof Error ? error.message : "Upload failed.",
      );
    } finally {
      setUploading(false);
    }
  }

  const shown = preview ?? value;

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />
      {shown ? (
        <div className="relative aspect-[4/3] w-full max-w-sm overflow-hidden rounded-[12px] shadow-soft">
          <Image
            src={shown}
            alt="Uploaded image preview"
            fill
            sizes="384px"
            className="object-cover"
            unoptimized={shown.startsWith("blob:")}
          />
          {uploading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-charcoal/50 text-cream">
              <Loader2 className="h-8 w-8 animate-spin" aria-hidden />
            </div>
          ) : (
            <button
              type="button"
              aria-label="Remove image"
              onClick={() => {
                setPreview(null);
                onChange("");
              }}
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-charcoal/70 text-cream transition hover:bg-maroon"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex aspect-[4/3] w-full max-w-sm flex-col items-center justify-center gap-3 rounded-[12px]",
            "border border-dashed border-maroon/30 bg-white/60 text-maroon transition hover:border-gold hover:bg-white",
          )}
        >
          <ImagePlus className="h-8 w-8" aria-hidden />
          <span className="text-sm font-semibold">{label}</span>
          <span className="text-xs text-charcoal/70">
            JPG, PNG or WebP, up to 2MB
          </span>
        </button>
      )}
      {shown && !uploading ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => inputRef.current?.click()}
        >
          Replace image
        </Button>
      ) : null}
    </div>
  );
}
