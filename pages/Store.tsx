
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Product, StoreSettings, Coupon } from '../types';
import { PattyLogo } from '../components/PattyLogo';
import { PromoBanner } from '../components/PromoBanner';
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

  return (
    <div className="bg-white rounded-[32px] p-4 shadow-sm border border-pink-50 flex flex-col h-full group hover:shadow-2xl transition-all duration-500 relative overflow-hidden">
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
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-black/20 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[8px] font-black opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {currentIndex + 1} / {allImages.length}
        </div>
      )}

      {/* Área da Imagem */}
      <div className="relative aspect-square rounded-[24px] overflow-hidden mb-4 cursor-pointer bg-pink-50/30" onClick={() => onOpenDetails(product)}>
        <img 
          src={currentImg} 
          alt={product.name} 
          loading={isPriority ? "eager" : "lazy"}
          decoding="async"
          className={`w-full h-full object-cover transition-all duration-300 transform group-hover:scale-105 ${isTransitioning ? 'opacity-40 blur-sm' : 'opacity-100'}`} 
        />
        
        {/* Galeria de Miniaturas (Aparece no Hover) */}
        {allImages.length > 1 && (
          <div className="absolute inset-x-2 bottom-2 flex justify-center gap-1.5 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-out bg-white/40 backdrop-blur-xl py-2 px-2 rounded-2xl border border-white/50 z-20">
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
               isWished ? 'bg-pink-600 text-white' : 'bg-white/80 text-pink-300 hover:text-pink-600'
             } ${isHeartBouncing ? 'animate-heart-pop' : ''}`}
           >
             <i className={`fa-${isWished ? 'solid' : 'regular'} fa-heart text-sm`}></i>
           </button>
        </div>
        
        {/* Overlay de Esgotado */}
        {outOfStock && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-40">
            <span className="bg-gray-800 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-xl">Esgotado</span>
          </div>
        )}
      </div>

      {/* Info do Produto */}
      <div className="flex-grow flex flex-col px-1">
        <div className="mb-1 flex items-center justify-between gap-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[9px] font-black text-pink-800 uppercase tracking-[0.15em]">{product.category}</span>
            {product.brand && (
              <>
                <span className="text-pink-300 text-[8px]">•</span>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.10em]">{product.brand}</span>
              </>
            )}
          </div>
          {isLowStock && (
            <span className="text-[8px] font-black text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200 uppercase tracking-wider shrink-0 flex items-center gap-1 animate-pulse">
              <i className="fa-solid fa-hourglass-half text-[7px]"></i>
              Últimas!
            </span>
          )}
        </div>
        <h3 className="font-bold text-gray-800 text-sm line-clamp-2 min-h-[2.5rem] mb-2 leading-tight group-hover:text-pink-700 transition-colors">{product.name}</h3>
        
        <div className="mt-auto">
          <div className="flex items-baseline gap-2 mb-4">
            <p className="font-black text-pink-700 text-xl tracking-tighter">R$ {product.price.toFixed(2)}</p>
            {product.oldPrice && <p className="text-gray-400 text-[10px] line-through font-bold">R$ {product.oldPrice.toFixed(2)}</p>}
          </div>
          
          <button 
            onClick={(e) => { e.stopPropagation(); onAddToCart(product, 1); triggerToast('Mimo na sacola! 💖'); }} 
            disabled={outOfStock} 
            className="w-full bg-pink-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.15em] shadow-lg shadow-pink-100 hover:bg-pink-700 disabled:bg-gray-200 transition-all active:scale-95 flex items-center justify-center gap-2"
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
  const productsRef = useRef<HTMLDivElement>(null);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const categories = ['Todos', 'Ofertas', 'Perfume', 'Cosmético', 'Maquiagem', 'Outros'];

  const brands = useMemo(() => {
    const list = products.map(p => p.brand).filter((b): b is string => !!b && b.trim() !== '');
    return ['Todas', ...Array.from(new Set(list))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.brand && p.brand.toLowerCase().includes(search.toLowerCase())) ||
        (p.category && p.category.toLowerCase().includes(search.toLowerCase()));
      
      const matchesCategory = filter === 'Todos' || p.category === filter || (filter === 'Ofertas' && p.onSale);
      const matchesBrand = brandFilter === 'Todas' || p.brand === brandFilter;

      return matchesCategory && matchesBrand && matchesSearch;
    });
  }, [products, filter, brandFilter, search]);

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

      {/* Barra de Busca e Filtros Integrada */}
      <section ref={productsRef} className="space-y-4 pt-1 z-10 relative">
        <div className="bg-white rounded-[24px] border border-pink-100 p-3.5 sm:p-4 md:p-5 shadow-sm space-y-3">
          
          {/* Linha Superior: Campo de Busca e Categorias */}
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            {/* Input de Busca */}
            <div className="relative flex-1">
              <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-pink-600 text-sm pointer-events-none"></i>
              <input 
                type="text" 
                placeholder="Buscar por produto, marca ou categoria... ✨" 
                className="w-full bg-[#fff9fa] border-2 border-pink-100 rounded-2xl pl-11 pr-10 py-3 font-semibold text-gray-800 placeholder:text-gray-400 outline-none focus:bg-white focus:border-pink-500 focus:ring-4 focus:ring-pink-100 transition-all text-xs md:text-sm"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button 
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-pink-100 text-pink-700 hover:bg-pink-200 flex items-center justify-center text-xs transition-colors"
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
                        ? 'bg-pink-700 text-white shadow-md shadow-pink-200 scale-[1.02]' 
                        : 'bg-[#fff5f7] text-gray-700 hover:text-pink-800 hover:bg-pink-100/70 border border-pink-100'
                    }`}
                  >
                    {cat === 'Ofertas' && <i className="fa-solid fa-fire text-amber-300 text-xs"></i>}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Linha Inferior: Filtro por Marcas e Contador */}
          <div className="pt-2 border-t border-pink-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            {brands.length > 1 ? (
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 no-scrollbar">
                <span className="text-[9px] font-black text-pink-800 uppercase tracking-widest shrink-0 flex items-center gap-1">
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
                          ? 'bg-pink-900 text-white shadow-sm' 
                          : 'bg-white text-gray-600 border border-pink-100 hover:border-pink-300 hover:text-pink-800'
                      }`}
                    >
                      {brand}
                    </button>
                  );
                })}
              </div>
            ) : <div />}

            <div className="text-[10px] font-bold text-gray-600 uppercase tracking-wider self-end sm:self-center shrink-0">
              {filteredProducts.length === 1 
                ? '✨ 1 mimo disponível' 
                : `✨ ${filteredProducts.length} mimos disponíveis`}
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
          <div className="text-center py-10 bg-white rounded-[32px] border-2 border-dashed border-pink-100">
            <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight mb-2">Nenhum mimo encontrado</h3>
            <button onClick={() => {setSearch(''); setFilter('Todos');}} className="mt-1 text-pink-700 font-black uppercase text-[9px] tracking-widest border-b-2 border-pink-100">Ver tudo</button>
          </div>
        )}
      </section>

      {/* Detalhes do Produto Modal */}
      {detailsProduct && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setDetailsProduct(null)}>
          <div className="bg-white rounded-[32px] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-2xl animate-in zoom-in-95 duration-500 border-4 border-pink-50" onClick={e => e.stopPropagation()}>
             <div className="md:w-1/2 h-[250px] md:h-auto relative bg-pink-50/20">
                <img src={detailsProduct.image} className="w-full h-full object-cover" loading="eager" decoding="async" />
                {detailsProduct.onSale && (
                  <div className="absolute top-6 left-6 bg-pink-600 text-white px-4 py-1.5 rounded-full font-black text-[10px] shadow-2xl animate-bounce">OFERTA ESPECIAL 🔥</div>
                )}
                <button onClick={() => setDetailsProduct(null)} className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-gray-800 shadow-xl md:hidden">
                  <i className="fa-solid fa-chevron-left"></i>
                </button>
             </div>
             <div className="md:w-1/2 p-6 md:p-10 overflow-y-auto space-y-6 flex flex-col justify-center">
                <div className="space-y-1">
                   <div className="flex items-center gap-1.5 flex-wrap">
                     <span className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-pink-100">{detailsProduct.category}</span>
                     {detailsProduct.brand && (
                       <span className="bg-pink-900 text-white px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">{detailsProduct.brand}</span>
                     )}
                   </div>
                   <h3 className="text-2xl font-black text-gray-800 tracking-tight leading-tight">{detailsProduct.name}</h3>
                </div>
                <p className="text-gray-600 leading-relaxed font-bold text-sm">{detailsProduct.description}</p>

                {detailsProduct.stock > 0 && detailsProduct.stock <= (settings.stockThreshold ?? STOCK_THRESHOLD) && (
                  <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex items-center gap-3 text-amber-800 animate-pulse">
                    <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0">
                      <i className="fa-solid fa-triangle-exclamation text-lg"></i>
                    </div>
                    <div>
                      <h4 className="font-black text-[11px] uppercase tracking-wider text-amber-900">Últimas unidades disponíveis!</h4>
                      <p className="text-xs font-bold text-amber-700 leading-snug">Aproveite! Restam apenas {detailsProduct.stock} {detailsProduct.stock === 1 ? 'unidade' : 'unidades'} desse mimo em estoque.</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-pink-50">
                   <div>
                      <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-0.5">Preço do Mimo</p>
                      <div className="flex items-center gap-2">
                        <p className="text-3xl font-black text-pink-700">R$ {detailsProduct.price.toFixed(2)}</p>
                        {detailsProduct.oldPrice && <p className="text-xs text-gray-400 line-through mt-1 font-bold">R$ {detailsProduct.oldPrice.toFixed(2)}</p>}
                      </div>
                   </div>
                </div>
                <button 
                  onClick={() => { onAddToCart(detailsProduct, 1); setDetailsProduct(null); triggerToast('Mimo na sacola! 💖'); }} 
                  disabled={detailsProduct.stock <= 0}
                  className="w-full bg-pink-700 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3"
                >
                  <i className="fa-solid fa-shopping-bag text-sm"></i>
                  <span>Adicionar à Sacola</span>
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Store;
