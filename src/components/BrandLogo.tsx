import React, { useState } from 'react';

interface BrandLogoProps {
  size?: number;
  style?: React.CSSProperties;
  className?: string;
  imageSrc?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 28,
  style,
  className,
  imageSrc = '/logo.png'
}) => {
  const [imgError, setImgError] = useState(false);

  // If an official logo image file is provided and loads successfully, display it
  if (imageSrc && !imgError) {
    return (
      <img
        src={imageSrc}
        alt="Logo"
        onError={() => setImgError(true)}
        className={className}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          borderRadius: '50%',
          flexShrink: 0,
          ...style
        }}
      />
    );
  }

  // Fallback SVG representation
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 500 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        borderRadius: '50%',
        flexShrink: 0,
        boxShadow: '0 2px 8px rgba(109, 26, 242, 0.35)',
        ...style
      }}
    >
      {/* Background circle in brand purple #6d1af2 */}
      <circle cx="250" cy="250" r="250" fill="#6d1af2" />

      {/* Main geometric logo mark */}
      <g transform="rotate(45 250 250)">
        <rect
          x="252"
          y="125"
          width="130"
          height="52"
          rx="26"
          fill="#ffffff"
        />
        <path
          d="M 152 125 H 215 C 232 125 244 137 244 153 V 222 C 244 246 264 266 288 266 H 344 C 360 266 372 278 372 294 V 308 C 372 324 360 336 344 336 H 232 C 173 336 125 288 125 229 V 152 C 125 137 137 125 152 125 Z"
          fill="#ffffff"
        />
      </g>
    </svg>
  );
};

export default BrandLogo;
