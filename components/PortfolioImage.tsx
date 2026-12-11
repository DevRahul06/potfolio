import Image, { type ImageProps } from "next/image";

type PortfolioImageProps = Omit<ImageProps, "width" | "height" | "unoptimized">;

export function PortfolioImage({ alt, ...props }: PortfolioImageProps) {
  return <Image {...props} alt={alt} width={1600} height={900} unoptimized />;
}
