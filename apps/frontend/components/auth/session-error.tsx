import { Button } from "@/components/base/buttons/button";

export function SessionError({
  message,
  onRetry,
  onLogout,
}: {
  message: string;
  onRetry: () => void;
  onLogout: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-4"
    >
      <p className="text-body-regular text-text-error-primary">{message}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="small" onClick={onRetry}>
          Reintentar
        </Button>
        <Button variant="secondary" size="small" onClick={onLogout}>
          Usar otra cuenta
        </Button>
      </div>
    </div>
  );
}
