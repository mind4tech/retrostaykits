import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  showIcon = true
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12'
  };

  const textSizes = {
    sm: 'text-xl tracking-wider',
    md: 'text-2xl sm:text-3xl tracking-wider',
    lg: 'text-3xl sm:text-4xl tracking-wider'
  };

  return (
    <div className={`inline-flex items-center gap-2.5 font-display select-none ${className}`}>
      {showIcon && (
        <div className={`relative flex items-center justify-center shrink-0 ${iconSizes[size]} transition-transform group-hover:scale-105`}>
          <img
            src="/assets/aistudio/joystick_clean.png"
            alt="RetroStay Joystick"
            className="w-full h-full object-contain filter drop-shadow-[0_0_10px_rgba(255,122,0,0.55)]"
          />
        </div>
      )}
      <span className={`inline-flex items-center leading-none ${textSizes[size]}`}>
        <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">RETRO</span>
        <span className="text-[#FF7A00] drop-shadow-[0_0_12px_rgba(255,122,0,0.6)]">STAY</span>
      </span>
    </div>
  );
};
