import React, { useState } from 'react';
import { LOGO_FILENAME } from '../constants';

interface PattyLogoProps {
  className?: string;
  imgClassName?: string;
  showText?: boolean;
  textSize?: string;
  textColor?: string;
  customLogo?: string;
}

export const PattyLogo: React.FC<PattyLogoProps> = ({
  className = "flex items-center",
  imgClassName = "h-20 md:h-24 lg:h-28 w-auto min-w-[80px] max-w-[280px]",
  showText = true,
  textSize = "text-3xl sm:text-4xl lg:text-[44px]",
  textColor = "text-pink-600",
  customLogo
}) => {
  const [imgError, setImgError] = useState(false);
  const logoSrc = customLogo || `./${LOGO_FILENAME}`;

  return (
    <div className={`${className} gap-3 sm:gap-5 select-none items-center`}>
      <div className={`patty-logo-badge relative flex-shrink-0 flex items-center justify-center bg-white p-2.5 md:p-3.5 rounded-2xl md:rounded-[28px] border-2 border-pink-100 shadow-md transition-all duration-300 hover:shadow-xl hover:border-pink-300 hover:scale-105 ${imgClassName}`}>
        {!imgError && (customLogo || LOGO_FILENAME) ? (
          <img
            src={logoSrc}
            alt="Logo Lojinha da Patty"
            className="h-full w-auto max-h-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
            style={{ imageRendering: '-webkit-optimize-contrast' }}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="h-full w-14 flex items-center justify-center text-pink-500">
            <i className="fa-solid fa-butterfly text-4xl animate-pulse"></i>
          </div>
        )}
      </div>
      {(showText || imgError) && (
        <h1 className={`logo-font font-bold ${textColor} ${textSize} whitespace-nowrap drop-shadow-sm tracking-tight leading-none`}>
          Lojinha da Patty
        </h1>
      )}
    </div>
  );
};

export default PattyLogo;

