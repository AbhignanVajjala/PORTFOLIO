export function HelixScene() {
  return (
    <img
      className="hero-art"
      src="/artwork/hero-bioinformatics-dna-1200.webp"
      srcSet="/artwork/hero-bioinformatics-dna-768.webp 768w, /artwork/hero-bioinformatics-dna-1200.webp 1200w, /artwork/hero-bioinformatics-dna-1672.webp 1672w"
      sizes="(max-width: 650px) 570px, (max-width: 1200px) 100vw, 84vw"
      width={1672}
      height={941}
      fetchPriority="high"
      decoding="async"
      alt=""
    />
  );
}
