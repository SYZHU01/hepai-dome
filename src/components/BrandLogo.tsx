import clientLogoUrl from '../assets/hepai-logo.png';
import adminLogoUrl from '../assets/hepai-admin-logo.png';

interface BrandLogoProps {
  className?: string;
  alt?: string;
  variant?: 'client' | 'admin';
}

export default function BrandLogo({
  className = 'h-9 w-9',
  alt = '和·拍 Logo',
  variant = 'client',
}: BrandLogoProps) {
  const logoUrl = variant === 'admin' ? adminLogoUrl : clientLogoUrl;

  return (
    <img
      src={logoUrl}
      alt={alt}
      className={`aspect-square shrink-0 object-contain ${className}`}
      draggable={false}
    />
  );
}
