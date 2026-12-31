type SectionHeadingProps = {
  id: string;
  eyebrow?: string;
  title: string;
  description: string;
  align?: "left" | "center";
  dark?: boolean;
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "left",
  dark = false,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow ? (
        <p
          className={`mb-4 inline-flex items-center gap-2 text-sm font-semibold tracking-[0.12em] uppercase ${
            dark ? "text-brand-100" : "text-brand-700"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-px w-6 ${dark ? "bg-brand-100/60" : "bg-brand-600/50"}`}
          />
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className={`font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12] ${
          dark ? "text-white" : "text-ink"
        }`}
      >
        {title}
      </h2>
      <p
        className={`mt-4 text-base leading-relaxed sm:text-lg ${
          dark ? "text-brand-100/90" : "text-muted"
        } ${centered ? "mx-auto" : ""}`}
      >
        {description}
      </p>
    </div>
  );
}
