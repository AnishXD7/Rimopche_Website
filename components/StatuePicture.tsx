import type { Picture } from "@/content/statues";

type Props = {
  picture: Picture;
  alt: string;
  sizes: string;
  priority?: boolean;
};

export default function StatuePicture({ picture, alt, sizes, priority }: Props) {
  const set = (ext: string) => picture.widths.map((w) => `${picture.base}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <img
        src={`${picture.base}-${picture.width}.webp`}
        srcSet={set("webp")}
        sizes={sizes}
        width={picture.width}
        height={picture.height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}
