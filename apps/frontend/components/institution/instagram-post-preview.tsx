"use client";

import { RiInstagramLine } from "@remixicon/react";
import { InstagramPhoto } from "@/components/institution/instagram-photo";

/** Vista previa de cómo quedará el post en Instagram. */
export function InstagramPostPreview({
  username,
  photoId,
  photoCount,
  caption,
}: {
  username: string;
  photoId: string | undefined;
  photoCount: number;
  caption: string;
}) {
  return (
    <aside
      aria-label="Así se verá en Instagram"
      className="flex flex-col overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default lg:sticky lg:top-6"
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <span className="flex size-8 items-center justify-center rounded-full bg-background-secondary-default">
          <RiInstagramLine className="size-4" aria-hidden />
        </span>
        <span className="text-body-semibold text-text-primary">{username}</span>
      </div>
      <div className="relative aspect-[4/5] w-full bg-background-secondary-default">
        {photoId ? (
          <InstagramPhoto fileId={photoId} name="Primera foto" />
        ) : null}
        {photoCount > 1 ? (
          <span className="absolute top-3 right-3 rounded-full bg-background-primary-default/90 px-2.5 py-1 text-caption-1-semibold text-text-primary">
            1/{photoCount}
          </span>
        ) : null}
      </div>
      <p className="line-clamp-[12] px-4 py-3 text-body-2-regular whitespace-pre-line text-text-primary">
        <span className="text-body-2-semibold">{username}</span> {caption}
      </p>
    </aside>
  );
}
