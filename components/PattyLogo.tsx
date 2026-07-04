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
  imgClassName = "w-12 h-12",
  showText = true,
  textSize = "text-3xl md:text-5xl",
  textColor = "text-pink-600",
  customLogo
}) => {
  const [imgError, setImgError] = useState(false);
  const logoSrc = customLogo || `./${LOGO_FILENAME}`;

  return (
    <div className={`${className} gap-3 select-none`}>
      <div className={`${imgClassName} flex-shrink-0 flex items-center justify-center relative`}>
        {!imgError && (customLogo || LOGO_FILENAME) ? (
          <img
            src={logoSrc}
            alt="Logo Lojinha da Patty"
            className="w-full h-full object-contain drop-shadow-md"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-pink-500">
            <i className="fa-solid fa-butterfly text-3xl animate-pulse"></i>
          </div>
        )}
      </div>
      {(showText || imgError) && (
        <h1 className={`logo-font font-bold ${textColor} ${textSize} whitespace-nowrap drop-shadow-sm tracking-tight`}>
          Lojinha da Patty
        </h1>
      )}
    </div>
  );
};

export default PattyLogo;
