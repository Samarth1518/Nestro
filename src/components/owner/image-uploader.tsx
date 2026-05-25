"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { X, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type UploadedImage = {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
};

interface Props {
  value: UploadedImage[];
  onChange: (next: UploadedImage[]) => void;
  max?: number;
}

export function ImageUploader({ value, onChange, max = 12 }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);

    const remaining = max - value.length;
    const toUpload = Array.from(files).slice(0, remaining);

    setUploading(true);
    try {
      const signRes = await fetch("/api/uploads/sign", { method: "POST" });
      if (!signRes.ok) throw new Error("Could not get upload signature");
      const sig = (await signRes.json()) as {
        signature: string;
        timestamp: number;
        apiKey: string;
        cloudName: string;
        uploadPreset: string;
        folder: string;
      };

      const uploaded: UploadedImage[] = [];
      for (const file of toUpload) {
        const form = new FormData();
        form.append("file", file);
        form.append("api_key", sig.apiKey);
        form.append("timestamp", String(sig.timestamp));
        form.append("signature", sig.signature);
        form.append("upload_preset", sig.uploadPreset);
        form.append("folder", sig.folder);

        const up = await fetch(
          `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
          { method: "POST", body: form }
        );
        if (!up.ok) {
          const errText = await up.text();
          throw new Error(`Upload failed: ${errText.slice(0, 200)}`);
        }
        const json = (await up.json()) as {
          secure_url: string;
          public_id: string;
          width: number;
          height: number;
        };
        uploaded.push({
          url: json.secure_url,
          publicId: json.public_id,
          width: json.width,
          height: json.height,
        });
      }
      onChange([...value, ...uploaded]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function remove(publicId: string) {
    onChange(value.filter((img) => img.publicId !== publicId));
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {value.map((img) => (
          <div
            key={img.publicId}
            className="group relative aspect-square overflow-hidden rounded-md border"
          >
            <Image
              src={img.url}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 640px) 50vw, 25vw"
            />
            <button
              type="button"
              onClick={() => remove(img.publicId)}
              className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
              aria-label="Remove image"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {value.length < max && (
          <label
            className={cn(
              "flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed text-sm text-muted-foreground transition-colors hover:bg-accent",
              uploading && "pointer-events-none opacity-50"
            )}
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Upload className="h-5 w-5" />
                <span>Add photos</span>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      <p className="text-xs text-muted-foreground">
        {value.length}/{max} photos. JPG/PNG/WebP, ~5 MB each.
      </p>
    </div>
  );
}

export { Button };
