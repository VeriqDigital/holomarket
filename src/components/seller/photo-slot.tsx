"use client";
import { useEffect, useRef, useState } from "react";
import { sellerLimits } from "@/lib/seller/model";
import { validateImage } from "@/lib/seller/validation";

export function LocalPhoto({ file, description }: { file: File; description: string }) {
  const image = useRef<HTMLImageElement>(null);
  const [failedFile, setFailedFile] = useState<File | null>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <figure className="local-photo">
    {/* Blob URLs are temporary local previews, not optimizable storefront media. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img ref={image} alt={description} width="240" height="300" onError={() => setFailedFile(file)} onLoad={() => setFailedFile(null)} />
    {failedFile === file && <figcaption role="alert">This file could not be previewed. Remove it or choose another image.</figcaption>}
  </figure>;
}
export function PhotoSlot({ side, file, cardType, onChange }: { side: "front" | "back"; file: File | null; cardType: "raw" | "graded"; onChange: (file: File | null) => void }) {
  const [error, setError] = useState("");
  const label = `${side === "front" ? "Front" : "Back"} ${cardType === "graded" ? "slab" : "card"} photo`;
  return <div className="photo-slot"><label htmlFor={side}>{label} <span>(optional)</span></label><p id={`${side}-hint`} className="field-hint">JPEG, PNG or WebP · Up to {sellerLimits.imageBytes / 1024 / 1024} MB. Temporary local preview only.</p><input id={side} type="file" accept="image/jpeg,image/png,image/webp" aria-describedby={`${side}-hint${error ? ` ${side}-error` : ""}`} aria-invalid={error ? true : undefined} onChange={event => {
    const chosen = event.target.files?.[0];
    if (!chosen) return;
    const problem = validateImage(chosen);
    setError(problem ?? "");
    if (!problem) onChange(chosen);
    event.target.value = "";
  }} />{error && <p id={`${side}-error`} role="alert" className="field-error">{error}{file ? " Your previous image is still selected." : ""}</p>}{file && <><LocalPhoto file={file} description={`${label}, selected locally for this demonstration`} /><p className="photo-filename">Selected locally: {file.name}</p><button type="button" className="text-link seller-text-button" onClick={() => { onChange(null); setError(""); }}>Remove {side} photo</button></>}</div>;
}
