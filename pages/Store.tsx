
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Product, StoreSettings, Coupon } from '../types';
import { PattyLogo } from '../components/PattyLogo';
import { PromoBanner } from '../components/PromoBanner';
import { ConsultantSupplierBanner } from '../components/ConsultantSupplierBanner';
import { LOGO_FILENAME, CURRENT_YEAR, STOCK_THRESHOLD } from '../constants';

interface StoreProps {
  products: Product[];
  onAddToCart: (p: Product, quantity: number) => void;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  settings: StoreSettings;
  coupons?: Coupon[];
}

const ProductCard: React.FC<{
  product: Product;
  isWished: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (p: Product, qty: number) => void;
  onOpenDetails: (p: Product) => void;
  triggerToast: (msg: string) => void;
  isPriority?: boolean;
  stockThreshold?: number;
}> = ({ product, isWished, onToggleWishlist, onAddToCart, onOpenDetails, triggerToast, isPriority = false, stockThreshold }) => {
  const [currentImg, setCurrentImg] = useState(product.image);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isHeartBouncing, setIsHeartBouncing] = useState(false);
  const outOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= (stockThreshold ?? STOCK_THRESHOLD);

  const allImages = useMemo(() => [product.image, ...(product.gallery || [])], [product]);
  const currentIndex = allImages.indexOf(currentImg);

  const changeImage = (newImg: string) => {
    if (newImg === currentImg) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentImg(newImg);
      setIsTransitioning(false);
    }, 150);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist(product.id);
    setIsHeartBouncing(true);
    setTimeout(() => setIsHeartBouncing(false), 450);
  };

  const handleCardClick = () => {
    onOpenDetails(product);
  };

  return (
    <div 
      onClick={handleCardClick}
      className="bg-white dark:bg-[#1a0d16] rounded-[32px] p-4 shadow-sm hover:shadow-2xl border-2 border-pink-100 dark:border-pink-900/50 flex flex-col h-full group transition-all duration-300 relative overflow-hidden cursor-pointer select-none"
    >
      {/* Badge de Oferta */}
      {product.onSale && (
        <div className="absolute top-4 left-4 z-20 bg-pink-600 text-white px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg animate-pulse">
           OFERTA 🔥
        </div>
      )}

      {/* Badge de Últimas Unidades */}
      {isLowStock && (
        <div className={`absolute z-20 bg-amber-500 text-white px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg flex items-center gap-1 ${
          product.onSale ? 'top-14 left-4' : 'top-4 left-4'
        }`}>
          <i className="fa-solid fa-fire-flame-curved text-[10px] animate-pulse"></i>
          <span>SÓ {product.stock} {product.stock === 1 ? 'UNIDADE' : 'UNIDADES'}!</span>
        </div>
      )}

      {/* Indicador de Fotos (1/3) */}
      {allImages.length > 1 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-black/40 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[8px] font-black opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {currentIndex + 1} / {allImages.length}
        </div>
      )}

      {/* Área da Imagem */}
      <div className="relative aspect-square rounded-[24px] overflow-hidden mb-4 bg-pink-50/50 dark:bg-pink-950/40">
        <img 
          src={currentImg} 
          alt={product.name} 
          loading={isPriority ? "eager" : "lazy"}
          decoding="async"
          className={`w-full h-full object-cover transition-all duration-300 transform group-hover:scale-105 ${isTransitioning ? 'opacity-40 blur-sm' : 'opacity-100'}`} 
        />
        
        {/* Galeria de Miniaturas (Aparece no Hover) */}
        {allImages.length > 1 && (
          <div className="absolute inset-x-2 bottom-2 flex justify-center gap-1.5 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-out bg-white/60 dark:bg-black/60 backdrop-blur-xl py-2 px-2 rounded-2xl border border-white/50 dark:border-pink-800/40 z-20">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onMouseEnter={() => changeImage(img)}
                onClick={(e) => { e.stopPropagation(); changeImage(img); }}
                className={`w-8 h-8 rounded-lg border-2 transition-all overflow-hidden bg-white shrink-0 ${
                  currentImg === img 
                  ? 'border-pink-600 scale-110 shadow-lg' 
                  : 'border-white/50 hover:border-pink-300 opacity-60 hover:opacity-100'
                }`}
              >
                <img 
                  src={img} 
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover" 
                  alt={`Miniatura ${idx + 1}`} 
                />
              </button>
            ))}
          </div>
        )}

        {/* Botão de Wishlist */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-30">
           <button 
             onClick={handleToggleWishlist} 
             className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg backdrop-blur-md transition-all outline-none ${
               isWished ? 'bg-pink-600 text-white' : 'bg-white/90 dark:bg-[#251020]/90 text-pink-400 hover:text-pink-600'
             } ${isHeartBouncing ? 'animate-heart-pop' : ''}`}
             title="Adicionar aos favoritos"
           >
             <i className={`fa-${isWished ? 'solid' : 'regular'} fa-heart text-sm`}></i>
           </button>
        </div>
        
        {/* Overlay de Esgotado */}
        {outOfStock && (
          <div className="absolute inset-0 bg-white/70 dark:bg-black/70 backdrop-blur-[2px] flex items-center justify-center z-40">
            <span className="bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-xl">Esgotado</span>
          </div>
        )}
      </div>

      {/* Info do Produto */}
      <div className="flex-grow flex flex-col px-1">
        <div className="mb-1.5 flex items-center justify-between gap-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[9px] font-black text-pink-700 dark:text-pink-400 uppercase tracking-[0.15em]">{product.category}</span>
            {product.brand && (
              <>
                <span className="text-pink-300 dark:text-pink-700 text-[8px]">•</span>
                <span className="text-[9px] font-bold text-gray-500 dark:text-pink-300/80 uppercase tracking-[0.10em]">{product.brand}</span>
              </>
            )}
          </div>
          {isLowStock && (
            <span className="text-[8px] font-black text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-300 dark:border-amber-800 uppercase tracking-wider shrink-0 flex items-center gap-1 animate-pulse">
              <i className="fa-solid fa-hourglass-half text-[7px]"></i>
              Últimas!
            </span>
          )}
        </div>
        <h3 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-2 min-h-[2.5rem] mb-2 leading-tight group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
          {product.name}
        </h3>
        
        <div className="mt-auto">
          <div className="flex items-baseline gap-2 mb-3">
            <p className="font-black text-pink-600 dark:text-pink-400 text-xl tracking-tighter">
              R$ {product.price.toFixed(2)}
            </p>
            {product.oldPrice && (
              <p className="text-gray-400 dark:text-pink-300/50 text-[10px] line-through font-bold">
                R$ {product.oldPrice.toFixed(2)}
              </p>
            )}
          </div>
          
          <button 
            onClick={(e) => { 
              e.stopPropagation(); 
              onAddToCart(product, 1); 
              triggerToast('Mimo na sacola! 💖'); 
            }} 
            disabled={outOfStock} 
            className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 disabled:from-gray-300 disabled:to-gray-400 text-white py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[0.15em] shadow-md shadow-pink-600/20 hover:shadow-pink-600/40 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-cart-plus"></i>
            <span>Comprar Agora</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const Store: React.FC<StoreProps> = ({ products, onAddToCart, wishlist, onToggleWishlist, settings, coupons = [] }) => {
  const [filter, setFilter] = useState('Todos');
  const [brandFilter, setBrandFilter] = useState('Todas');
  const [search, setSearch] = useState('');
  const [showToast, setShowToast] = useState<string | null>(null);
  const [detailsProduct, setDetailsProduct] = useState<Product | null>(null);
  const [hideOutOfStock, setHideOutOfStock] = useState<boolean>(() => {
    const saved = localStorage.getItem('patty_hide_out_of_stock');
    if (saved !== null) {
      return saved === 'true';
    }
    return settings.hideOutOfStockByDefault ?? false;
  });
  const productsRef = useRef<HTMLDivElement>(null);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const categories = ['Todos', 'Ofertas', 'Perfume', 'Cosmético', 'Maquiagem', 'Outros'];

  const totalOutOfStock = useMemo(() => {
    return products.filter(p => p.stock <= 0).length;
  }, [products]);

  const brands = useMemo(() => {
    const list = products.map(p => p.brand).filter((b): b is string => !!b && b.trim() !== '');
    return ['Todas', ...Array.from(new Set(list))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Filtrar produtos esgotados se a opção estiver ativada
      if (hideOutOfStock && p.stock <= 0) {
        return false;
      }

      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.brand && p.brand.toLowerCase().includes(search.toLowerCase())) ||
        (p.category && p.category.toLowerCase().includes(search.toLowerCase()));
      
      const matchesCategory = filter === 'Todos' || p.category === filter || (filter === 'Ofertas' && p.onSale);
      const matchesBrand = brandFilter === 'Todas' || p.brand === brandFilter;

      return matchesCategory && matchesBrand && matchesSearch;
    });
  }, [products, filter, brandFilter, search, hideOutOfStock]);

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleVerOfertas = () => {
    setFilter('Ofertas');
    setTimeout(scrollToProducts, 50);
  };

  return (
    <div className="space-y-1 pb-16 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <i className="fa-solid fa-butterfly text-pink-200/20 text-3xl absolute top-[10%] left-[5%] animate-float"></i>
        <i className="fa-solid fa-butterfly text-pink-300/10 text-xl absolute top-[60%] right-[10%] animate-float-slow"></i>
        <i className="fa-solid fa-butterfly text-pink-400/15 text-2xl absolute bottom-[20%] left-[15%] animate-float-delayed"></i>
      </div>

      {showToast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] bg-pink-700 text-white px-8 py-3 rounded-full shadow-2xl font-black text-[10px] uppercase tracking-widest border-2 border-white flex items-center gap-3">
          <i className="fa-solid fa-sparkles"></i> {showToast}
        </div>
      )}

      {/* Banner Promocional Rotativo */}
      <PromoBanner 
        settings={settings} 
        coupons={coupons} 
        products={products} 
        onVerOfertas={handleVerOfertas} 
      />

      {/* Espaço Digital Oficial Natura & Avon - Compre Direto da Fábrica */}
      <div className="pt-2 pb-2">
        <ConsultantSupplierBanner 
          settings={settings} 
          onToast={triggerToast} 
        />
      </div>

      {/* Barra de Busca e Filtros Integrada */}
      <section ref={productsRef} className="space-y-4 pt-1 z-10 relative">
        <div className="bg-white dark:bg-[#1a0d16] rounded-[24px] border-2 border-pink-100 dark:border-pink-900/50 p-3.5 sm:p-4 md:p-5 shadow-sm space-y-3">
          
          {/* Linha Superior: Campo de Busca e Categorias */}
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            {/* Input de Busca */}
            <div className="relative flex-1">
              <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-pink-600 dark:text-pink-400 text-sm pointer-events-none"></i>
              <input 
                type="text" 
                placeholder="Buscar por produto, marca ou categoria... ✨" 
                className="w-full bg-[#fff9fa] dark:bg-[#251020] border-2 border-pink-100 dark:border-pink-900/60 rounded-2xl pl-11 pr-10 py-3 font-semibold text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-pink-300/40 outline-none focus:bg-white dark:focus:bg-[#2b1225] focus:border-pink-500 dark:focus:border-pink-400 focus:ring-4 focus:ring-pink-100 dark:focus:ring-pink-950/40 transition-all text-xs md:text-sm"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button 
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-200 hover:bg-pink-200 dark:hover:bg-pink-800 flex items-center justify-center text-xs transition-colors"
                  title="Limpar busca"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </div>

            {/* Categorias */}
            <div className="flex overflow-x-auto pb-1 lg:pb-0 no-scrollbar gap-1.5 justify-start lg:justify-end shrink-0">
              {categories.map(cat => {
                const isActive = filter === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => { setFilter(cat); setBrandFilter('Todas'); }}
                    className={`px-3.5 sm:px-4 py-2.5 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-1.5 ${
                      isActive 
                        ? 'bg-gradient-to-r from-pink-600 to-pink-700 text-white shadow-md shadow-pink-500/20 scale-[1.02]' 
                        : 'bg-[#fff5f7] dark:bg-pink-950/40 text-gray-700 dark:text-pink-200 hover:text-pink-800 dark:hover:text-white hover:bg-pink-100/70 dark:hover:bg-pink-900/60 border border-pink-100 dark:border-pink-900/60'
                    }`}
                  >
                    {cat === 'Ofertas' && <i className="fa-solid fa-fire text-amber-300 text-xs"></i>}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Linha Inferior: Filtro por Marcas, Ocultar Esgotados e Contador */}
          <div className="pt-2 border-t border-pink-50 dark:border-pink-900/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              {brands.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0 no-scrollbar">
                  <span className="text-[9px] font-black text-pink-700 dark:text-pink-300 uppercase tracking-widest shrink-0 flex items-center gap-1">
                    <i className="fa-solid fa-tag text-[9px]"></i> Marcas:
                  </span>
                  {brands.map(brand => {
                    const isActive = brandFilter === brand;
                    return (
                      <button
                        key={brand}
                        onClick={() => setBrandFilter(brand)}
                        className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                          isActive 
                            ? 'bg-pink-700 dark:bg-pink-600 text-white shadow-sm' 
                            : 'bg-white dark:bg-pink-950/50 text-gray-600 dark:text-pink-200/80 border border-pink-100 dark:border-pink-900/60 hover:border-pink-300 hover:text-pink-800'
                        }`}
                      >
                        {brand}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Botão para Ocultar / Mostrar Produtos em Falta */}
              <button
                type="button"
                onClick={() => {
                  const nextVal = !hideOutOfStock;
                  setHideOutOfStock(nextVal);
                  localStorage.setItem('patty_hide_out_of_stock', String(nextVal));
                  triggerToast(nextVal ? 'Produtos em falta ocultados da vitrine 🙈' : 'Todos os produtos visíveis na vitrine 🌸');
                }}
                className={`px-3 py-1 rounded-lg text-[9px] md:text-[10px] font-black uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-1.5 border select-none ${
                  hideOutOfStock
                    ? 'bg-pink-600 dark:bg-pink-600 text-white border-pink-600 shadow-sm'
                    : 'bg-white dark:bg-pink-950/50 text-gray-700 dark:text-pink-200 border-pink-200 dark:border-pink-900/60 hover:border-pink-400'
                }`}
                title={hideOutOfStock ? 'Clique para exibir produtos esgotados' : 'Clique para ocultar produtos esgotados da vitrine'}
              >
                <i className={`fa-solid ${hideOutOfStock ? 'fa-eye-slash' : 'fa-eye'} text-[10px]`}></i>
                <span>{hideOutOfStock ? 'Ocultar Esgotados: Ativado' : 'Ocultar Esgotados'}</span>
                {totalOutOfStock > 0 && (
                  <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-black ${
                    hideOutOfStock 
                      ? 'bg-white text-pink-700' 
                      : 'bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300'
                  }`}>
                    {totalOutOfStock}
                  </span>
                )}
              </button>
            </div>

            <div className="text-[10px] font-bold text-gray-600 dark:text-pink-200/80 uppercase tracking-wider self-end sm:self-center shrink-0">
              {filteredProducts.length === 1 
                ? '✨ 1 mimo exibido' 
                : `✨ ${filteredProducts.length} mimos exibidos`}
              {hideOutOfStock && totalOutOfStock > 0 && (
                <span className="text-pink-600 dark:text-pink-400 ml-1.5 font-bold">
                  ({totalOutOfStock} em falta ocultos)
                </span>
              )}
            </div>
          </div>

        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-5 pt-1">
          {filteredProducts.map((p, idx) => (
            <ProductCard 
              key={p.id} 
              product={p} 
              isWished={wishlist.includes(p.id)} 
              onToggleWishlist={onToggleWishlist} 
              onAddToCart={onAddToCart} 
              onOpenDetails={setDetailsProduct} 
              triggerToast={triggerToast}
              isPriority={idx < 4} // Os primeiros 4 produtos carregam com prioridade (acima da dobra)
              stockThreshold={settings.stockThreshold}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12 px-4 bg-white dark:bg-[#1a0d16] rounded-[32px] border-2 border-dashed border-pink-200 dark:border-pink-900/60 shadow-sm">
            <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-pink-100 dark:bg-pink-950 flex items-center justify-center text-pink-600 dark:text-pink-300 text-2xl">
              <i className="fa-solid fa-box-open"></i>
            </div>
            <h3 className="text-base font-black text-gray-900 dark:text-white uppercase tracking-tight mb-1">
              Nenhum mimo encontrado
            </h3>
            <p className="text-xs text-gray-500 dark:text-pink-200/70 mb-4 max-w-sm mx-auto">
              {hideOutOfStock && totalOutOfStock > 0 
                ? 'Os produtos dessa busca podem estar em falta no momento e estão ocultos pelo filtro.' 
                : 'Tente buscar por outro termo ou limpar os filtros de categoria.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {hideOutOfStock && totalOutOfStock > 0 && (
                <button 
                  onClick={() => {
                    setHideOutOfStock(false);
                    localStorage.setItem('patty_hide_out_of_stock', 'false');
                    triggerToast('Exibindo produtos em falta 🌸');
                  }} 
                  className="bg-pink-100 hover:bg-pink-200 text-pink-800 dark:bg-pink-950 dark:text-pink-200 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                >
                  Exibir {totalOutOfStock} mimos em falta
                </button>
              )}
              <button 
                onClick={() => { setSearch(''); setFilter('Todos'); setBrandFilter('Todas'); }} 
                className="bg-pink-600 hover:bg-pink-700 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
              >
                Limpar Filtros
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Detalhes do Produto Modal */}
      {detailsProduct && (
        <div 
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300" 
          onClick={() => setDetailsProduct(null)}
        >
          <div 
            className="bg-white dark:bg-[#1a0d16] rounded-[32px] w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col md:flex-row shadow-2xl animate-in zoom-in-95 duration-300 border-4 border-pink-100 dark:border-pink-900/80" 
            onClick={e => e.stopPropagation()}
          >
             <div className="md:w-1/2 h-[260px] md:h-auto relative bg-pink-50/40 dark:bg-pink-950/40 flex flex-col">
                <div className="relative flex-1 w-full h-full min-h-[220px]">
                  <img 
                    src={detailsProduct.image} 
                    alt={detailsProduct.name}
                    className="w-full h-full object-cover" 
                    loading="eager" 
                    decoding="async" 
                  />
                  {detailsProduct.onSale && (
                    <div className="absolute top-4 left-4 bg-pink-600 text-white px-3.5 py-1.5 rounded-full font-black text-[10px] shadow-2xl animate-pulse">
                      OFERTA ESPECIAL 🔥
                    </div>
                  )}
                  <button 
                    onClick={() => setDetailsProduct(null)} 
                    className="absolute top-4 right-4 md:left-4 md:right-auto w-10 h-10 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-md flex items-center justify-center text-gray-800 dark:text-white shadow-xl hover:scale-105 transition-all"
                    title="Fechar modal"
                  >
                    <i className="fa-solid fa-xmark text-sm"></i>
                  </button>
                </div>

                {/* Galeria de Fotos Adicionais no Modal */}
                {detailsProduct.gallery && detailsProduct.gallery.length > 0 && (
                  <div className="p-3 bg-white/60 dark:bg-black/40 backdrop-blur-md border-t border-pink-100 dark:border-pink-900/40 flex items-center gap-2 overflow-x-auto">
                    <button
                      onClick={() => setDetailsProduct(prev => prev ? { ...prev, image: detailsProduct.gallery ? detailsProduct.gallery[0] : prev.image } : null)}
                      className="w-12 h-12 rounded-xl overflow-hidden border-2 border-pink-500 shrink-0"
                    >
                      <img src={detailsProduct.image} className="w-full h-full object-cover" />
                    </button>
                    {detailsProduct.gallery.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setDetailsProduct(prev => prev ? { ...prev, image: img } : null)}
                        className="w-12 h-12 rounded-xl overflow-hidden border border-pink-200 dark:border-pink-800 hover:border-pink-500 shrink-0 opacity-80 hover:opacity-100 transition-all"
                      >
                        <img src={img} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
             </div>

             <div className="md:w-1/2 p-6 md:p-8 overflow-y-auto space-y-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-pink-200 dark:border-pink-800/60">
                        {detailsProduct.category}
                      </span>
                      {detailsProduct.brand && (
                        <span className="bg-pink-700 text-white px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                          {detailsProduct.brand}
                        </span>
                      )}
                    </div>
                    <button 
                      onClick={() => {
                        onToggleWishlist(detailsProduct.id);
                        triggerToast(wishlist.includes(detailsProduct.id) ? 'Removido dos favoritos' : 'Salvo nos favoritos! 💖');
                      }}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                        wishlist.includes(detailsProduct.id) 
                          ? 'bg-pink-600 text-white' 
                          : 'bg-pink-50 dark:bg-pink-950 text-pink-400 hover:text-pink-600'
                      }`}
                    >
                      <i className={`fa-${wishlist.includes(detailsProduct.id) ? 'solid' : 'regular'} fa-heart text-sm`}></i>
                    </button>
                  </div>

                  <div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight leading-tight mb-2">
                      {detailsProduct.name}
                    </h3>
                    <p className="text-gray-600 dark:text-pink-200/90 leading-relaxed font-medium text-sm">
                      {detailsProduct.description}
                    </p>
                  </div>

                  {detailsProduct.size && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-500 dark:text-pink-300">Tamanho/Volume:</span>
                      <span className="text-xs font-black text-gray-900 dark:text-white bg-pink-50 dark:bg-pink-950 px-2.5 py-1 rounded-lg border border-pink-100 dark:border-pink-900/60">
                        {detailsProduct.size}
                      </span>
                    </div>
                  )}

                  {detailsProduct.stock > 0 && detailsProduct.stock <= (settings.stockThreshold ?? STOCK_THRESHOLD) && (
                    <div className="bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex items-center gap-3 text-amber-800 dark:text-amber-300 animate-pulse">
                      <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900 text-amber-600 dark:text-amber-300 rounded-full flex items-center justify-center shrink-0">
                        <i className="fa-solid fa-triangle-exclamation text-lg"></i>
                      </div>
                      <div>
                        <h4 className="font-black text-[11px] uppercase tracking-wider text-amber-900 dark:text-amber-200">
                          Últimas unidades disponíveis!
                        </h4>
                        <p className="text-xs font-bold text-amber-700 dark:text-amber-300 leading-snug">
                          Aproveite! Restam apenas {detailsProduct.stock} {detailsProduct.stock === 1 ? 'unidade' : 'unidades'} desse mimo em estoque.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4 pt-4 border-t border-pink-100 dark:border-pink-900/50">
                  <div className="flex items-center justify-between">
                     <div>
                        <p className="text-[10px] font-black text-gray-500 dark:text-pink-300/70 uppercase tracking-widest mb-0.5">Preço do Mimo</p>
                        <div className="flex items-center gap-2">
                          <p className="text-3xl font-black text-pink-600 dark:text-pink-400">
                            R$ {detailsProduct.price.toFixed(2)}
                          </p>
                          {detailsProduct.oldPrice && (
                            <p className="text-xs text-gray-400 dark:text-pink-300/50 line-through mt-1 font-bold">
                              R$ {detailsProduct.oldPrice.toFixed(2)}
                            </p>
                          )}
                        </div>
                     </div>
                     <div className="text-right">
                        <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                          detailsProduct.stock > 0 
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300' 
                            : 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300'
                        }`}>
                          {detailsProduct.stock > 0 ? 'Em estoque' : 'Esgotado'}
                        </span>
                     </div>
                  </div>

                  <button 
                    onClick={() => { 
                      onAddToCart(detailsProduct, 1); 
                      setDetailsProduct(null); 
                      triggerToast('Mimo na sacola! 💖'); 
                    }} 
                    disabled={detailsProduct.stock <= 0}
                    className="w-full bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 disabled:from-gray-300 disabled:to-gray-400 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-pink-600/30 hover:shadow-pink-600/50 transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3"
                  >
                    <i className="fa-solid fa-shopping-bag text-base"></i>
                    <span>Adicionar à Sacola</span>
                  </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Store;
