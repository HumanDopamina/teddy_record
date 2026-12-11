import Link from "next/link";

export function SectionHeading({
  title,
  description,
  href,
  linkLabel = "Ver todo",
}: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-3 border-b-2 border-foreground pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">{title}</h2>
        {description ? (
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="text-sm font-bold uppercase tracking-wide underline decoration-accent decoration-4 underline-offset-4"
        >
          {linkLabel} →
        </Link>
      ) : null}
    </div>
  );
}
