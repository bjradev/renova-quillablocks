"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import { Input } from "@/components/base/input/input";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { Textarea } from "@/components/base/textarea/textarea";

/** Lo que Renova le explica a la organización al devolver o rechazar algo. */
export function ReviewNotesForm({
  label,
  placeholder,
  submitLabel,
  withReason = false,
  plain = false,
  emptyMessage = "Explica qué debe corregir o por qué no continúa.",
  onSubmit,
  onCancel,
}: {
  label: string;
  placeholder: string;
  submitLabel: string;
  /** Pide también un motivo corto, que la organización ve como título. */
  withReason?: boolean;
  /** Sin la línea punteada, para usarlo dentro de un modal. */
  plain?: boolean;
  emptyMessage?: string;
  onSubmit: (values: { reason: string; notes: string }) => Promise<void>;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (pending) return;
    if (withReason && !reason.trim()) {
      setError("Escribe el motivo.");
      return;
    }
    if (!notes.trim()) {
      setError(emptyMessage);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await onSubmit({ reason: reason.trim(), notes: notes.trim() });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No pudimos guardar la revisión.",
      );
      setPending(false);
    }
  }

  return (
    <div
      className={
        plain
          ? "flex flex-col gap-4"
          : "flex flex-col gap-4 border-t border-dashed border-separator-border pt-4"
      }
    >
      {withReason ? (
        <Input
          label="Motivo"
          placeholder="Ej. Faltan cotizaciones"
          isRequired
          maxLength={160}
          value={reason}
          onChange={setReason}
        />
      ) : null}
      <Textarea
        label={label}
        placeholder={placeholder}
        isRequired
        rows={3}
        autoResize
        maxRows={6}
        maxLength={600}
        showCount
        value={notes}
        onChange={setNotes}
      />
      {error ? <FormAlert message={error} /> : null}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          size="small"
          variant="secondary"
          disabled={pending}
          onClick={onCancel}
        >
          Cancelar
        </Button>
        <Button
          size="small"
          leadingIcon={pending ? ButtonSpinner : undefined}
          aria-busy={pending || undefined}
          onClick={() => void submit()}
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
