const DEFAULT_BG = "/img/banner/bg10.avif";

type BreadcrumbProps = {
  /** Page title (shown as the main heading) */
  title?: string;
  /** Short line under the title */
  subtitle?: string;
  /** Background image. If set, it is shown and the video is ignored. */
  image?: string;
  /** Background video. Used only when no image is passed. */
  video?: string;
  /** Optional still frame shown while the video loads */
  poster?: string;
};

const Breadcrumb = ({
  title,
  subtitle,
  image,
  video,
  poster,
}: BreadcrumbProps) => {
  // image wins; otherwise video; otherwise the default image
  const showVideo = !image && Boolean(video);
  const bgImage = image ?? DEFAULT_BG;

  return (
    <section className="relative isolate flex min-h-56 items-center justify-center overflow-hidden bg-[#080d09] px-4 py-12 text-center text-white sm:min-h-72 sm:py-14 md:min-h-80 md:py-16 lg:min-h-96 lg:py-20 xl:min-h-110">
      {/* Background: image or video */}
      {showVideo ? (
        <video
          aria-hidden="true"
          className="absolute inset-0 -z-30 h-full w-full object-cover object-center"
          src={video}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-30 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${bgImage}')` }}
        />
      )}

      {/* Dark overlay so the text stays readable on any image or video */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-black/20" />

      {/* Top Center Gold Glow (always matches the section height) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_100%_90%_at_50%_0%,rgba(217,164,65,0.30),rgba(217,164,65,0.10)_45%,transparent_75%)] sm:bg-[radial-gradient(ellipse_80%_85%_at_50%_0%,rgba(217,164,65,0.30),rgba(217,164,65,0.10)_45%,transparent_75%)] lg:bg-[radial-gradient(ellipse_55%_80%_at_50%_0%,rgba(217,164,65,0.30),rgba(217,164,65,0.10)_45%,transparent_75%)]"
      />

      {/* Content */}
      {(title || subtitle) && (
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
          {title && (
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              {title}
            </h1>
          )}

          {title && subtitle && (
            <span
              aria-hidden="true"
              className="mt-4 block h-0.5 w-14 rounded-full bg-[#D9A441]"
            />
          )}

          {subtitle && (
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default Breadcrumb;
