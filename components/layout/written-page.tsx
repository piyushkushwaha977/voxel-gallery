import { PageShell } from "./page-shell";
import { ENTER, enterStep } from "@/lib/motion";

/** A page of plain text in titled parts: privacy and terms. */
export function WrittenPage({
  eyebrow,
  title,
  lede,
  updated,
  parts,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  /** The day the text last changed, as shown. */
  updated: string;
  parts: { heading: string; body: React.ReactNode }[];
}) {
  return (
    <PageShell>
      <article className="wrap py-section">
        <header className="mb-block grid gap-3">
          <p className={`font-mono text-micro font-medium text-brass uppercase ${ENTER}`} style={enterStep(0)}>
            {eyebrow}
          </p>
          <h1 className={`font-display text-h2 text-balance ${ENTER}`} style={enterStep(1)}>
            {title}
          </h1>
          <p className={`max-w-measure-long text-lede text-ink-2 text-pretty ${ENTER}`} style={enterStep(2)}>
            {lede}
          </p>
          <p className={`text-mini text-ink-3 ${ENTER}`} style={enterStep(3)}>
            Last changed on {updated}
          </p>
        </header>
        {parts.map((part) => (
          <section
            key={part.heading}
            className="grid gap-3 border-t border-line py-8 last:pb-0 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-x-12"
          >
            <h2 className="font-display text-title text-balance">{part.heading}</h2>
            <div className="grid max-w-measure-long gap-4 text-ink-2 text-pretty">{part.body}</div>
          </section>
        ))}
      </article>
    </PageShell>
  );
}

/** A link inside a sentence. */
export const TEXT_LINK =
  "text-ink underline decoration-line-2 underline-offset-4 transition-colors hover:decoration-ink";
