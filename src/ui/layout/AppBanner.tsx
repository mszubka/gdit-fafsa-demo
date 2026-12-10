type AppBannerProps = {
  leftSrc: string
  midSrc: string
  rightSrc: string
  logoSrc: string
  logoAlt: string
  logoWidth: number
  logoHeight: number
}

export function AppBanner({
  leftSrc,
  midSrc,
  rightSrc,
  logoSrc,
  logoAlt,
  logoWidth,
  logoHeight,
}: AppBannerProps) {
  return (
    <div className="relative h-32 overflow-hidden bg-banner-sky sm:h-44">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: `url("${midSrc}")`,
          backgroundRepeat: 'repeat-x',
          backgroundPosition: 'left center',
          backgroundSize: 'auto 100%',
        }}
      />
      <img
        src={leftSrc}
        alt=""
        className="pointer-events-none absolute top-0 left-0 h-full w-auto max-w-none [@media(max-width:746px)]:hidden"
      />
      <img
        src={rightSrc}
        alt=""
        className="pointer-events-none absolute top-0 right-0 h-full w-auto max-w-none [@media(max-width:600px)]:hidden"
      />
      <img
        src={logoSrc}
        alt={logoAlt}
        width={logoWidth}
        height={logoHeight}
        className="absolute top-1/2 left-4 z-10 h-auto w-auto max-h-12 max-w-[calc(100%-2rem)] -translate-y-1/2 sm:left-8 sm:max-h-16 sm:max-w-[46%]"
      />
    </div>
  )
}
