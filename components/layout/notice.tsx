/** A page that is only a message: not found, or something broke. */
export function Notice({
  eyebrow,
  title,
  children,
  actions,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <section className="wrap grid justify-items-start gap-5 py-section">
      <p className="font-mono text-micro font-medium text-brass uppercase">{eyebrow}</p>
      <h1 className="font-display text-h2 text-balance">{title}</h1>
      <p className="max-w-measure text-ink-2 text-pretty">{children}</p>
      <div className="flex flex-wrap gap-3">{actions}</div>
    </section>
  );
}
