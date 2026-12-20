export function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-caption-1-medium text-text-secondary">{label}</dt>
      <dd className="text-body-regular wrap-break-word text-text-primary">
        {value}
      </dd>
    </div>
  );
}
