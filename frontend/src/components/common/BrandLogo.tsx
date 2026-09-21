import React from 'react';

interface BrandLogoProps {
  className?: string;
  alt?: string;
  mode?: 'full' | 'mark';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  alt = 'PashuPulse logo',
  mode = 'full',
}) => {
  const src = mode === 'mark' ? '/pashupulse-logo.png' : '/pashupulse-logo.png';

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      draggable={false}
      style={{ display: 'block' }}
    />
  );
};
