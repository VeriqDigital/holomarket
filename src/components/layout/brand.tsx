import Link from "next/link";
import Image from "next/image";
export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      href="/"
      className={`brand${footer ? " brand-footer" : ""}`}
      aria-label="Holo Market home"
    >
      <Image
        src="/brand/HoloMarketLogo.webp"
        alt="Holo Market — Cards & Collectibles"
        width={2048}
        height={1024}
        sizes={footer ? "280px" : "(max-width: 600px) 190px, 260px"}
        priority={!footer}
      />
    </Link>
  );
}
