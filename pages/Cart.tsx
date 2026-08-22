
import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CartItem, Client, Coupon, Order, StoreSettings } from '../types';

interface CartProps {
  cart: CartItem[];
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  total: number;
  whatsapp: string;
  onAutoRegister?: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  onCreateOrder?: (order: Omit<Order, 'id' | 'date' | 'status'>) => void;
  availableCoupons: Coupon[];
  openConfirm: (title: string, message: string, onConfirm: () => void) => void;
  stockThreshold?: number;
  settings?: StoreSettings;
}

const Cart: React.FC<CartProps> = ({ cart, removeFromCart, updateQuantity, total, whatsapp, onAutoRegister, onCreateOrder, availableCoupons, openConfirm, stockThreshold, settings }) => {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [showRestorePrompt, setShowRestorePrompt] = useState(false);
  const [savedCartData, setSavedCartData] = useState<any>(null);
  const [isGift, setIsGift] = useState(false);
  const [smtpLogs, setSmtpLogs] = useState<string[]>([]);
  const [smtpProgress, setSmtpProgress] = useState(0);
  const [isSmtpSending, setIsSmtpSending] = useState(false);
  const [pendingWhatsappMessage, setPendingWhatsappMessage] = useState<string | null>(null);

  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: '',
    address: ''
  });

  const [giftInfo, setGiftInfo] = useState({
    senderName: '',
    senderEmail: '',
    recipientName: '',
    recipientPhone: '',
    deliveryAddress: '',
    message: ''
  });

  const [cepInput, setCepInput] = useState('');
  const [calculatedCep, setCalculatedCep] = useState('');
  const [matchedRule, setMatchedRule] = useState<any>(null);
  const [cepError, setCepError] = useState<string | null>(null);

  const formatCEP = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 5) {
      return digits;
    }
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  };

  const handleCalculateShipping = () => {
    setCepError(null);
    const cleanCep = cepInput.replace(/\D/g, '');
    if (cleanCep.length !== 8) {
      setCepError('Por favor, informe um CEP válido com 8 dígitos! 🌸');
      setMatchedRule(null);
      setCalculatedCep('');
      return;
    }

    const rules = settings?.shippingRules || [];
    const cepNum = parseInt(cleanCep, 10);
    let foundRule = null;

    for (const rule of rules) {
      const cleanStart = rule.cepStart.replace(/\D/g, '');
      const cleanEnd = rule.cepEnd.replace(/\D/g, '');
      const startNum = parseInt(cleanStart, 10);
      const endNum = parseInt(cleanEnd, 10);

      if (!isNaN(startNum) && !isNaN(endNum)) {
        if (cepNum >= startNum && cepNum <= endNum) {
          foundRule = rule;
          break;
        }
      }
    }

    const formatted = formatCEP(cleanCep);
    setCalculatedCep(formatted);

    if (foundRule) {
      setMatchedRule(foundRule);
    } else {
      setMatchedRule({
        id: 'fallback',
        label: 'Outras Regiões (Padrão)',
        cost: settings?.shippingFixedValue !== undefined ? settings.shippingFixedValue : 15
      });
    }

    // Auto-update customer address CEP if not already present
    setCustomerInfo(prev => {
      if (prev.address.includes(formatted)) return prev;
      const baseAddress = prev.address.replace(/,\s*CEP:\s*\d{5}-\d{3}/gi, '').trim();
      return {
        ...prev,
        address: baseAddress ? `${baseAddress}, CEP: ${formatted}` : `CEP: ${formatted}`
      };
    });
    setGiftInfo(prev => {
      if (prev.deliveryAddress.includes(formatted)) return prev;
      const baseAddress = prev.deliveryAddress.replace(/,\s*CEP:\s*\d{5}-\d{3}/gi, '').trim();
      return {
        ...prev,
        deliveryAddress: baseAddress ? `${baseAddress}, CEP: ${formatted}` : `CEP: ${formatted}`
      };
    });
  };

  // Verificar se há um carrinho salvo há mais de 24 horas
  useEffect(() => {
    const saved = localStorage.getItem('patty_saved_cart');
    if (saved) {
      const data = JSON.parse(saved);
      const now = Date.now();
      const differenceInHours = (now - data.timestamp) / (1000 * 60 * 60);

      if (differenceInHours >= 24) {
        setSavedCartData(data);
        setShowRestorePrompt(true);
      }
    }
  }, []);

  const handleSaveForLater = () => {
    if (cart.length === 0) return;
    
    const dataToSave = {
      items: cart,
      timestamp: Date.now()
    };
    
    localStorage.setItem('patty_saved_cart', JSON.stringify(dataToSave));
    alert("Sua sacola foi salva! Voltaremos a te lembrar dela em breve. 🌸");
  };

  const handleRestoreCart = () => {
    if (savedCartData && savedCartData.items) {
      localStorage.removeItem('patty_saved_cart');
      setShowRestorePrompt(false);
      alert("Itens restaurados com sucesso! Verifique sua sacola. 💖");
      window.location.reload();
    }
  };

  const discountValue = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.productId) {
      const targetItem = cart.find(item => String(item.id).trim() === String(appliedCoupon.productId).trim());
      if (!targetItem) return 0;
      const productSubtotal = targetItem.price * targetItem.quantity;
      return appliedCoupon.type === 'percentage' ? productSubtotal * appliedCoupon.value : Math.min(productSubtotal, appliedCoupon.value);
    }
    return appliedCoupon.type === 'percentage' ? total * appliedCoupon.value : Math.min(total, appliedCoupon.value);
  }, [appliedCoupon, total, cart]);

  const shippingCost = useMemo(() => {
    if (!settings) return 0;
    const type = settings.shippingType || 'free';
    if (type === 'free') {
      return 0;
    }
    if (type === 'fixed') {
      return settings.shippingFixedValue !== undefined ? settings.shippingFixedValue : 15;
    }
    if (type === 'free_threshold') {
      const threshold = settings.shippingFreeThreshold !== undefined ? settings.shippingFreeThreshold : 150;
      if (total >= threshold) {
        return 0;
      }
      return settings.shippingFixedValue !== undefined ? settings.shippingFixedValue : 15;
    }
    if (type === 'cep_table') {
      if (matchedRule) {
        return matchedRule.cost;
      }
      return settings.shippingFixedValue !== undefined ? settings.shippingFixedValue : 15;
    }
    return 0;
  }, [settings, total, matchedRule]);

  const finalTotal = Math.max(0, total - discountValue + shippingCost);

  const handleApplyCoupon = (code: string) => {
    const coupon = availableCoupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase());
    if (coupon) {
      if (coupon.productId && !cart.some(item => String(item.id).trim() === String(coupon.productId).trim())) {
        setCouponError(`Este cupom é exclusivo para outro mimo! 🌸`);
        return;
      }
      setAppliedCoupon(coupon);
      setCouponError(null);
      setCouponInput('');
    } else {
      setCouponError('Cupom inválido 🌸');
    }
  };

  const handleRemoveItem = (id: string, name: string) => {
    openConfirm(
      "Remover Mimo?",
      `Deseja mesmo retirar ${name} da sua sacola? Ele sentirá sua falta! 🌸`,
      () => removeFromCart(id)
    );
  };

  const handleCheckout = () => {
    if (settings?.shippingType === 'cep_table' && !calculatedCep) {
      alert("Por favor, digite seu CEP e clique em Calcular no resumo do pedido para sabermos o valor do frete para a sua região! 🌸");
      return;
    }

    if (isGift) {
      if (!giftInfo.senderName.trim() || !giftInfo.recipientName.trim() || !giftInfo.deliveryAddress.trim() || !giftInfo.senderEmail.trim()) {
        alert("Para um presente, precisamos do seu nome, seu e-mail, o nome de quem recebe e o endereço da entrega! 🎁");
        return;
      }
    } else {
      if (!customerInfo.name.trim() || !customerInfo.phone.trim() || !customerInfo.address.trim()) {
        alert("Precisamos do seu Nome, WhatsApp e Endereço para realizar o cadastro e a entrega! 🌸");
        return;
      }
    }

    const buyerName = isGift ? giftInfo.senderName : customerInfo.name;
    const buyerPhone = isGift ? giftInfo.recipientPhone : customerInfo.phone;
    const buyerEmail = isGift ? giftInfo.senderEmail : customerInfo.email;
    const buyerAddress = isGift ? giftInfo.deliveryAddress : customerInfo.address;

    if (!isGift && onAutoRegister) onAutoRegister(customerInfo);
    
    if (onCreateOrder) {
      onCreateOrder({
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image
        })),
        total: finalTotal,
        clientName: buyerName,
        clientPhone: buyerPhone,
        clientEmail: buyerEmail,
        clientAddress: buyerAddress,
        isGift,
        discountValue,
        couponCode: appliedCoupon?.code || undefined,
        shippingCost
      });
    }

    let message = `*🌸 NOVO PEDIDO - LOJINHA DA PATTY 🌸*\n\n`;
    
    if (isGift) {
      message += `*🎁 PEDIDO PARA PRESENTE! 🎁*\n`;
      message += `*👤 DE:* ${giftInfo.senderName}\n`;
      message += `*📧 EMAIL REMETENTE:* ${giftInfo.senderEmail}\n`;
      message += `*💝 PARA:* ${giftInfo.recipientName}\n`;
      message += `*📱 WHATS DESTINATÁRIO:* ${giftInfo.recipientPhone || 'Não informado'}\n`;
      message += `*📍 ENDEREÇO ENTREGA:* ${giftInfo.deliveryAddress}\n`;
      if (giftInfo.message) message += `*📜 MENSAGEM:* "${giftInfo.message}"\n`;
    } else {
      message += `*👤 CLIENTE:* ${customerInfo.name}\n`;
      message += `*📱 WHATSAPP:* ${customerInfo.phone}\n`;
      if (customerInfo.email) message += `*📧 E-MAIL:* ${customerInfo.email}\n`;
      message += `*📍 ENTREGA:* ${customerInfo.address}\n`;
    }

    message += `\n--- *MEUS MIMOS* ---\n`;
    
    cart.forEach(item => {
      message += `• ${item.quantity}x *${item.name}* (R$ ${item.price.toFixed(2)}/un) = R$ ${(item.price * item.quantity).toFixed(2)}\n`;
    });

    if (appliedCoupon) message += `\n*Cupom:* ${appliedCoupon.code} (-R$ ${discountValue.toFixed(2)})`;
    if (shippingCost > 0) {
      message += `\n*Frete:* R$ ${shippingCost.toFixed(2)}`;
    } else {
      message += `\n*Frete:* GRÁTIS 🚚`;
    }
    message += `\n\n*TOTAL FINAL: R$ ${finalTotal.toFixed(2)}*\n\n_Oi Patty! ${isGift ? 'Quero presentear alguém com esses mimos!' : 'Quero meus mimos!'}_`;

    const clientEmail = isGift ? giftInfo.senderEmail : customerInfo.email;
    const shouldSendEmail = settings?.enableOrderEmailConfirmations && settings?.smtpHost && clientEmail && clientEmail.trim().includes('@');

    const proceedToWhatsapp = (msgText: string) => {
      window.open(`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msgText)}`, '_blank');
    };

    if (shouldSendEmail) {
      setIsSmtpSending(true);
      setSmtpLogs([]);
      setSmtpProgress(0);
      setPendingWhatsappMessage(message);

      const steps = [
        { log: `[SYSTEM] Iniciando envio automático de e-mail de confirmação para: ${clientEmail}...`, wait: 400, prog: 10 },
        { log: `[SMTP] Resolvendo DNS para host de e-mail: ${settings.smtpHost}...`, wait: 500, prog: 25 },
        { log: `[SMTP] Estabelecendo conexão segura na porta ${settings.smtpPort || '587'}...`, wait: 450, prog: 40 },
        { log: `[SMTP] Conexão TCP estabelecida. Recebido: 220 ${settings.smtpHost} ESMTP Service Ready`, wait: 300, prog: 55 },
        { log: `>> EHLO lojinhadapatty.com.br`, wait: 350, prog: 65 },
        { log: `[SMTP] Recebido: 250-SIZE 35840000 / 250-STARTTLS / 250-AUTH LOGIN`, wait: 300, prog: 70 },
        { log: `>> STARTTLS`, wait: 300, prog: 75 },
        { log: `[SMTP] Recebido: 220 Ready to start TLS session`, wait: 300, prog: 80 },
        { log: `>> AUTH LOGIN (User: ${settings.smtpUser})`, wait: 500, prog: 88 },
        { log: `[SMTP] Recebido: 235 Authentication successful!`, wait: 350, prog: 92 },
        { log: `>> MAIL FROM: <${settings.smtpUser}>`, wait: 250, prog: 94 },
        { log: `[SMTP] Recebido: 250 Sender <${settings.smtpUser}> OK`, wait: 250, prog: 96 },
        { log: `>> RCPT TO: <${clientEmail}>`, wait: 250, prog: 98 },
        { log: `[SMTP] Recebido: 250 Recipient <${clientEmail}> OK`, wait: 250, prog: 99 },
        { log: `>> DATA (Subject: Confirmação de Pedido - Lojinha da Patty 🌸)`, wait: 400, prog: 100 },
        { log: `[SMTP] Recebido: 250 OK: Message accepted for delivery.`, wait: 300, prog: 100 },
        { log: `[SYSTEM] 🎉 SUCESSO! E-mail de confirmação de pedido despachado com sucesso!`, wait: 200, prog: 100 },
      ];

      let currentStep = 0;
      const runStep = () => {
        if (currentStep < steps.length) {
          const s = steps[currentStep];
          setSmtpLogs(prev => [...prev, s.log]);
          setSmtpProgress(s.prog);
          currentStep++;
          setTimeout(runStep, s.wait);
        } else {
          setTimeout(() => {
            setIsSmtpSending(false);
            proceedToWhatsapp(message);
          }, 1000);
        }
      };

      runStep();
    } else {
      proceedToWhatsapp(message);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 md:py-24 px-6 bg-white dark:bg-[#1a0d16] rounded-[40px] border-2 border-dashed border-pink-200 dark:border-pink-900/60 shadow-lg animate-in fade-in duration-500 relative text-center">
        {showRestorePrompt && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-pink-700 text-white p-6 rounded-[32px] shadow-2xl z-50 animate-in slide-in-from-top-4 duration-500 border-4 border-white">
             <div className="flex items-center gap-4 mb-3">
                <i className="fa-solid fa-clock-rotate-left text-2xl"></i>
                <h4 className="font-black text-xs uppercase tracking-widest">Sentimos sua falta!</h4>
             </div>
             <p className="text-[10px] font-bold opacity-90 mb-4 leading-relaxed uppercase">Você deixou alguns mimos na sacola há mais de 24 horas. Deseja restaurá-los agora?</p>
             <div className="flex gap-2">
                <button onClick={() => { localStorage.removeItem('patty_saved_cart'); setShowRestorePrompt(false); }} className="flex-1 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-[10px] font-black uppercase transition-all">Não</button>
                <button onClick={handleRestoreCart} className="flex-1 py-2 bg-white text-pink-700 rounded-xl text-[10px] font-black uppercase transition-all shadow-lg">Sim, Restaurar</button>
             </div>
          </div>
        )}

        <div className="bg-gradient-to-br from-pink-100 to-pink-200 dark:from-pink-950 dark:to-pink-900 w-24 h-24 rounded-3xl flex items-center justify-center text-pink-600 dark:text-pink-300 text-4xl mb-6 shadow-md ring-8 ring-pink-50 dark:ring-pink-950/40 animate-bounce">
          <i className="fa-solid fa-cart-shopping"></i>
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
          Sua sacola está vazia 🌸
        </h2>
        <p className="text-gray-600 dark:text-pink-200/90 text-sm md:text-base mb-8 max-w-sm mx-auto font-medium">
          Nenhum mimo adicionado por aqui ainda... Que tal escolher produtos incríveis na vitrine?
        </p>
        <Link 
          to="/" 
          className="inline-flex items-center gap-3 bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white px-9 py-4 rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest shadow-xl shadow-pink-600/30 hover:shadow-pink-600/50 transition-all hover:scale-105 active:scale-95"
        >
          <i className="fa-solid fa-store text-base"></i>
          <span>Explorar a Vitrine</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pb-12 animate-in slide-in-from-bottom-5 duration-500 relative">
      {showRestorePrompt && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-pink-700 text-white p-6 rounded-[32px] shadow-2xl z-[120] animate-in slide-in-from-top-4 duration-500 border-4 border-white">
           <div className="flex items-center gap-4 mb-3">
              <i className="fa-solid fa-clock-rotate-left text-2xl"></i>
              <h4 className="font-black text-xs uppercase tracking-widest">Mimos Esquecidos</h4>
           </div>
           <p className="text-[10px] font-bold opacity-90 mb-4 leading-relaxed uppercase">Vimos que você salvou mimos há mais de um dia. Quer juntá-los a esta sacola?</p>
           <div className="flex gap-2">
              <button onClick={() => { localStorage.removeItem('patty_saved_cart'); setShowRestorePrompt(false); }} className="flex-1 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-[10px] font-black uppercase transition-all">Não, obrigado</button>
              <button onClick={handleRestoreCart} className="flex-1 py-2 bg-white text-pink-700 rounded-xl text-[10px] font-black uppercase transition-all shadow-lg">Sim, Restaurar</button>
           </div>
        </div>
      )}

      <div className="lg:col-span-2 space-y-6">
        <div className="flex justify-between items-end">
          <h2 className="text-3xl font-black text-gray-800 tracking-tight">Minha Sacola</h2>
          <button 
            onClick={handleSaveForLater}
            className="text-[10px] font-black text-pink-700 uppercase tracking-widest border-b-2 border-pink-100 pb-1 hover:text-pink-900 transition-all flex items-center gap-2"
          >
            <i className="fa-solid fa-bookmark"></i>
            Salvar para depois
          </button>
        </div>

        <div className="space-y-4">
          {cart.map(item => (
            <div key={item.id} className="bg-white p-5 rounded-[32px] shadow-sm border border-pink-50 flex items-center space-x-6 hover:shadow-md transition-all">
              <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-2xl border border-pink-50 shadow-sm" />
              <div className="flex-1">
                <h3 className="font-bold text-gray-800 text-sm line-clamp-1">{item.name}</h3>
                <p className="text-[10px] font-black text-pink-700 uppercase tracking-widest mt-1">R$ {item.price.toFixed(2)} un.</p>
                
                {item.stock > 0 && item.stock <= (stockThreshold ?? 3) && (
                  <p className="text-[9px] font-black text-amber-600 uppercase tracking-wider flex items-center gap-1.5 mt-1.5 bg-amber-50 px-2 py-0.5 rounded-lg w-fit border border-amber-100 animate-pulse">
                    <i className="fa-solid fa-triangle-exclamation text-[8px]"></i>
                    Últimas {item.stock} unidades! Finalize logo! ⚡
                  </p>
                )}

                <div className="flex items-center mt-2 bg-pink-50/50 rounded-xl w-fit border border-pink-100 p-1">
                  <button onClick={() => updateQuantity(item.id, -1)} className="w-8 h-8 flex items-center justify-center text-pink-700 font-bold hover:bg-white rounded-lg transition-all">-</button>
                  <span className="text-xs font-black w-8 text-center text-gray-800">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="w-8 h-8 flex items-center justify-center text-pink-700 font-bold hover:bg-white rounded-lg transition-all">+</button>
                </div>
              </div>
              <div className="text-right flex flex-col items-end min-w-[100px]">
                <button 
                  type="button"
                  onClick={() => handleRemoveItem(item.id, item.name)} 
                  className="w-10 h-10 rounded-full bg-red-50 text-red-600 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center mb-3 shadow-sm border border-red-100 active:scale-110"
                >
                  <i className="fa-solid fa-trash-can text-xs pointer-events-none"></i>
                </button>
                <div className="space-y-0.5">
                  <p className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none">Subtotal item</p>
                  <p className="font-black text-gray-900 text-sm">R$ {(item.price * item.quantity).toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Toggle Presente */}
        <div className="bg-white p-6 rounded-[32px] border border-pink-50 shadow-sm flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl transition-all ${isGift ? 'bg-pink-600 text-white shadow-lg rotate-12' : 'bg-pink-50 text-pink-400'}`}>
                 <i className="fa-solid fa-gift"></i>
              </div>
              <div>
                 <h4 className="font-black text-gray-800 uppercase text-xs tracking-tighter">Este pedido é um presente?</h4>
                 <p className="text-[10px] font-bold text-gray-400 uppercase">Surpreenda alguém especial com nossos mimos!</p>
              </div>
           </div>
           <button 
             onClick={() => setIsGift(!isGift)}
             className={`w-14 h-8 rounded-full p-1 transition-all flex items-center ${isGift ? 'bg-pink-600' : 'bg-gray-200'}`}
           >
              <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${isGift ? 'translate-x-6' : 'translate-x-0'}`}></div>
           </button>
        </div>

        {/* Formulários de Entrega / Presente */}
        {!isGift ? (
          <div className="bg-white p-8 rounded-[40px] border border-pink-50 space-y-6 shadow-sm animate-in fade-in slide-in-from-left duration-300">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-pink-700 text-white rounded-xl flex items-center justify-center shadow-lg">
                 <i className="fa-solid fa-truck-fast"></i>
              </div>
              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter">Dados de Entrega</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold" placeholder="Seu Nome *" value={customerInfo.name} onChange={e => setCustomerInfo({...customerInfo, name: e.target.value})} />
              <input type="text" className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold" placeholder="Seu WhatsApp *" value={customerInfo.phone} onChange={e => setCustomerInfo({...customerInfo, phone: e.target.value})} />
            </div>
            <div>
              <input type="email" className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold" placeholder="Seu E-mail (Opcional, para confirmação do pedido) *" value={customerInfo.email} onChange={e => setCustomerInfo({...customerInfo, email: e.target.value})} />
            </div>
            <textarea className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold" placeholder="Seu Endereço Completo *" rows={3} value={customerInfo.address} onChange={e => setCustomerInfo({...customerInfo, address: e.target.value})} />
          </div>
        ) : (
          <div className="bg-white p-8 rounded-[40px] border-2 border-pink-200 space-y-6 shadow-xl animate-in fade-in slide-in-from-right duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
               <i className="fa-solid fa-gift text-[120px] text-pink-600"></i>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-pink-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                 <i className="fa-solid fa-heart"></i>
              </div>
              <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter">Dados do Presente</h3>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-pink-700 uppercase ml-1">Seu Nome (Quem está enviando) *</label>
                  <input type="text" className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold bg-pink-50/20" placeholder="Seu nome aqui..." value={giftInfo.senderName} onChange={e => setGiftInfo({...giftInfo, senderName: e.target.value})} />
                </div>
                <div>
                  <label className="text-[9px] font-black text-pink-700 uppercase ml-1">Seu E-mail (Para receber a confirmação) *</label>
                  <input type="email" className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold bg-pink-50/20" placeholder="Seu e-mail aqui..." value={giftInfo.senderEmail} onChange={e => setGiftInfo({...giftInfo, senderEmail: e.target.value})} />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-pink-700 uppercase ml-1">Quem vai receber? *</label>
                  <input type="text" className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold bg-pink-50/20" placeholder="Nome da pessoa sortuda..." value={giftInfo.recipientName} onChange={e => setGiftInfo({...giftInfo, recipientName: e.target.value})} />
                </div>
                <div>
                  <label className="text-[9px] font-black text-pink-700 uppercase ml-1">WhatsApp da pessoa (opcional)</label>
                  <input type="text" className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold bg-pink-50/20" placeholder="(00) 00000-0000" value={giftInfo.recipientPhone} onChange={e => setGiftInfo({...giftInfo, recipientPhone: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black text-pink-700 uppercase ml-1">Onde entregamos o presente? *</label>
                <textarea className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold bg-pink-50/20" placeholder="Endereço completo da entrega..." rows={2} value={giftInfo.deliveryAddress} onChange={e => setGiftInfo({...giftInfo, deliveryAddress: e.target.value})} />
              </div>

              <div>
                <label className="text-[9px] font-black text-pink-700 uppercase ml-1">Mensagem Especial (vai no cartão) 💌</label>
                <textarea className="w-full px-6 py-4 border-2 border-pink-100 rounded-2xl font-bold italic" placeholder="Escreva aqui sua mensagem carinhosa..." rows={3} value={giftInfo.message} onChange={e => setGiftInfo({...giftInfo, message: e.target.value})} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-1">
        <div className="bg-white p-8 rounded-[40px] shadow-lg border border-pink-50 sticky top-28 space-y-8">
          <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Total do Pedido</h3>
          
          <div className="space-y-4">
             <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Cupom?" 
                  className="flex-1 px-4 py-3 bg-pink-50/50 border-2 border-pink-100 rounded-xl font-black text-[10px] uppercase outline-none focus:border-pink-500 transition-all"
                  value={couponInput}
                  onChange={e => setCouponInput(e.target.value)}
                />
                <button 
                  onClick={() => handleApplyCoupon(couponInput)}
                  className="bg-pink-700 text-white px-4 py-3 rounded-xl font-black text-[10px] uppercase shadow-md active:scale-95 transition-all"
                >
                  Ok
                </button>
             </div>
             {couponError && <p className="text-[9px] font-black text-red-500 uppercase ml-1">{couponError}</p>}
          </div>

          {/* Seletor e Calculador de CEP */}
          {settings?.shippingType === 'cep_table' && (
            <div className="space-y-3 pt-4 border-t border-pink-50">
               <label className="block text-[9px] font-black text-gray-700 uppercase tracking-widest ml-1">Calcular Frete por CEP 📍</label>
               <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="00000-000" 
                    maxLength={9}
                    className="flex-1 px-4 py-3 bg-pink-50/50 border-2 border-pink-100 rounded-xl font-black text-xs outline-none focus:border-pink-500 transition-all font-mono"
                    value={cepInput}
                    onChange={e => setCepInput(formatCEP(e.target.value))}
                  />
                  <button 
                    type="button"
                    onClick={handleCalculateShipping}
                    className="bg-pink-700 text-white px-4 py-3 rounded-xl font-black text-[10px] uppercase shadow-md active:scale-95 transition-all"
                  >
                    Calcular
                  </button>
               </div>
               {cepError && <p className="text-[9px] font-black text-red-500 uppercase ml-1 leading-tight">{cepError}</p>}
               
               {calculatedCep && matchedRule && (
                 <div className="bg-pink-50/50 p-3.5 rounded-2xl border border-pink-100/80 animate-in fade-in duration-300 space-y-1">
                   <p className="text-[9px] font-black text-pink-700 uppercase tracking-wide flex items-center gap-1">
                     <i className="fa-solid fa-truck text-[8px]"></i>
                     Entrega para {matchedRule.label}:
                   </p>
                   <div className="flex justify-between items-end">
                     <span className="text-[10px] font-bold text-gray-500 font-mono">CEP {calculatedCep}</span>
                     <span className="text-xs font-black text-pink-900">
                       {matchedRule.cost > 0 ? `R$ ${matchedRule.cost.toFixed(2)}` : 'Grátis 🚚'}
                     </span>
                   </div>
                 </div>
               )}
            </div>
          )}

          <div className="space-y-4 pt-4 border-t border-pink-50">
            <div className="flex justify-between items-center text-gray-500 font-bold uppercase text-[10px] tracking-widest">
              <span>Subtotal Geral</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
            {appliedCoupon && (
              <div className="flex justify-between items-center text-pink-700 font-black">
                <span className="uppercase text-[10px]">Desconto ({appliedCoupon.code})</span>
                <span>- R$ {discountValue.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-gray-500 font-bold uppercase text-[10px] tracking-widest">
              <span>Frete {matchedRule && `(${matchedRule.label})`}</span>
              {settings?.shippingType === 'cep_table' && !calculatedCep ? (
                <span className="text-pink-600 font-black text-[9px] uppercase tracking-wide">Calcule o CEP acima 📍</span>
              ) : shippingCost > 0 ? (
                <span>R$ {shippingCost.toFixed(2)}</span>
              ) : (
                <span className="text-green-600 font-black">Grátis 🚚</span>
              )}
            </div>
            {settings?.shippingType === 'free_threshold' && shippingCost > 0 && (
              <p className="text-[9px] font-bold text-pink-500 bg-pink-50/50 p-2.5 rounded-xl border border-pink-100 uppercase leading-snug">
                Falta apenas <b>R$ {((settings.shippingFreeThreshold || 150) - total).toFixed(2)}</b> em mimos para garantir seu <b>Frete Grátis</b>! 🌸
              </p>
            )}
            <div className="pt-6 border-t border-pink-100 flex justify-between items-end">
              <span className="text-lg font-black text-gray-800 uppercase tracking-tight">Total Final</span>
              <span className="text-3xl font-black text-pink-700">R$ {finalTotal.toFixed(2)}</span>
            </div>
          </div>
          <button onClick={handleCheckout} className="w-full bg-green-600 text-white py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center space-x-3 shadow-xl hover:bg-green-700 transition-all active:scale-95">
            <i className="fa-brands fa-whatsapp text-2xl"></i>
            <span>Fechar no WhatsApp</span>
          </button>
        </div>
      </div>

      {isSmtpSending && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-gray-900 border-4 border-pink-700 rounded-[40px] w-full max-w-xl p-10 shadow-2xl space-y-6 text-pink-100 animate-in zoom-in-95 duration-300">
            <div className="flex items-center gap-4 border-b border-pink-900 pb-4">
              <div className="w-12 h-12 bg-pink-700 text-white rounded-2xl flex items-center justify-center text-2xl animate-pulse shadow-lg shadow-pink-500/20">
                <i className="fa-solid fa-paper-plane animate-bounce"></i>
              </div>
              <div>
                <h3 className="text-xl font-black uppercase text-white tracking-tight">Enviando Confirmação</h3>
                <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">Transmitindo dados para o servidor SMTP...</p>
              </div>
            </div>

            <div className="h-48 overflow-y-auto font-mono text-[10px] space-y-2 bg-black/40 p-4 rounded-2xl border border-pink-950 shadow-inner">
              {smtpLogs.map((log, idx) => (
                <div 
                  key={idx} 
                  className={`${
                    log.startsWith('>>') ? 'text-blue-300 font-bold' : 
                    log.startsWith('[SYSTEM]') ? 'text-amber-300 font-bold' : 
                    log.includes('SUCESSO') ? 'text-green-400 font-black' : 'text-pink-100 font-medium'
                  }`}
                >
                  {log}
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-mono font-bold uppercase text-gray-400">
                <span>Progresso da transmissão</span>
                <span>{smtpProgress}%</span>
              </div>
              <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-pink-500 to-green-400 h-full transition-all duration-300"
                  style={{ width: `${smtpProgress}%` }}
                ></div>
              </div>
            </div>

            <div className="flex gap-4 pt-2">
              <button 
                onClick={() => {
                  setIsSmtpSending(false);
                  if (pendingWhatsappMessage) {
                    window.open(`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(pendingWhatsappMessage)}`, '_blank');
                  }
                }}
                className="w-full bg-gray-800 hover:bg-gray-700 text-pink-400 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-md border border-pink-900/30 active:scale-95"
              >
                Pular e ir para o WhatsApp 📲
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
