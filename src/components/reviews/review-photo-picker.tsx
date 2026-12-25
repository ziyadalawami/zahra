"use client";

import { CameraIcon, LoaderCircleIcon, Undo2Icon, XIcon } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { useHydrated } from "@/components/admin/use-hydrated";
import { StatusPill } from "@/components/ui/status-pill";
import { shrinkPhoto, type ShrinkError } from "@/lib/photos/shrink-photo";
import type { ReviewPhotoView } from "@/lib/reviews/localize-review";
import {
  ACCEPTED_PHOTO_MIME_TYPES,
  fitLongSide,
  isLargeEnough,
  MAX_NO_SCRIPT_REVIEW_PHOTOS_MB,
  MAX_REVIEW_PHOTO_BYTES,
  MAX_REVIEW_PHOTO_MB,
  MAX_REVIEW_PHOTOS,
  MIN_REVIEW_PHOTO_SHORT_SIDE,
  REVIEW_PHOTO_MAX_LONG_SIDE,
} from "@/lib/reviews/review-photo-rules";
import { cn } from "@/lib/utils";

const ACCEPTED_TYPES = ACCEPTED_PHOTO_MIME_TYPES.split(",");

type Chosen = { key: string; file: File; preview: string; name: string };
type ChosenError = { key: string; name: string; error: ShrinkError };

type ReviewPhotoPickerProps = {
  /** The review's current photos (an edit). */
  kept: readonly ReviewPhotoView[];
  /** The reviewer's display name, for the thumbnails' alt text. */
  name: string;
  /** A field-level error (too many photos) and the server's per-photo errors, already worded. */
  error: string | null;
  photoErrors: readonly string[];
};

/** A photo's place in the row, and the round button over its corner in a 44 px tap area. */
const TILE = "relative h-[120px] w-24 overflow-hidden rounded-lg bg-photo-ground";
const CORNER = "absolute -end-[2px] -top-[2px] grid size-11 cursor-pointer place-items-center rounded-full";
const ROUND = "pointer-events-none grid size-8 place-items-center rounded-full bg-paper/92 text-ink";

/**
 * Photos for a review (specs/017-product-reviews FR-005, research R8; 028 research R11), as tiles in
 * one row. A photo already sent has a native "Remove" tick box, drawn as a round button: ticked, the
 * photo fades and the cross turns into an undo sign, all in CSS. New photos go through a file input
 * behind "Add photo". With JavaScript each file is checked and shrunk in the browser (long side
 * 1600 px, JPEG), previewed, and written into a hidden file input before the form is sent; the total
 * is held at four. Without JavaScript the plain input sends the files as chosen; it stands in a
 * space as high as the tiles, so nothing moves when the page is ready.
 */
