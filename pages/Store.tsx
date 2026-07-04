
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Product, StoreSettings } from '../types';
import { PattyLogo } from '../components/PattyLogo';
import { LOGO_FILENAME, CURRENT_YEAR } from '../constants';

interface StoreProps {
  products: Product[];
  onAddToCart: (p: Product, quantity: number) => void;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  settings: StoreSettings;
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
  const isLowStock = product.stock > 0 && product.stock <= (stockThreshold ?? 3);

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
          <span className="text-[9px] font-black text-pink-800 uppercase tracking-[0.15em]">{product.category}</span>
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

const Store: React.FC<StoreProps> = ({ products, onAddToCart, wishlist, onToggleWishlist, settings }) => {
  const [filter, setFilter] = useState('Todos');
  const [search, setSearch] = useState('');
  const [showToast, setShowToast] = useState<string | null>(null);
  const [detailsProduct, setDetailsProduct] = useState<Product | null>(null);
  const productsRef = useRef<HTMLDivElement>(null);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const categories = ['Todos', 'Ofertas', 'Perfume', 'Cosmético', 'Maquiagem', 'Outros'];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      if (filter === 'Ofertas') return p.onSale && matchesSearch;
      return (filter === 'Todos' || p.category === filter) && matchesSearch;
    });
  }, [products, filter, search]);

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

      {/* Banner Promocional */}
      <section className="relative w-full rounded-[40px] overflow-hidden bg-gradient-to-r from-pink-600 to-pink-400 shadow-xl border-4 border-white h-[280px] md:h-[400px] group z-10 mb-0">
        <div 
          className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-40 group-hover:scale-105 transition-transform duration-700"
          style={{ backgroundImage: `url(${settings.bannerImage || 'https://images.unsplash.com/photo-1615900119312-2acd3a71f3aa?auto=format&fit=crop&q=80&w=1200'})` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-pink-900/40 to-transparent"></div>
        
        <div className="relative h-full flex flex-col md:flex-row items-center justify-between px-8 md:px-20 py-10 gap-8">
          <div className="text-center md:text-left space-y-4 max-w-xl">
            <span className="bg-white/20 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-white/30">
              Coleção Especial {CURRENT_YEAR}
            </span>
            <h2 className="text-3xl md:text-6xl font-black text-white tracking-tight leading-none uppercase">
              Mimos <br/><span className="text-pink-100">Imperdíveis</span>
            </h2>
            <p className="text-pink-50 font-bold text-sm md:text-lg max-w-md">
              Os produtos que você ama com descontos que você nunca viu.
            </p>
            <button 
              onClick={handleVerOfertas}
              className="bg-white text-pink-700 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl active:scale-95 transition-all hover:bg-pink-50 flex items-center gap-2 mx-auto md:mx-0"
            >
              <i className="fa-solid fa-fire text-pink-600"></i> Ver Ofertas Agora
            </button>
          </div>
          
          <div className="hidden md:block animate-float-slow">
            {/* Imagem de Banner Principal - Prioridade de carregamento alta (LCP) */}
            {/* Fix: Property 'fetchpriority' was changed to 'fetchPriority' to follow React/TypeScript naming conventions. */}
            <img 
              src="https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=600" 
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-64 h-80 object-cover rounded-[32px] shadow-2xl border-4 border-white/20 rotate-3 group-hover:rotate-0 transition-all duration-500" 
              alt="Destaque de Perfume"
            />
          </div>
        </div>
      </section>

      {/* Hero Section / Branding */}
      <section className="relative overflow-hidden rounded-[24px] bg-white border border-pink-100 py-1 px-4 md:py-2 text-center shadow-sm z-10 -mt-1">
        <div className="relative z-10 flex flex-col items-center max-w-4xl mx-auto">
          <div className="min-h-[60px] md:min-h-[90px] flex items-center justify-center">
            <PattyLogo 
              className="flex flex-col items-center justify-center" 
              imgClassName="w-48 md:w-[420px] h-auto drop-shadow-xl animate-float-slow"
              showText={false}
              customLogo={settings.logo}
            />
          </div>
          <div className="h-0.5 w-10 bg-pink-100 rounded-full my-0.5 opacity-30"></div>
          <p className="text-gray-600 font-bold text-[10px] md:text-sm italic max-w-lg leading-tight">
            "Selecionamos <span className="text-pink-600 font-black">mimos especiais</span> para realçar ainda mais a sua beleza em <span className="text-pink-700 font-black">{CURRENT_YEAR}</span>."
          </p>
        </div>
      </section>

      {/* Busca e Filtros */}
      <section ref={productsRef} className="space-y-2 pt-0 z-10 relative">
        <div className="flex flex-col md:flex-row gap-2 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-pink-700 text-xs"></i>
            <input 
              type="text" 
              placeholder="Busque o seu mimo favorito... ✨" 
              className="w-full bg-white border-2 border-pink-50 rounded-xl pl-10 pr-4 py-3 font-bold text-gray-800 placeholder:text-gray-400 outline-none focus:ring-4 focus:ring-pink-100 focus:border-pink-300 transition-all shadow-sm text-xs"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="flex overflow-x-auto pb-1 w-full md:w-auto no-scrollbar gap-1.5">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-[0.15em] whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  filter === cat 
                  ? 'bg-pink-700 text-white shadow-md' 
                  : 'bg-white text-pink-800 border-2 border-pink-50 hover:border-pink-200'
                }`}
              >
                {cat === 'Ofertas' && <i className="fa-solid fa-fire text-orange-400 text-[10px]"></i>}
                {cat}
              </button>
            ))}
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
                   <span className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-pink-100">{detailsProduct.category}</span>
                   <h3 className="text-2xl font-black text-gray-800 tracking-tight leading-tight">{detailsProduct.name}</h3>
                </div>
                <p className="text-gray-600 leading-relaxed font-bold text-sm">{detailsProduct.description}</p>

                {detailsProduct.stock > 0 && detailsProduct.stock <= (settings.stockThreshold ?? 3) && (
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
