
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Product, Client, CartItem, Order, StoreSettings, Coupon } from './types';
import { INITIAL_PRODUCTS, INITIAL_CLIENTS, WHATSAPP_NUMBER, ADMIN_PASSWORD, LOGO_FILENAME, CURRENT_YEAR, STOCK_THRESHOLD } from './constants';
import { PattyLogo } from './components/PattyLogo';
import Store from './pages/Store';
import Dashboard from './pages/Dashboard';
import Cart from './pages/Cart';
import Orders from './pages/Orders';

// Modal de Confirmação Personalizado
const ConfirmModal: React.FC<{
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-pink-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-[32px] w-full max-w-sm p-8 shadow-2xl border-4 border-pink-50 animate-in zoom-in-95 duration-300 text-center">
        <div className="w-16 h-16 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
          <i className="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h3 className="text-xl font-black text-gray-800 mb-2 uppercase tracking-tight">{title}</h3>
        <p className="text-gray-500 text-sm font-bold mb-8 leading-relaxed">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-4 rounded-2xl bg-gray-100 text-gray-500 font-black text-[10px] uppercase tracking-widest hover:bg-gray-200 transition-all">
            Cancelar
          </button>
          <button onClick={() => { onConfirm(); onCancel(); }} className="flex-1 py-4 rounded-2xl bg-red-500 text-white font-black text-[10px] uppercase tracking-widest shadow-lg shadow-red-100 hover:bg-red-600 transition-all">
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
};

// PattyLogo is now imported from './components/PattyLogo' to prevent circular dependencies

