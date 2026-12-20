"use client";

import {
  RiArrowLeftLine,
  RiCheckLine,
  RiDownloadLine,
  RiExternalLinkLine,
  RiFileCopyLine,
  RiInstagramLine,
} from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { FormAlert } from "@/components/base/form/form-alert";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { Textarea } from "@/components/base/textarea/textarea";
import { InstagramPhoto } from "@/components/institution/instagram-photo";
import { InstagramPostPreview } from "@/components/institution/instagram-post-preview";
import { useInstagramPost } from "@/hooks/use-instagram-post";
import type { Campaign } from "@/lib/campaigns";
import { INSTAGRAM_MAX_CAPTION, INSTAGRAM_MAX_PHOTOS } from "@/lib/instagram";
import { formatWalletMovementDate } from "@/lib/institution-wallet";
import { cx } from "@/utils/cx";

function Step({ number, title }: { number: number; title: string }) {
  return (
    <h2 className="flex items-center gap-3 text-title-3-semibold text-text-primary">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-button-ghost-background text-body-semibold text-button-ghost-foreground">
        {number}
      </span>
      {title}
    </h2>
  );
}

/** Pantalla pensada para quien no usa mucho las redes: tres pasos y un botón. */
export function InstagramPublisher({ campaign }: { campaign: Campaign }) {
  const post = useInstagramPost(campaign);
  const { account, latest } = post;
  const milestoneTitle = (milestoneId: string) =>
    campaign.paymentMilestones.find((item) => item.id === milestoneId)?.title;

  return (
    <div className="flex w-full flex-col gap-6">
      <ButtonLink
        href={`/panel/campanas/${campaign.id}`}
        variant="secondary"
        size="small"
        leadingIcon={RiArrowLeftLine}
        className="w-fit"
      >
        Volver a la campaña
      </ButtonLink>

      <div className="flex flex-col gap-2">
        <h1 className="text-title-1-medium text-text-primary">
          Contar en Instagram lo que lograron
        </h1>
        <p className="max-w-2xl text-headline-regular text-text-secondary">
          Las fotos que subieron como evidencia ya muestran el trabajo. Elige
          las mejores, revisa el texto y publica.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <RiInstagramLine
            className="size-5 text-foreground-icon-secondary"
            aria-hidden
          />
          {account.isPending ? (
            <span className="text-body-medium text-text-secondary">
              Revisando la cuenta…
            </span>
          ) : account.data?.connected ? (
            <>
              <span className="text-body-medium text-text-primary">
                Conectado a @{account.data.username}
              </span>
              {account.data.demo ? (
                <Chip variant="caption" color="soft">
                  Cuenta de prueba
                </Chip>
              ) : null}
            </>
          ) : (
            <span className="text-body-medium text-text-error-primary">
              {account.data?.message ??
                account.error?.message ??
                "Instagram no está conectado. Puedes descargar las fotos y copiar el texto."}
            </span>
          )}
          {post.published ? (
            <Chip variant="caption" color="lime">
              Publicado
            </Chip>
          ) : null}
        </div>
      </div>

      {post.photos.length === 0 ? (
        <p className="rounded-3xl bg-background-secondary-default p-5 text-body-regular text-text-secondary">
          Todavía no hay fotos en la evidencia de esta campaña. Cuando envíen
          la evidencia de un entregable podrán publicarla aquí.
        </p>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-3">
              <Step number={1} title="Elige las fotos" />
              <p className="text-body-regular text-text-secondary">
                Puedes elegir hasta {INSTAGRAM_MAX_PHOTOS}. La primera es la que
                se ve en el perfil.
              </p>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {post.photos.map((photo) => {
                  const order = post.selected.indexOf(photo.id);
                  const chosen = order >= 0;
                  return (
                    <li key={photo.id}>
                      <button
                        type="button"
                        aria-pressed={chosen}
                        aria-label={`${chosen ? "Quitar" : "Elegir"} ${photo.name}`}
                        onClick={() => post.togglePhoto(photo.id)}
                        className={cx(
                          "relative flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border-2 text-start outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                          chosen
                            ? "border-accent-500"
                            : "border-border-button-default hover:border-border-button-hover",
                        )}
                      >
                        <span className="aspect-square w-full">
                          <InstagramPhoto
                            fileId={photo.id}
                            name={photo.name}
                          />
                        </span>
                        <span className="truncate px-3 py-2 text-caption-1-medium text-text-secondary">
                          {milestoneTitle(photo.milestoneId) ?? photo.name}
                        </span>
                        {chosen ? (
                          <span className="absolute top-2 left-2 flex size-8 items-center justify-center rounded-full bg-accent-600 text-body-semibold text-text-white">
                            {order + 1}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <Step number={2} title="Revisa el texto" />
              <Textarea
                aria-label="Texto de la publicación"
                value={post.caption}
                onChange={post.setCaption}
                rows={9}
                autoResize
                maxRows={16}
                maxLength={INSTAGRAM_MAX_CAPTION}
                showCount
              />
              <p className="text-body-regular text-text-secondary">
                No escriban nombres, teléfonos ni direcciones de personas.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <Step number={3} title="Confirma y publica" />
              <Checkbox isSelected={post.consent} onChange={post.setConsent}>
                Las fotos no muestran niños o niñas sin autorización de sus
                acudientes, ni datos personales como placas o documentos.
              </Checkbox>
              {post.publishError ? (
                <FormAlert message={post.publishError} />
              ) : null}
              {latest?.status === "failed" && !post.publishError ? (
                <FormAlert message={latest.error ?? "No se pudo publicar."} />
              ) : null}
              {post.published ? (
                <div className="flex flex-col gap-3" role="status">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip variant="caption" color="lime">
                      Publicado en Instagram
                    </Chip>
                    <p className="text-body-regular text-text-secondary">
                      {latest?.publishedAt
                        ? `El ${formatWalletMovementDate(latest.publishedAt)}. `
                        : ""}
                      Ahora más personas pueden conocer su trabajo.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {latest?.permalink ? (
                      <ButtonLink
                        href={latest.permalink}
                        variant="secondary"
                        target="_blank"
                        rel="noreferrer"
                        leadingIcon={RiInstagramLine}
                        trailingIcon={RiExternalLinkLine}
                      >
                        Ver la publicación
                      </ButtonLink>
                    ) : null}
                    <Button variant="secondary" onClick={post.publishAgain}>
                      Publicar otra vez
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  className="h-12 w-full justify-center px-5 sm:w-fit"
                  leadingIcon={post.publishing ? ButtonSpinner : RiInstagramLine}
                  aria-busy={post.publishing || undefined}
                  disabled={!post.ready}
                  onClick={post.publish}
                >
                  {post.publishing
                    ? "Publicando en Instagram…"
                    : "Publicar en Instagram"}
                </Button>
              )}
            </section>

            <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
              <h2 className="text-headline-semibold text-text-primary">
                ¿Prefieres publicarlo tú?
              </h2>
              <p className="text-body-regular text-text-secondary">
                Descarga las fotos elegidas y copia el texto para pegarlo en la
                app de Instagram.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  leadingIcon={RiDownloadLine}
                  disabled={post.selected.length === 0}
                  onClick={() => void post.downloadPhotos()}
                >
                  Descargar fotos
                </Button>
                <Button
                  variant="secondary"
                  leadingIcon={post.copied ? RiCheckLine : RiFileCopyLine}
                  onClick={() => void post.copyCaption()}
                >
                  {post.copied ? "Texto copiado" : "Copiar texto"}
                </Button>
              </div>
              {post.downloadError ? (
                <FormAlert message={post.downloadError} />
              ) : null}
            </section>
          </div>

          <InstagramPostPreview
            username={account.data?.username ?? "tu_cuenta"}
            photoId={post.selected[0]}
            photoCount={post.selected.length}
            caption={post.caption}
          />
        </div>
      )}
    </div>
  );
}
