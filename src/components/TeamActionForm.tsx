interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  action?: unknown;
  existingResponsaveis: string[];
  onSubmit: (data: unknown) => void;
}

export function TeamActionForm({ open }: Props) {
  if (!open) return null;
  return <div>TeamActionForm</div>;
}
