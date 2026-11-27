import Image from "next/image";
import Link from "next/link";

const Logo = ({ onClick }: { onClick?: () => void }) => (
  <Link
    href="/"
    onClick={onClick}
    aria-label="Al Tharwaneya Property & General Maintenance - Home"
    className="flex shrink-0 items-center justify-center bg-[#1E1B6B] px-6 py-3 xl:w-100"
  >
    <Image
      src="/img/logo.webp"
      alt="Al Tharwaneya Property & General Maintenance"
      width={180}
      height={150}
      priority
      className="h-16 w-auto object-contain xl:h-32"
    />
  </Link>
);

export default Logo;
