interface Props {
  items: string[];
  // Optional separator character drawn between items
  separator?: string;
}

// Pure-CSS infinite marquee. Renders the items twice so the loop is seamless.
export function Marquee({ items, separator = "✦" }: Props) {
  const content = [...items, ...items];
  return (
    <div className="overflow-hidden" aria-hidden="true">
      <div className="marquee flex w-max items-center gap-12 py-1">
        {content.map((item, i) => (
          <div key={i} className="flex shrink-0 items-center gap-12">
            <span className="font-serif text-4xl tracking-tight sm:text-6xl">
              {item}
            </span>
            <span className="text-2xl text-muted-foreground/60 sm:text-4xl">
              {separator}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
