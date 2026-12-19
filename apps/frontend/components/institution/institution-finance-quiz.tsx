"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";

const QUESTIONS = [
  {
    id: "separate-funds",
    prompt: "¿Cómo deben manejarse las donaciones de una campaña?",
    answer: "separate",
    options: [
      {
        value: "mix",
        title: "Mezclarlas con los gastos diarios de la institución",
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
    answer: "evidence",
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
    answer: "milestone",
    options: [
      {
        value: "anytime",
        title: "Cuando la institución lo necesite, sin reportar avance",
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
  onPassed: () => void;
}

export function InstitutionFinanceQuiz({
  isOpen,
  onOpenChange,
  onPassed,
}: InstitutionFinanceQuizProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);
  const allAnswered = QUESTIONS.every((question) => answers[question.id]);

  function close() {
    onOpenChange(false);
    setAnswers({});
    setFailed(false);
  }

  function handleSubmit() {
    const passed = QUESTIONS.every(
      (question) => answers[question.id] === question.answer,
    );
    if (!passed) {
      setFailed(true);
      return;
    }
    onPassed();
    close();
  }

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <ModalHeader
        title="Evaluación de finanzas y fondos"
        description="Tres preguntas. Hay que acertarlas todas para seguir con el fortalecimiento."
      />
      <ModalBody>
        <form
          id="finance-quiz"
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          {QUESTIONS.map((question, index) => (
            <fieldset
              key={question.id}
              className="flex flex-col gap-3 rounded-2xl border border-border-button-default p-4"
            >
              <legend className="px-1 text-body-medium text-text-primary">
                {index + 1}. {question.prompt}
              </legend>
              <RadioGroup
                aria-label={question.prompt}
                name={question.id}
                isRequired
                value={answers[question.id] ?? ""}
                onChange={(value) => {
                  setFailed(false);
                  setAnswers((current) => ({ ...current, [question.id]: value }));
                }}
              >
                {question.options.map((option) => (
                  <Radio key={option.value} value={option.value}>
                    {option.title}
                  </Radio>
                ))}
              </RadioGroup>
            </fieldset>
          ))}
          {failed ? (
            <p className="text-body-regular text-text-secondary" role="alert">
              Revisa las respuestas. La aprobación exige acertar las tres
              preguntas sobre manejo de fondos.
            </p>
          ) : null}
        </form>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={close}>
          Cancelar
        </Button>
        <Button type="submit" form="finance-quiz" disabled={!allAnswered}>
          Enviar evaluación
        </Button>
      </ModalFooter>
    </Modal>
  );
}
