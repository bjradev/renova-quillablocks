"use client";

import { useEffect, useState } from "react";
import { Radio as AriaRadio } from "react-aria-components";
import { Button } from "@/components/base/buttons/button";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { ProgressBar } from "@/components/base/progress/progress";
import { RadioGroup } from "@/components/base/radio/radio";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { waitForPaint } from "@/lib/wait-for-paint";
import { cx } from "@/utils/cx";

const OPTION_KEYS = ["A", "B", "C"] as const;

const QUESTIONS = [
  {
    id: "separate-funds",
    prompt: "¿Cómo deben manejarse las donaciones de una campaña?",
    options: [
      {
        value: "mix",
        title: "Mezclarlas con los gastos diarios de la organización",
      },
      {
        value: "separate",
        title: "Separarlas y usarlas solo para la meta y los entregables aprobados",
      },
      {
        value: "cash",
        title: "Retirarlas en efectivo sin registrar el destino",
      },
    ],
  },
  {
    id: "evidence",
    prompt: "¿Qué se necesita para rendir cuentas de un gasto?",
    options: [
      {
        value: "memory",
        title: "Un resumen verbal al final del proyecto",
      },
      {
        value: "evidence",
        title: "Factura o soporte, fecha, monto y relación con un entregable",
      },
      {
        value: "none",
        title: "Nada, si el gasto fue menor",
      },
    ],
  },
  {
    id: "milestones",
    prompt: "¿Cuándo se puede pedir el siguiente desembolso?",
    options: [
      {
        value: "anytime",
        title: "Cuando la organización lo necesite, sin reportar avance",
      },
      {
        value: "milestone",
        title: "Cuando se cumpla el hito de pago y se publiquen las evidencias",
      },
      {
        value: "end",
        title: "Solo al terminar, aunque haya hitos intermedios",
      },
    ],
  },
] as const;

export interface InstitutionFinanceQuizProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** Califica las respuestas y devuelve las preguntas que fallaron. */
  onGrade: (answers: Record<string, string>) => Promise<string[]>;
}

function formatQuizFailure(failedIndexes: number[]) {
  const labels = failedIndexes.map((index) => index + 1);
  const list =
    labels.length === 1
      ? `la pregunta ${labels[0]}`
      : labels.length === 2
        ? `las preguntas ${labels[0]} y ${labels[1]}`
        : `las preguntas ${labels.slice(0, -1).join(", ")} y ${labels.at(-1)}`;
  const verb = labels.length === 1 ? "no es correcta" : "no son correctas";
  return `No aprobaste: ${list} ${verb}. Debes acertar las tres preguntas sobre manejo de fondos.`;
}

export function InstitutionFinanceQuiz({
  isOpen,
  onOpenChange,
  onGrade,
}: InstitutionFinanceQuizProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const question = QUESTIONS[step];
  const selected = answers[question.id];
  const isLast = step === QUESTIONS.length - 1;

  function close() {
    if (pending) return;
    onOpenChange(false);
    setStep(0);
    setAnswers({});
    setError(null);
    setPending(false);
  }

  function selectAnswer(value: string) {
    if (pending) return;
    setError(null);
    setAnswers((current) => ({ ...current, [question.id]: value }));
  }

  async function handleSubmit() {
    if (pending) return;
    setPending(true);
    try {
      await waitForPaint();
      const wrongIds = await onGrade(answers);
      const wrong = QUESTIONS.flatMap((item, index) =>
        wrongIds.includes(item.id) ? [index] : [],
      );
      if (wrong.length > 0) {
        setError(formatQuizFailure(wrong));
        setStep(wrong[0]);
        return;
      }
      onOpenChange(false);
      setStep(0);
      setAnswers({});
      setError(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar la evaluación. Inténtalo de nuevo.",
      );
    } finally {
      setPending(false);
    }
  }

  function handleContinue() {
    if (!selected || pending) return;
    if (!isLast) {
      setError(null);
      setStep((current) => current + 1);
      return;
    }
    void handleSubmit();
  }

  useEffect(() => {
    if (!isOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const letterIndex = OPTION_KEYS.indexOf(
        event.key.toUpperCase() as (typeof OPTION_KEYS)[number],
      );
      const numberIndex =
        event.key >= "1" && event.key <= "3" ? Number(event.key) - 1 : -1;
      const option = QUESTIONS[step].options[letterIndex >= 0 ? letterIndex : numberIndex];
      if (!option || pending) return;
      event.preventDefault();
      setError(null);
      setAnswers((current) => ({ ...current, [QUESTIONS[step].id]: option.value }));
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, pending, step]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) close();
      }}
      isDismissable={!pending}
      size="lg"
    >
      <ModalHeader title="Evaluación de fondos">
        <div className="mt-2 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-caption-1-medium text-text-secondary">
              Acierta las tres para continuar
            </p>
            <p className="text-caption-1-semibold text-text-primary tabular-nums">
              {step + 1} / {QUESTIONS.length}
            </p>
          </div>
          <ProgressBar
            aria-label="Progreso de la evaluación"
            value={((step + 1) / QUESTIONS.length) * 100}
            size="sm"
          />
        </div>
      </ModalHeader>
      <ModalBody>
        <form
          id="finance-quiz"
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            handleContinue();
          }}
        >
          <h2 className="text-title-1-semibold text-text-primary">
            {question.prompt}
          </h2>
          <RadioGroup
            aria-label={question.prompt}
            name={question.id}
            isRequired
            isDisabled={pending}
            value={selected ?? ""}
            onChange={selectAnswer}
            className="gap-2"
          >
            {question.options.map((option, index) => (
              <AriaRadio
                key={option.value}
                value={option.value}
                className={(state) =>
                  cx(
                    "group flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left select-none",
                    "transition-colors duration-150 ease outline-none",
                    state.isSelected
                      ? "border-accent-500 bg-background-secondary-default"
                      : "border-border-button-default bg-background-primary-default",
                    state.isHovered &&
                      !state.isSelected &&
                      "bg-background-primary-hover",
                    state.isFocusVisible && "ring-2 ring-border-focus-ring",
                    state.isDisabled
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer",
                  )
                }
              >
                {(state) => (
                  <>
                    <span
                      aria-hidden
                      className={cx(
                        "flex size-7 shrink-0 items-center justify-center rounded-md border text-caption-1-semibold",
                        state.isSelected
                          ? "border-transparent bg-button-primary text-text-white"
                          : "border-border-button-default bg-background-secondary-default text-text-secondary",
                      )}
                    >
                      {OPTION_KEYS[index]}
                    </span>
                    <span className="text-body-medium text-text-primary">
                      {option.title}
                    </span>
                  </>
                )}
              </AriaRadio>
            ))}
          </RadioGroup>
          <p className="text-caption-1-medium text-text-tertiary">
            Pulsa A, B o C para elegir, y Enter para continuar.
          </p>
          {error ? (
            <p className="text-body-regular text-text-error-primary" role="alert">
              {error}
            </p>
          ) : null}
        </form>
      </ModalBody>
      <ModalFooter>
        <Button
          variant="secondary"
          disabled={pending}
          onClick={() => {
            if (pending) return;
            if (step === 0) close();
            else {
              setError(null);
              setStep((current) => current - 1);
            }
          }}
        >
          {step === 0 ? "Cancelar" : "Atrás"}
        </Button>
        <Button
          type="submit"
          form="finance-quiz"
          disabled={!selected}
          leadingIcon={pending ? ButtonSpinner : undefined}
          aria-busy={pending || undefined}
        >
          {pending ? "Enviando evaluación" : isLast ? "Enviar evaluación" : "Continuar"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
