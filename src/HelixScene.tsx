import { heroArtwork } from "./artwork";

export function HelixScene() {
  const { dark, lightDesktop, lightMobile, mobileMedia } = heroArtwork;
  return (
    <>
      <img
        className="hero-art"
        data-artwork-theme="dark"
        {...dark}
        loading="lazy"
        fetchPriority="high"
        decoding="async"
        alt=""
      />
      <picture data-artwork-theme="light">
        <source
          media={mobileMedia}
          srcSet={lightMobile.srcSet}
          sizes={lightMobile.sizes}
          width={lightMobile.width}
          height={lightMobile.height}
        />
        <img
          className="hero-art"
          {...lightDesktop}
          loading="lazy"
          fetchPriority="high"
          decoding="async"
          alt=""
        />
      </picture>
    </>
  );
}
