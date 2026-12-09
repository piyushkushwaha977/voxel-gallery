import type { Product } from "@/lib/products";
import { formatNumber, formatTime } from "@/lib/format";

/** The print's spec table, shared by the quick-view sheet and the product page. */
export function ProductSpecs({ product }: { product: Product }) {
  const specs: [string, string][] = [
    ["Height", `${product.h} mm`],
    ["Base", product.base],
    ["Material", product.material],
    ["Layer height", `${product.layer.toFixed(2)} mm`],
    ["Layers", formatNumber(product.layers)],
    ["Print time", formatTime(product.mins)],
    ["Material used", product.used],
    ["Finish", product.finish],
    ["Ready in", product.lead],
  ];

  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] border-t border-line">
      {specs.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="flex items-center border-b border-dashed border-line-2 py-3 pr-5 font-mono text-micro text-ink-3 uppercase">
            {term}
          </dt>
          <dd className="border-b border-dashed border-line-2 py-3 text-ui tabular-nums">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