const AdminLogin: React.FC<{ onLogin: (pw: string) => boolean; whatsapp: string }> = ({ onLogin, whatsapp }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onLogin(password);
    if (!success) {
      setError(true);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      setPassword('');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 md:py-20 animate-in fade-in zoom-in-95 duration-500">
      <div className={`bg-white p-8 md:p-12 rounded-[40px] shadow-2xl border border-pink-100 w-full max-w-md text-center relative transition-transform ${isShaking ? 'animate-shake' : ''}`}>
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-pink-600 rounded-3xl rotate-12 flex items-center justify-center text-white text-3xl shadow-xl shadow-pink-200">
          <i className="fa-solid fa-lock"></i>
        </div>
        <div className="mt-10 mb-8">
          <h2 className="text-2xl font-black text-gray-800 mb-2">Painel Administrativo</h2>
          <p className="text-gray-600 text-sm font-medium">Acesso exclusivo para a Patty.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative">
            <i className="fa-solid fa-key absolute left-5 top-1/2 -translate-y-1/2 text-pink-600"></i>
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Sua senha secreta..."
              className="w-full pl-14 pr-12 py-4 rounded-2xl border-2 bg-pink-50/30 border-pink-100 text-gray-900 font-bold focus:ring-4 focus:ring-pink-100 focus:border-pink-400 outline-none transition-all placeholder:text-pink-300 custom-password-mask"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(false);
              }}
              autoComplete="off"
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-pink-400 hover:text-pink-700 transition-colors"
            >
              <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
            </button>
          </div>
          <button 
            type="submit"
            className="w-full bg-pink-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-pink-700 shadow-xl shadow-pink-100 transition-all active:scale-95 flex items-center justify-center space-x-2"
          >
            <span>Entrar no Painel</span>
            <i className="fa-solid fa-chevron-right text-[10px]"></i>
          </button>
        </form>
      </div>
      <Link to="/" className="mt-8 flex items-center space-x-2 text-pink-700 font-black text-xs uppercase tracking-widest hover:text-pink-900 transition-all hover:-translate-x-1">
        <i className="fa-solid fa-arrow-left"></i> 
        <span>Voltar para a Vitrine</span>
      </Link>
    </div>
  );
};

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('patty_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('patty_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const saved = localStorage.getItem('patty_coupons');
    return saved ? JSON.parse(saved) : [
      { id: '1', code: 'PATTY10', type: 'percentage', value: 0.10, label: '10% OFF', description: 'Boas-vindas!' }
    ];
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('patty_settings');
    const parsed = saved ? JSON.parse(saved) : null;
    return parsed ? {
      ...parsed,
      shippingType: parsed.shippingType || 'free',
      shippingFixedValue: parsed.shippingFixedValue !== undefined ? parsed.shippingFixedValue : 15,
      shippingFreeThreshold: parsed.shippingFreeThreshold !== undefined ? parsed.shippingFreeThreshold : 150,
    } : {
      whatsapp: WHATSAPP_NUMBER,
      instagram: '#',
      facebook: '#',
      tiktok: '#',
      storeName: 'Lojinha da Patty',
      logo: '',
      stockThreshold: STOCK_THRESHOLD,
      enableNotifications: false,
      shippingType: 'free',
      shippingFixedValue: 15,
      shippingFreeThreshold: 150,
    };
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('patty_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('patty_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('patty_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('patty_admin_auth') === 'true';
  });

  // Estado para o Modal de Confirmação Global
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartBouncing, setIsCartBouncing] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);
  
  const prevCartTotal = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const openConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmState({ isOpen: true, title, message, onConfirm });
  };

  useEffect(() => {
    localStorage.setItem('patty_products', JSON.stringify(products));
    localStorage.setItem('patty_clients', JSON.stringify(clients));
    localStorage.setItem('patty_settings', JSON.stringify(settings));
    localStorage.setItem('patty_orders', JSON.stringify(orders));
    localStorage.setItem('patty_cart', JSON.stringify(cart));
    localStorage.setItem('patty_wishlist', JSON.stringify(wishlist));
    localStorage.setItem('patty_coupons', JSON.stringify(coupons));
  }, [products, clients, settings, orders, cart, wishlist, coupons]);

  useEffect(() => {
    const currentTotal = cart.reduce((acc, item) => acc + item.quantity, 0);
    if (currentTotal > prevCartTotal.current) {
      setIsCartBouncing(true);
      setTimeout(() => setIsCartBouncing(false), 1000);
    }
    prevCartTotal.current = currentTotal;
  }, [cart]);

  const handleAdminLogin = (password: string) => {
    if (password === (settings.adminPassword || ADMIN_PASSWORD)) {
      setIsAdminAuthenticated(true);
      sessionStorage.setItem('patty_admin_auth', 'true');
      return true;
    }
    return false;
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem('patty_admin_auth');
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const upsertClient = (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    setClients(prev => {
      const phoneClean = clientData.phone.replace(/\D/g, '');
      const existingIndex = prev.findIndex(c => c.phone.replace(/\D/g, '') === phoneClean);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], ...clientData };
        return updated;
      }
      const newClient: Client = {
        ...clientData,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString()
      };
      return [newClient, ...prev];
    });
  };

  const handleCreateOrder = (orderData: Omit<Order, 'id' | 'date' | 'status'>) => {
    const newOrder: Order = {
      ...orderData,
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      date: new Date().toISOString(),
      status: 'Pendente'
    };
    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    triggerToast("Pedido registrado no sistema! 🌸");
  };

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => String(item.id) !== String(productId)));
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [cart]);

  const cartItemCount = useMemo(() => cart.reduce((a, b) => a + b.quantity, 0), [cart]);
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    setIsMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const socialLinks = [
    { id: 'instagram', icon: 'fa-brands fa-instagram', link: settings.instagram, color: 'text-pink-600' },
    { id: 'facebook', icon: 'fa-brands fa-facebook-f', link: settings.facebook, color: 'text-blue-600' },
    { id: 'tiktok', icon: 'fa-brands fa-tiktok', link: settings.tiktok, color: 'text-black' },
  ];

  return (
    <div className={`min-h-screen flex flex-col pb-24 md:pb-0 relative ${settings.highContrastMode ? 'high-contrast bg-white text-black' : 'bg-[#fff5f7]'}`}>
      {showToast && (
        <div className="fixed bottom-28 md:bottom-10 left-1/2 -translate-x-1/2 z-[150] bg-pink-700 text-white px-8 py-4 rounded-[24px] shadow-2xl animate-in fade-in slide-in-from-bottom-6 duration-500 flex items-center space-x-3 border-2 border-white">
          <i className="fa-solid fa-check-circle"></i>
          <span className="text-sm font-black uppercase tracking-widest">{showToast}</span>
        </div>
      )}

      {/* Botão Flutuante WhatsApp */}
      {!isAdminRoute && (
        <a 
          href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} 
          target="_blank" 
          rel="noopener noreferrer"
          className="fixed bottom-24 right-4 md:bottom-8 md:right-8 z-[80] w-14 h-14 md:w-16 md:h-16 bg-green-50 text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-green-600 transition-all hover:scale-110 active:scale-95 animate-pulse"
        >
          <i className="fa-brands fa-whatsapp text-2xl md:text-3xl"></i>
        </a>
      )}

      {/* Modal Global de Confirmação */}
      <ConfirmModal 
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
      />

      {/* Navigation Bars */}
      <nav className="bg-white border-b border-pink-100 sticky top-0 z-50 shadow-sm hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link to="/" className="flex items-center group">
              <PattyLogo 
                imgClassName="w-14 h-14 group-hover:rotate-6 transition-transform" 
                showText={false} 
                customLogo={settings.logo}
              />
            </Link>
            <div className="flex space-x-8 items-center text-sm font-black uppercase tracking-widest text-gray-800">
              <Link to="/" className={`transition-colors ${location.pathname === '/' ? 'text-pink-700' : 'text-gray-400 hover:text-pink-700'}`}>Vitrine</Link>
              <Link to="/orders" className={`transition-colors ${location.pathname === '/orders' ? 'text-pink-700' : 'text-gray-400 hover:text-pink-700'}`}>Pedidos</Link>
              <Link to="/admin" className={`transition-colors ${isAdminRoute ? 'text-pink-700' : 'text-gray-400 hover:text-pink-700'}`}>Painel</Link>
              <Link to="/cart" className={`relative w-10 h-10 flex items-center justify-center bg-pink-100 rounded-full text-pink-700 transition-all hover:bg-pink-200 border border-pink-200 ${isCartBouncing ? 'animate-jello' : ''}`}>
                <i className="fa-solid fa-shopping-bag text-lg"></i>
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-pink-700 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full border-2 border-white">
                    {cartItemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Header Mobile */}
      <nav className="bg-white border-b border-pink-100 sticky top-0 z-50 md:hidden px-4 py-3 flex items-center justify-between shadow-sm">
        <button onClick={() => setIsMobileMenuOpen(true)} className="w-10 h-10 flex items-center justify-center bg-pink-50 text-pink-600 rounded-xl active:scale-90 transition-all border border-pink-100">
          <i className="fa-solid fa-bars-staggered text-lg"></i>
        </button>
        <Link to="/" className="flex items-center">
           <h2 className="logo-font text-2xl font-bold text-pink-600">Lojinha da Patty</h2>
        </Link>
        <div className="w-10"></div>
      </nav>

      {/* Side Menu Mobile */}
      {isMobileMenuOpen && (
        <>
          <div className="fixed inset-0 bg-pink-900/40 backdrop-blur-sm z-[100] animate-in fade-in duration-300" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="fixed top-0 left-0 bottom-0 w-[80%] max-w-[320px] bg-white z-[110] shadow-2xl animate-in slide-in-from-left duration-500 rounded-r-[40px] flex flex-col">
            <div className="p-8 border-b border-pink-50">
              <PattyLogo imgClassName="w-16 h-16" textSize="text-3xl" customLogo={settings.logo} className="flex flex-col items-start gap-4" />
              <button onClick={() => setIsMobileMenuOpen(false)} className="absolute top-6 right-6 text-pink-200 hover:text-pink-600 transition-colors">
                <i className="fa-solid fa-xmark text-2xl"></i>
              </button>
            </div>
            <div className="flex-1 py-8 px-6 space-y-2 overflow-y-auto">
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${location.pathname === '/' ? 'bg-pink-700 text-white shadow-lg' : 'text-gray-500 hover:bg-pink-50'}`}>
                <i className="fa-solid fa-store text-lg"></i> Vitrine de Mimos
              </Link>
              <Link to="/orders" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${location.pathname === '/orders' ? 'bg-pink-700 text-white shadow-lg' : 'text-gray-500 hover:bg-pink-50'}`}>
                <i className="fa-solid fa-receipt text-lg"></i> Meus Pedidos
              </Link>
              <Link to="/cart" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${location.pathname === '/cart' ? 'bg-pink-700 text-white shadow-lg' : 'text-gray-500 hover:bg-pink-50'}`}>
                <i className="fa-solid fa-shopping-bag text-lg"></i> Minha Sacola
              </Link>
              <div className="h-px bg-pink-50 my-6 mx-6"></div>
              <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${isAdminRoute ? 'bg-pink-900 text-white shadow-lg' : 'text-gray-400 hover:bg-pink-50'}`}>
                <i className="fa-solid fa-user-gear text-lg"></i> Painel Administrativo
              </Link>
            </div>
          </div>
        </>
      )}

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-pink-100 z-[90] px-6 py-3 flex items-center justify-between rounded-t-[32px] shadow-[0_-8px_30px_rgba(236,72,153,0.1)]">
        <Link to="/" className={`flex flex-col items-center space-y-1 ${location.pathname === '/' ? 'text-pink-700 scale-110' : 'text-gray-400'}`}>
          <i className="fa-solid fa-house text-lg"></i>
          <span className="text-[8px] font-black uppercase tracking-widest">Início</span>
        </Link>
        <Link to="/orders" className={`flex flex-col items-center space-y-1 ${location.pathname === '/orders' ? 'text-pink-700 scale-110' : 'text-gray-400'}`}>
          <i className="fa-solid fa-receipt text-lg"></i>
          <span className="text-[8px] font-black uppercase tracking-widest">Pedidos</span>
        </Link>
        <Link to="/cart" className={`relative flex flex-col items-center space-y-1 ${location.pathname === '/cart' ? 'text-pink-700 scale-110' : 'text-gray-400'}`}>
          <div className="relative">
            <i className="fa-solid fa-shopping-bag text-lg"></i>
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-pink-700 text-white text-[7px] font-black w-4 h-4 flex items-center justify-center rounded-full border border-white">
                {cartItemCount}
              </span>
            )}
          </div>
          <span className="text-[8px] font-black uppercase tracking-widest">Sacola</span>
        </Link>
        <Link to="/admin" className={`flex flex-col items-center space-y-1 ${isAdminRoute ? 'text-pink-700 scale-110' : 'text-gray-400'}`}>
          <i className="fa-solid fa-user-gear text-lg"></i>
          <span className="text-[8px] font-black uppercase tracking-widest">Painel</span>
        </Link>
      </div>

      <main className="flex-grow container mx-auto px-4 pt-1 pb-6 max-w-7xl">
        <Routes>
          <Route path="/" element={<Store products={products} onAddToCart={addToCart} wishlist={wishlist} onToggleWishlist={toggleWishlist} settings={settings} />} />
          <Route path="/orders" element={<Orders orders={orders} products={products} onAddToCart={addToCart} triggerToast={triggerToast} />} />
          <Route path="/cart" element={<Cart cart={cart} removeFromCart={removeFromCart} updateQuantity={updateCartQuantity} total={cartTotal} whatsapp={settings.whatsapp} onAutoRegister={upsertClient} availableCoupons={coupons} onCreateOrder={handleCreateOrder} openConfirm={openConfirm} stockThreshold={settings.stockThreshold} settings={settings} />} />
          <Route 
            path="/admin" 
            element={isAdminAuthenticated ? (
              <Dashboard 
                products={products} setProducts={setProducts} 
                settings={settings} setSettings={setSettings} 
                clients={clients} setClients={setClients}
                coupons={coupons} setCoupons={setCoupons}
                orders={orders}
                setOrders={setOrders}
                triggerToast={triggerToast}
                openConfirm={openConfirm}
                onLogout={handleAdminLogout}
              />
            ) : (
              <AdminLogin onLogin={handleAdminLogin} whatsapp={settings.whatsapp} />
            )} 
          />
        </Routes>
      </main>

      {/* RODAPÉ ULTRA-COMPACTO REFINADO */}
      <footer className="bg-white border-t border-pink-100 py-6 pb-40 md:pb-12 mt-8 overflow-hidden relative">
        <div className="max-w-xl mx-auto px-6 flex flex-col items-center">
          
          {/* Seção Fale com a Patty - Altamente Compacta */}
          <div className="w-full text-center space-y-2 mb-6">
            <h4 className="text-[11px] font-black text-pink-700 uppercase tracking-[0.4em]">FALE COM A PATTY</h4>
            
            <div className="flex flex-col gap-2 items-center pt-1">
              {/* WhatsApp Compacto */}
              <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" className="flex items-center gap-3 group w-fit">
                 <div className="w-10 h-10 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-all shadow-sm">
                    <i className="fa-brands fa-whatsapp text-lg"></i>
                 </div>
                 <div className="text-left">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0 leading-none">WHATSAPP</p>
                    <p className="text-[14px] font-black text-gray-700 tracking-tight leading-none mt-0.5">{settings.whatsapp}</p>
                 </div>
              </a>

              {/* Atendimento Compacto */}
              <div className="flex items-center gap-3 w-fit">
                 <div className="w-10 h-10 bg-pink-50 text-pink-600 rounded-2xl flex items-center justify-center shadow-sm">
                    <i className="fa-solid fa-clock text-lg"></i>
                 </div>
                 <div className="text-left">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0 leading-none">ATENDIMENTO</p>
                    <p className="text-[14px] font-black text-gray-700 tracking-tight leading-none mt-0.5">Seg a Sáb: 09h - 19h</p>
                 </div>
              </div>

              {/* Redes Sociais Integradas */}
              <div className="flex gap-4 mt-2">
                {socialLinks.map(social => (
                  <a key={social.id} href={social.link === '#' ? '#' : (social.link.startsWith('http') ? social.link : `https://${social.link}`)} target="_blank" rel="noopener noreferrer" 
                    className={`w-9 h-9 flex items-center justify-center rounded-xl bg-pink-50 transition-all hover:scale-110 active:scale-95 ${social.color}`}>
                    <i className={social.icon + " text-base"}></i>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Seção Segurança - Compacta */}
          <div className="w-full text-center space-y-2">
             <h4 className="text-[11px] font-black text-pink-700 uppercase tracking-[0.4em]">SUA COMPRA SEGURA</h4>
             
             <div className="bg-pink-50/20 p-4 rounded-[32px] border border-pink-50/50 w-full max-w-sm mx-auto flex flex-col items-center">
                <div className="w-10 h-10 bg-pink-600 text-white rounded-xl flex items-center justify-center mb-2 shadow-lg shadow-pink-100">
                   <i className="fa-solid fa-shield-halved text-lg"></i>
                </div>
                <h5 className="text-[11px] font-black text-gray-800 uppercase tracking-[0.1em] mb-1 leading-none">LOJA VERIFICADA</h5>
                <p className="text-[9px] font-bold text-gray-400 leading-tight uppercase tracking-[0.05em] text-center">
                  AMBIENTE 100% SEGURO. SEUS DADOS E <br/>
                  SUA ENTREGA SÃO GARANTIDOS <br/>
                  PESSOALMENTE PELA PATTY.
                </p>
             </div>
          </div>

          {/* Copyright Final */}
          <div className="mt-8 pt-4 border-t border-pink-50 w-full flex flex-col items-center gap-3">
             <div className="flex gap-4 items-center opacity-30 grayscale scale-90">
                <i className="fa-brands fa-cc-visa text-xl"></i>
                <i className="fa-brands fa-cc-mastercard text-xl"></i>
                <i className="fa-solid fa-money-bill-transfer text-lg"></i>
                <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest ml-2">PIX</span>
             </div>
             
             <p className="text-[8px] font-black text-gray-400 uppercase tracking-[0.3em] text-center">
                &copy; {CURRENT_YEAR} LOJINHA DA PATTY • TODOS OS DIREITOS RESERVADOS
             </p>
          </div>
        </div>
        
        {/* Enfeite Butterfly Minimalista de Fundo */}
        <i className="fa-solid fa-butterfly absolute -bottom-10 -right-10 text-pink-50 text-[160px] opacity-10 pointer-events-none"></i>
      </footer>
    </div>
  );
};

export default App;
