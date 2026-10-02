import React, { useState, useEffect, useRef } from 'react';
import { Coupon, Product, StoreSettings } from '../types';
import { DEFAULT_CONSULTANT_LINK } from '../constants';

interface PromoBannerProps {
  settings: StoreSettings;
  coupons?: Coupon[];
  products: Product[];
  onVerOfertas: () => void;
}

export const PromoBanner: React.FC<PromoBannerProps> = ({
  settings,
  coupons = [],
  products,
  onVerOfertas,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const consultantLink = settings.consultantLink || DEFAULT_CONSULTANT_LINK;

  // Filtrar cupons válidos
  const activeCoupons = coupons.filter(c => c.code);

  // Verificar se há produtos em oferta
  const onSaleProductsCount = products.filter(p => p.onSale).length;

  // Montar os slides dinamicamente
  const slides = [
    // Slide 1: Banner Principal / Boas-vindas
    {
      id: 'welcome',
      badge: 'Coleção Exclusiva ✨',
      title: 'Mimos Imperdíveis',
      subtitle: 'Os produtos que você ama com todo carinho e afeto que você merece.',
      buttonText: 'Ver Ofertas Agora',
      buttonIcon: 'fa-solid fa-fire',
      onClick: onVerOfertas,
      bgImage: settings.bannerImage || 'https://images.unsplash.com/photo-1615900119312-2acd3a71f3aa?auto=format&fit=crop&q=80&w=1200',
      gradient: 'from-pink-600 to-pink-400',
    },
    // Slide 2: Espaço Digital Natura & Avon (Compre Direto do Fornecedor)
    {
      id: 'consultant',
      badge: 'Espaço Digital Oficial 🌿',
      title: 'Natura & Avon de Fábrica',
      subtitle: 'Peça produtos direto do fornecedor com entrega em todo o Brasil na sua casa!',
      buttonText: 'Comprar no Link Oficial',
      buttonIcon: 'fa-solid fa-arrow-up-right-from-square',
      onClick: () => window.open(consultantLink, '_blank', 'noopener,noreferrer'),
      bgImage: 'https://image.hello.natura.com/lib/fe3711717164047a771772/m/1/Desk-Tab-Showcase-Vendidos-Perfumaria-V1.jpg',
      gradient: 'from-amber-600 via-orange-500 to-pink-600',
    },
    // Slide 3: Cupons de Desconto (Se houver)
    ...(activeCoupons.length > 0 ? [{
      id: 'coupon',
      badge: 'Economize Agora 💖',
      title: 'Cupons de Desconto',
      subtitle: `Use nossos cupons e garanta descontos especiais na sua sacola de mimos!`,
      isCouponSlide: true,
      bgImage: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&q=80&w=1200',
      gradient: 'from-purple-600 to-pink-500',
    }] : []),
    // Slide 4: Promoção de Frete (Se configurado de forma atrativa)
    {
      id: 'shipping',
      badge: 'Entrega Especial 🚚',
      title: settings.shippingType === 'free' 
        ? 'Frete Grátis para Você' 
        : (settings.shippingType === 'free_threshold' 
          ? 'Frete Grátis' 
          : 'Frete Fixo Reduzido'),
      subtitle: settings.shippingType === 'free'
        ? 'Aproveite! Frete 100% grátis em todos os pedidos do site por tempo limitado.'
        : (settings.shippingType === 'free_threshold'
          ? `Garanta Frete Grátis nas compras acima de R$ ${(settings.shippingFreeThreshold || 150).toFixed(2)}.`
          : `Entregamos com amor em sua casa com taxa fixa de apenas R$ ${(settings.shippingFixedValue || 15).toFixed(2)}.`),
      buttonText: 'Aproveitar Benefício',
      buttonIcon: 'fa-solid fa-truck-fast',
      onClick: onVerOfertas,
      bgImage: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&q=80&w=1200',
      gradient: 'from-rose-500 to-pink-400',
    },
    // Slide 5: Ofertas / Promoções Ativas (Se houver produtos em oferta)
    ...(onSaleProductsCount > 0 ? [{
      id: 'sales',
      badge: 'Ofertas Ativas 🔥',
      title: `${onSaleProductsCount} Mimos em Promoção`,
      subtitle: 'Confira a nossa seleção exclusiva de produtos com preços especiais reduzidos!',
      buttonText: 'Ver Mimos Remarcados',
      buttonIcon: 'fa-solid fa-percent',
      onClick: onVerOfertas,
      bgImage: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=1200',
      gradient: 'from-amber-500 to-pink-500',
    }] : []),
  ];

  // Iniciar e gerenciar autoplay rotação
  const startTimer = () => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 6000); // 6 segundos por slide
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  useEffect(() => {
    startTimer();
    return () => stopTimer();
  }, [slides.length]);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide(prev => (prev + 1) % slides.length);
    startTimer();
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);
    startTimer();
  };

  const handleCopyCoupon = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCoupon(code);
    setTimeout(() => {
      setCopiedCoupon(null);
    }, 2500);
  };

  return (
    <div 
      className="relative w-full rounded-[28px] md:rounded-[32px] overflow-hidden shadow-md border-2 border-pink-100 h-[210px] sm:h-[240px] md:h-[270px] group z-10 select-none bg-pink-50 mb-3"
      onMouseEnter={stopTimer}
      onMouseLeave={startTimer}
    >
      {/* Slides wrapper com transições */}
      {slides.map((slide, idx) => {
        const isActive = idx === currentSlide;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-700 ease-in-out flex flex-col justify-center ${
              isActive 
                ? 'opacity-100 pointer-events-auto scale-100 z-10' 
                : 'opacity-0 pointer-events-none scale-105 z-0'
            }`}
          >
            {/* Imagem de Fundo com Mix-blend */}
            <div 
              className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-25 transition-transform duration-[6000ms] ease-out"
              style={{ 
                backgroundImage: `url(${slide.bgImage})`,
                transform: isActive ? 'scale(1.06)' : 'scale(1.0)'
              }}
            ></div>
            
            {/* Gradiente de Cor Base do Slide */}
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient} opacity-95 -z-10`}></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>

            {/* Conteúdo do Slide */}
            <div className="relative h-full flex flex-col md:flex-row items-center justify-between px-6 md:px-12 py-4 gap-3 md:gap-8 text-white">
              <div className="text-center md:text-left space-y-2 md:space-y-2.5 max-w-xl flex-1 flex flex-col justify-center h-full">
                <div>
                  <span className="bg-white/20 backdrop-blur-md text-white px-3.5 py-1 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] border border-white/30 inline-block shadow-sm">
                    {slide.badge}
                  </span>
                </div>
                
                <h2 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight leading-tight uppercase">
                  {slide.title}
                </h2>
                
                <p className="text-pink-50 font-medium text-xs md:text-sm max-w-md line-clamp-2 leading-snug">
                  {slide.subtitle}
                </p>

                {/* Renderização condicional especial para o Slide de Cupons */}
                {slide.isCouponSlide ? (
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-1">
                    {activeCoupons.slice(0, 3).map(coupon => {
                      const discountText = coupon.type === 'percentage' 
                        ? `${(coupon.value * 100).toFixed(0)}% OFF` 
                        : `R$ ${coupon.value.toFixed(0)} OFF`;

                      return (
                        <div 
                          key={coupon.id}
                          onClick={(e) => handleCopyCoupon(coupon.code, e)}
                          title="Clique para copiar o cupom"
                          className="bg-white/15 backdrop-blur-md hover:bg-white/25 transition-all border border-dashed border-white/40 px-3 py-1.5 rounded-xl flex items-center gap-2 cursor-pointer group/coupon relative overflow-hidden"
                        >
                          <div className="text-left">
                            <span className="text-[8px] text-pink-200 uppercase tracking-wider block font-bold">
                              {coupon.label || 'CUPOM'}
                            </span>
                            <span className="font-black text-xs tracking-tight text-white block">
                              {coupon.code}
                            </span>
                          </div>
                          <div className="bg-white text-pink-700 px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0">
                            <span>{discountText}</span>
                            <i className="fa-regular fa-copy text-[9px]"></i>
                          </div>

                          {/* Feedback Visual de Copiado */}
                          {copiedCoupon === coupon.code && (
                            <div className="absolute inset-0 bg-pink-700 flex items-center justify-center font-black text-[8px] uppercase tracking-widest text-white transition-all duration-300">
                              <i className="fa-solid fa-check text-xs mr-1"></i> Copiado!
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  slide.buttonText && (
                    <div className="pt-1">
                      <button 
                        onClick={slide.onClick}
                        className="bg-white text-pink-700 hover:text-pink-800 px-5 py-2.5 md:px-6 md:py-2.5 rounded-xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-md active:scale-95 transition-all hover:bg-pink-50 flex items-center gap-2 mx-auto md:mx-0 border border-white"
                      >
                        {slide.buttonIcon && <i className={slide.buttonIcon}></i>} 
                        <span>{slide.buttonText}</span>
                      </button>
                    </div>
                  )
                )}
              </div>

              {/* Decoração ou imagem ilustrativa para Desktop */}
              <div className="hidden md:block shrink-0 relative w-36 lg:w-44 animate-float-slow">
                <div className="absolute -inset-3 bg-white/10 blur-2xl rounded-full"></div>
                <img 
                  src={
                    slide.id === 'welcome' 
                      ? 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=600'
                      : slide.id === 'coupon' 
                        ? 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&q=80&w=600'
                        : slide.id === 'shipping'
                          ? 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&q=80&w=600'
                          : 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=600'
                  } 
                  loading="eager"
                  className="w-36 h-48 lg:w-44 lg:h-52 object-cover rounded-2xl shadow-xl border-2 border-white/40 rotate-2 group-hover:rotate-0 transition-all duration-500 ease-out" 
                  alt="Destaque de Banner"
                />
              </div>
            </div>
          </div>
        );
      })}

      {/* Botões de Navegação Manual (Exibidos apenas no Hover em telas desktop) */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/20 backdrop-blur-md hover:bg-white text-white hover:text-pink-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 shadow-lg"
        aria-label="Slide anterior"
      >
        <i className="fa-solid fa-chevron-left text-sm"></i>
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/20 backdrop-blur-md hover:bg-white text-white hover:text-pink-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 shadow-lg"
        aria-label="Próximo slide"
      >
        <i className="fa-solid fa-chevron-right text-sm"></i>
      </button>

      {/* Indicadores de Slide (Bolinhas) no Rodapé do Banner */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => { setCurrentSlide(idx); startTimer(); }}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === currentSlide 
                ? 'w-6 bg-white shadow-md' 
                : 'w-2 bg-white/50 hover:bg-white/80'
            }`}
            aria-label={`Ir para slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