export function ReviewPhotoPicker({ kept, name, error, photoErrors }: ReviewPhotoPickerProps) {
  const t = useTranslations("reviews");
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const hydrated = useHydrated();
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  const [chosen, setChosen] = useState<Chosen[]>([]);
  const [chosenErrors, setChosenErrors] = useState<ChosenError[]>([]);
  const [busy, setBusy] = useState(false);
  const [tooMany, setTooMany] = useState(false);
  const submitInput = useRef<HTMLInputElement>(null);

  // The hidden input carries the shrunk files in the form post.
  useEffect(() => {
    const input = submitInput.current;
    if (!input || typeof DataTransfer === "undefined") return;
    const transfer = new DataTransfer();
    for (const photo of chosen) transfer.items.add(photo.file);
    input.files = transfer.files;
  }, [chosen]);

  // Release the preview URLs when they are no longer shown.
  useEffect(() => () => chosen.forEach((photo) => URL.revokeObjectURL(photo.preview)), [chosen]);

  const keptCount = kept.filter((photo) => !removed.has(photo.id)).length;
  const total = keptCount + chosen.length;
  const room = Math.max(0, MAX_REVIEW_PHOTOS - total);

  function errorText(key: ShrinkError): string {
    switch (key) {
      case "photoType":
        return t("errors.photoType");
      case "photoTooLarge":
        return t("errors.photoTooLarge", { mb: MAX_REVIEW_PHOTO_MB });
      case "photoTooSmall":
        return t("errors.photoTooSmall", { px: MIN_REVIEW_PHOTO_SHORT_SIDE });
      default:
        return t("errors.photoUnreadable");
    }
  }

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    setBusy(true);
    const added: Chosen[] = [];
    const errors: ChosenError[] = [];
    let overflow = false;
    for (const file of files) {
      // Files beyond the four are reported once as "too many", not one by one.
      if (added.length >= room) {
        overflow = true;
        continue;
      }
      const key = `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`;
      const result = await shrinkPhoto(file, {
        acceptedTypes: ACCEPTED_TYPES,
        maxBytes: MAX_REVIEW_PHOTO_BYTES,
        isLargeEnough,
        layout: (width, height) => ({
          source: { left: 0, top: 0, width, height },
          output: fitLongSide(width, height, REVIEW_PHOTO_MAX_LONG_SIDE),
        }),
        quality: 0.9,
      });
      if (result.ok) added.push({ key, file: result.file, preview: URL.createObjectURL(result.file), name: file.name });
      else errors.push({ key, name: file.name, error: result.error });
    }
    setChosen((current) => [...current, ...added]);
    setChosenErrors(errors);
    setTooMany(overflow);
    setBusy(false);
  }

  const describedBy = [hintId, error || tooMany || photoErrors.length > 0 ? errorId : null].filter(Boolean).join(" ");

  return (
    <div data-slot="review-photo-picker" className="flex min-w-0 flex-col gap-[6px]">
      <label htmlFor={inputId} className="self-start font-display text-[22px] leading-[1.55]">
        {t("form.photosLabel")}
      </label>
      <p id={hintId} className="text-[13px] leading-[1.45] text-muted-foreground">
        {t("form.photosHint", { max: MAX_REVIEW_PHOTOS, mb: MAX_REVIEW_PHOTO_MB })}
        {hydrated ? null : <> {t("form.noScriptPhotos", { mb: MAX_NO_SCRIPT_REVIEW_PHOTOS_MB })}</>}
      </p>

      <div className="mt-2 flex flex-wrap gap-[10px]">
        {kept.length > 0 ? (
          <fieldset className="contents">
            <legend className="sr-only">{t("form.keepLabel")}</legend>
            {kept.map((photo, index) => (
              <div key={photo.id} data-slot="kept-photo" className="group/photo relative">
                <input type="hidden" name="keepPhoto" value={photo.id} />
                <div className={TILE}>
                  <Image
                    src={photo.thumbPath}
                    alt={t("photo.alt", { number: index + 1, name })}
                    width={photo.thumbWidth}
                    height={photo.thumbHeight}
                    unoptimized
                    className="size-full object-cover transition-opacity duration-150 group-has-checked/photo:opacity-35"
                  />
                </div>
                <input
                  type="checkbox"
                  name="removePhoto"
                  value={photo.id}
                  aria-label={t("form.removePhoto", { number: index + 1 })}
                  onChange={(event) => {
                    const next = new Set(removed);
                    if (event.target.checked) next.add(photo.id);
                    else next.delete(photo.id);
                    setRemoved(next);
                  }}
                  className={cn(CORNER, "appearance-none")}
                />
                <span aria-hidden="true" className={cn(ROUND, "absolute end-1 top-1")}>
                  <XIcon strokeWidth={1.25} className="size-4 group-has-checked/photo:hidden" />
                  <Undo2Icon strokeWidth={1.25} className="hidden size-4 group-has-checked/photo:block rtl:-scale-x-100" />
                </span>
              </div>
            ))}
          </fieldset>
        ) : null}

        {hydrated && chosen.length > 0 ? (
          <ul className="contents">
            {chosen.map((photo) => (
              <li key={photo.key} data-slot="new-photo" className="relative">
                <div className={TILE}>
                  {/* A local preview (blob: URL); next/image cannot optimise it. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.preview} alt={photo.name} className="size-full object-cover" />
                </div>
                <button
                  type="button"
                  aria-label={t("form.removeNew", { name: photo.name })}
                  onClick={() => setChosen((current) => current.filter((item) => item.key !== photo.key))}
                  className={CORNER}
                >
                  <span className={ROUND}>
                    <XIcon aria-hidden="true" strokeWidth={1.25} className="size-4" />
                  </span>
                </button>
                <StatusPill kind="pending" className="absolute start-[6px] bottom-[6px] h-[22px] px-2 text-[11px]">
                  {t("form.newPhoto")}
                </StatusPill>
              </li>
            ))}
          </ul>
        ) : null}

        <label
          className={cn(
            hydrated
              ? "relative flex h-[120px] w-24 cursor-pointer flex-col items-center justify-center gap-[10px] rounded-lg border-[1.5px] border-dashed border-pomegranate/30 bg-card p-[10px] text-center text-[13px] font-medium leading-tight transition-colors duration-150 hover:border-primary has-disabled:cursor-default has-disabled:opacity-55 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
              : "flex h-[120px] min-w-0 items-start",
          )}
        >
          {hydrated ? (
            <>
              {busy ? (
                <LoaderCircleIcon aria-hidden="true" strokeWidth={1.25} className="size-6 animate-spin" />
              ) : (
                <CameraIcon aria-hidden="true" strokeWidth={1.25} className="size-6" />
              )}
              {t("form.addPhoto")}
            </>
          ) : null}
          <input
            id={inputId}
            type="file"
            name={hydrated ? undefined : "photos"}
            multiple
            accept={ACCEPTED_PHOTO_MIME_TYPES}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            disabled={hydrated && (room === 0 || busy)}
            onChange={hydrated ? choose : undefined}
            className={
              hydrated
                ? "sr-only"
                : "max-w-full text-sm text-foreground file:me-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border file:border-input file:bg-card file:px-4 file:text-foreground"
            }
          />
        </label>
      </div>
      {hydrated ? <input ref={submitInput} type="file" name="photos" multiple hidden tabIndex={-1} aria-hidden="true" /> : null}
      <p className="label-text mt-[6px] min-h-[1lh] text-muted-foreground" aria-live="polite">
        {hydrated ? t("form.photoCount", { count: total, max: MAX_REVIEW_PHOTOS }) : null}
      </p>

      {error || tooMany || photoErrors.length > 0 || chosenErrors.length > 0 ? (
        <ul id={errorId} className="flex flex-col gap-1 text-[13px] text-destructive" aria-live="polite">
          {error ? <li>{error}</li> : null}
          {tooMany && !error ? <li>{t("errors.tooManyPhotos", { max: MAX_REVIEW_PHOTOS })}</li> : null}
          {photoErrors.map((message) => (
            <li key={message}>{message}</li>
          ))}
          {chosenErrors.map((item) => (
            <li key={item.key}>
              {t.rich("form.namedPhotoError", {
                name: () => <bdi>{item.name}</bdi>,
                message: errorText(item.error),
              })}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
