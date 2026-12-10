type AppBannerProps = {
  bannerSrc: string
  logoSrc: string
  logoAlt: string
  logoWidth: number
  logoHeight: number
}

export function AppBanner({
  bannerSrc,
  logoSrc,
  logoAlt,
  logoWidth,
  logoHeight,
}: AppBannerProps) {
  return (
    <div
      className="relative h-32 overflow-hidden bg-banner-sky sm:h-44"
      style={{
        backgroundImage: `url("${bannerSrc}")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right center',
        backgroundSize: 'auto 100%',
      }}
    >
      <img
        src={logoSrc}
        alt={logoAlt}
        width={logoWidth}
        height={logoHeight}
        className="absolute top-1/2 left-4 h-auto w-auto max-h-12 max-w-[calc(100%-2rem)] -translate-y-1/2 sm:left-8 sm:max-h-16 sm:max-w-[46%]"
      />
    </div>
  )
}
