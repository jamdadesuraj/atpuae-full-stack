interface TitleTypes {
  title: string;
  colorTitle: string;
  subtitle: string;
  watermark: string;
  titleClassName?: string;
  colorTitleClassName?: string;
  subtitleClassName?: string;
  watermarkClassName?: string;
}

const Title = ({
  title,
  colorTitle,
  subtitle,
  watermark,
  titleClassName = "text-[#1E1B6B]",
  colorTitleClassName = "text-[#FFD700]",
  subtitleClassName = "text-[#111]/65",
  watermarkClassName = "text-[#FFD700]/15",
}: TitleTypes) => (
  <div className="relative mx-auto mb-10 max-w-4xl px-4 text-center">
    {/* Watermark */}
    <h5
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 -top-2 select-none text-4xl font-extrabold uppercase tracking-widest sm:-top-6 sm:text-6xl lg:text-7xl ${watermarkClassName}`}
    >
      {watermark}
    </h5>

    {/* Heading */}
    <h2
      className={`relative text-2xl font-extrabold leading-tight sm:text-3xl lg:text-6xl ${titleClassName}`}
    >
      {title} <span className={colorTitleClassName}>{colorTitle}</span>
    </h2>

    {/* Divider: blue + gold */}
    <div className="mx-auto my-4 flex h-1 w-20 overflow-hidden rounded-full">
      <span className="w-2/3 bg-[#1E1B6B]" />
      <span className="w-1/3 bg-[#FFD700]" />
    </div>

    {/* Subtitle */}
    <p
      className={`relative mx-auto max-w-2xl text-sm leading-7 sm:text-base ${subtitleClassName}`}
    >
      {subtitle}
    </p>
  </div>
);

export default Title;
