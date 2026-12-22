/** An admin page's heading block: eyebrow, title, an optional line and action. */
export function AdminTitle({
  eyebrow,
  title,
  lede,
  action,
}: {
  eyebrow: string;
  title: string;
  lede?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-3">
        <p className="font-mono text-micro font-medium text-brass uppercase">{eyebrow}</p>
        <h1 className="font-display text-h2 text-balance">{title}</h1>
        {lede ? <p className="max-w-measure-long text-ink-2 text-pretty">{lede}</p> : null}
      </div>
      {action}
    </div>
  );
}
