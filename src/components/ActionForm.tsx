interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  action?: unknown;
  onSubmit: (data: unknown) => void;
}

export function ActionForm({ open }: Props) {
  if (!open) return null;
  return <div>ActionForm</div>;
}
