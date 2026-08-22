
import React, { useState } from 'react';
import { Order, Product, Client } from '../types';
import { Link } from 'react-router-dom';

interface OrdersProps {
  orders: Order[];
  products: Product[];
  onAddToCart: (p: Product, quantity: number) => void;
  triggerToast: (msg: string) => void;
  clients: Client[];
  whatsapp: string;
}

const Orders: React.FC<OrdersProps> = ({ orders, products, onAddToCart, triggerToast, clients, whatsapp }) => {
  const [phoneLookup, setPhoneLookup] = useState('');
  const [activeClient, setActiveClient] = useState<Client | null>(null);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = phoneLookup.replace(/\D/g, '');
    if (!cleanInput) {
      triggerToast("Por favor, digite seu número do WhatsApp! 🌸");
      return;
    }
    const found = clients.find(c => c.phone.replace(/\D/g, '') === cleanInput);
    if (found) {
      setActiveClient(found);
      triggerToast(`Olá, ${found.name}! Seus mimos estão carregados. 💕`);
    } else {
      setActiveClient(null);
      triggerToast("Hum, não encontramos nenhuma cliente com este número. Tem certeza que é o WhatsApp cadastrado? 🌸");
    }
  };

  const handleReorder = (order: Order) => {
    let itemsAdded = 0;
    
    order.items.forEach(orderItem => {
      // Procuramos o produto real no estoque atual para garantir que as infos (como preço atual) estejam corretas
      // ou apenas usamos os dados do pedido se o produto tiver sido excluído.
      const product = products.find(p => p.id === orderItem.id);
      
      if (product) {
        onAddToCart(product, orderItem.quantity);
        itemsAdded++;
      }
    });

    if (itemsAdded > 0) {
      triggerToast(`${itemsAdded} mimos voltaram para sua sacola! 💖`);
    } else {
      triggerToast(`Ops! Esses produtos não estão mais disponíveis. 🌸`);
    }
  };

  const renderLoyaltyWidget = () => {
    return (
      <div className="bg-white dark:bg-[#1a0d16] rounded-[32px] border-2 border-pink-100 dark:border-pink-900/50 shadow-sm overflow-hidden mb-8 p-6 md:p-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-pink-100 dark:border-pink-900/40">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center text-white text-2xl shadow-md shadow-pink-500/20 shrink-0">
              <i className="fa-solid fa-gift"></i>
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">Programa de Fidelidade Patty 🌸</h3>
              <p className="text-xs md:text-sm text-gray-600 dark:text-pink-200/80 font-medium">Acumule pontos em cada compra e troque por mimos apaixonantes!</p>
            </div>
          </div>
          
          {!activeClient ? (
            <form onSubmit={handleLookup} className="flex w-full md:w-auto items-center gap-3">
              <input 
                type="text" 
                placeholder="Seu WhatsApp (com DDD)" 
                className="flex-1 md:w-64 bg-pink-50/50 dark:bg-[#251020] border-2 border-pink-200 dark:border-pink-800/60 rounded-2xl px-4 py-3 text-xs font-bold text-gray-900 dark:text-white outline-none focus:border-pink-500 dark:focus:border-pink-400 placeholder:text-gray-400 dark:placeholder:text-pink-300/50 transition-all"
                value={phoneLookup}
                onChange={e => setPhoneLookup(e.target.value)}
              />
              <button 
                type="submit" 
                className="bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white px-5 py-3 rounded-2xl font-black text-[11px] uppercase tracking-wider hover:shadow-lg hover:shadow-pink-600/30 transition-all active:scale-95 whitespace-nowrap"
              >
                Ver Meus Prêmios
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-xs md:text-sm font-bold text-gray-700 dark:text-pink-100">
                Cliente: <span className="text-pink-600 dark:text-pink-400 font-black">{activeClient.name}</span>
              </span>
              <button 
                onClick={() => { setActiveClient(null); setPhoneLookup(''); }}
                className="bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-wider hover:bg-pink-200 dark:hover:bg-pink-900/80 transition-all"
              >
                Sair
              </button>
            </div>
          )}
        </div>

        {activeClient && (
          <div className="mt-6 animate-in slide-in-from-top-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Cartão de Pontos */}
              <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl p-6 text-white flex flex-col justify-between shadow-xl shadow-pink-100 relative overflow-hidden">
                <i className="fa-solid fa-crown absolute right-4 bottom-4 text-pink-400/20 text-8xl pointer-events-none"></i>
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-black uppercase tracking-widest bg-white/25 px-2.5 py-1 rounded-full">
                      Membro VIP da Patty
                    </span>
                    <i className="fa-solid fa-butterfly text-lg opacity-85"></i>
                  </div>
                  <h4 className="text-3xl font-black mt-4">
                    {activeClient.loyaltyPoints || 0} <span className="text-xs font-bold uppercase tracking-wider">Pontos</span>
                  </h4>
                </div>
                
                <div className="mt-6 border-t border-white/20 pt-4 flex justify-between items-center text-[10px] font-bold">
                  <span>Código: #{activeClient.id.slice(0, 5).toUpperCase()}</span>
                  <span>1 Ponto = R$ 1,00 Gasto</span>
                </div>
              </div>

              {/* Barra de Progresso */}
              <div className="md:col-span-2 bg-pink-50/20 rounded-2xl p-6 border border-pink-100/50 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black text-pink-800 uppercase tracking-wider mb-2">Seu Progresso de Mimos</h4>
                  
                  {(() => {
                    const pts = activeClient.loyaltyPoints || 0;
                    const milestones = [
                      { value: 50, label: 'Frete Grátis' },
                      { value: 120, label: 'Mimo Surpresa' },
                      { value: 250, label: 'Cupom 15% OFF' },
                      { value: 500, label: 'Perfume Mini' }
                    ];
                    
                    const nextMilestone = milestones.find(m => pts < m.value) || milestones[milestones.length - 1];
                    const prevMilestoneValue = milestones[milestones.indexOf(nextMilestone) - 1]?.value || 0;
                    
                    let progressPct = 100;
                    if (pts < nextMilestone.value) {
                      const range = nextMilestone.value - prevMilestoneValue;
                      const earned = pts - prevMilestoneValue;
                      progressPct = Math.max(0, Math.min(100, (earned / range) * 100));
                    }
                    
                    return (
                      <div className="space-y-3">
                        <div className="flex justify-between text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                          <span>Nível Atual</span>
                          <span>{pts >= 500 ? 'Incrível! Você desbloqueou tudo! 🎉' : `Faltam ${nextMilestone.value - pts} pontos para ${nextMilestone.label}`}</span>
                        </div>
                        <div className="w-full h-4 bg-pink-100/30 rounded-full overflow-hidden border border-pink-100/50">
                          <div className="h-full bg-pink-500 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }}></div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-pink-50">
                  {[
                    { value: 50, label: 'Frete Grátis 🚚' },
                    { value: 120, label: 'Brinde 🎁' },
                    { value: 250, label: '15% OFF 🌸' },
                    { value: 500, label: 'Perfume ✨' }
                  ].map((m) => {
                    const achieved = (activeClient.loyaltyPoints || 0) >= m.value;
                    return (
                      <div key={m.value} className="text-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto text-xs ${
                          achieved ? 'bg-pink-500 text-white shadow-md' : 'bg-gray-100 text-gray-400'
                        }`}>
                          {achieved ? <i className="fa-solid fa-check"></i> : m.value}
                        </div>
                        <p className={`text-[8px] font-black uppercase mt-1.5 ${achieved ? 'text-pink-600' : 'text-gray-400'}`}>
                          {m.label.split(' ')[0]}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Grid de Resgates Disponíveis */}
            <div className="mt-6">
              <h4 className="text-xs font-black text-pink-800 uppercase tracking-wider mb-3">Seus Prêmios</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { threshold: 50, name: 'Frete Grátis 🚚', desc: 'Isenção de taxa de entrega.' },
                  { threshold: 120, name: 'Mimo Surpresa 🎁', desc: 'Brinde cheiroso na caixa.' },
                  { threshold: 250, name: 'Cupom 15% OFF 🌸', desc: 'Desconto extra no pedido.' },
                  { threshold: 500, name: 'Perfume Mini ✨', desc: 'Miniatura de luxo colecionável.' }
                ].map((reward) => {
                  const isUnlocked = (activeClient.loyaltyPoints || 0) >= reward.threshold;
                  
                  const whatsappMessage = encodeURIComponent(
                    `Oi Patty! Acumulei ${activeClient.loyaltyPoints || 0} pontos no Programa de Fidelidade da Lojinha da Patty e gostaria de resgatar meu prêmio: ${reward.name}! 🌸 (WhatsApp cadastrado: ${activeClient.phone})`
                  );
                  const whatsappLink = `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${whatsappMessage}`;

                  return (
                    <div 
                      key={reward.threshold} 
                      className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                        isUnlocked 
                          ? 'bg-white border-pink-200 shadow-sm hover:border-pink-300' 
                          : 'bg-gray-50 border-gray-100 opacity-60'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <p className={`text-xs font-black ${isUnlocked ? 'text-gray-800' : 'text-gray-400'}`}>
                            {reward.name}
                          </p>
                          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${
                            isUnlocked ? 'bg-pink-100 text-pink-700' : 'bg-gray-100 text-gray-400'
                          }`}>
                            {reward.threshold} pts
                          </span>
                        </div>
                        <p className="text-[9px] font-bold text-gray-400">{reward.desc}</p>
                      </div>

                      <div className="mt-4">
                        {isUnlocked ? (
                          <a 
                            href={whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full bg-pink-600 hover:bg-pink-700 text-white text-[9px] font-black uppercase py-2 rounded-xl tracking-wider text-center flex items-center justify-center space-x-1.5 active:scale-95 transition-all"
                          >
                            <i className="fa-brands fa-whatsapp text-xs"></i>
                            <span>Resgatar Prêmio</span>
                          </a>
                        ) : (
                          <button 
                            disabled 
                            className="w-full bg-gray-100 text-gray-400 text-[9px] font-black uppercase py-2 rounded-xl tracking-wider text-center cursor-not-allowed"
                          >
                            Bloqueado (Falta {reward.threshold - (activeClient.loyaltyPoints || 0)} pts)
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {renderLoyaltyWidget()}

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 md:py-24 px-6 bg-white dark:bg-[#1a0d16] rounded-[40px] border-2 border-dashed border-pink-200 dark:border-pink-900/60 shadow-lg animate-in fade-in duration-500 text-center">
          <div className="bg-gradient-to-br from-pink-100 to-pink-200 dark:from-pink-950 dark:to-pink-900 w-24 h-24 rounded-3xl flex items-center justify-center text-pink-600 dark:text-pink-300 text-4xl mb-6 shadow-md ring-8 ring-pink-50 dark:ring-pink-950/40">
            <i className="fa-solid fa-bag-shopping"></i>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">
            Nenhum pedido realizado ainda 🌸
          </h2>
          <p className="text-gray-600 dark:text-pink-200/90 text-sm md:text-base mb-8 max-w-md mx-auto leading-relaxed">
            Seus pedidos aparecerão aqui para você acompanhar o status e pedir seus mimos favoritos novamente com facilidade!
          </p>
          <Link 
            to="/" 
            className="inline-flex items-center gap-3 bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white px-8 py-4 rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest shadow-xl shadow-pink-600/30 hover:shadow-pink-600/50 transition-all hover:scale-105 active:scale-95"
          >
            <i className="fa-solid fa-store text-base"></i>
            <span>Explorar a Vitrine</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Meus Pedidos</h2>
              <p className="text-gray-600 dark:text-pink-200/80">Relembre seus mimos e compre novamente.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white dark:bg-[#1a0d16] rounded-[32px] border-2 border-pink-100 dark:border-pink-900/50 shadow-sm hover:shadow-md transition-all overflow-hidden">
                <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-4">
                      <span className="text-[10px] font-black bg-pink-100 dark:bg-pink-950/80 text-pink-700 dark:text-pink-300 px-3 py-1 rounded-full uppercase tracking-widest">
                        Pedido #{order.id}
                      </span>
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                        order.status === 'Entregue' 
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300' 
                          : 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    
                    <h3 className="font-bold text-gray-500 dark:text-pink-300/80 text-xs uppercase tracking-widest mb-4">
                      Realizado em {new Date(order.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </h3>

                    <div className="flex flex-wrap gap-3">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="relative group">
                          <div className="w-14 h-14 rounded-xl overflow-hidden border border-pink-100 dark:border-pink-900/60 bg-pink-50 dark:bg-pink-950">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                          <span className="absolute -top-2 -right-2 bg-pink-600 text-white text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white dark:border-[#1a0d16] shadow-sm">
                            {item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:text-right flex flex-col items-start md:items-end justify-between">
                    <div className="mb-4">
                      <p className="text-[10px] font-black text-gray-500 dark:text-pink-300/70 uppercase tracking-widest mb-1">Total do Pedido</p>
                      <p className="text-2xl font-black text-gray-900 dark:text-white">
                        {order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </p>
                    </div>
                    
                    <button 
                      onClick={() => handleReorder(order)}
                      className="w-full md:w-auto bg-pink-50 dark:bg-pink-950/60 text-pink-600 dark:text-pink-300 hover:bg-pink-600 hover:text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-[0.15em] transition-all flex items-center justify-center space-x-2 border border-pink-100 dark:border-pink-900/60 active:scale-95 group"
                    >
                      <i className="fa-solid fa-rotate-left group-hover:rotate-[-45deg] transition-transform"></i>
                      <span>Comprar Novamente</span>
                    </button>
                  </div>
                </div>
                
                <div className="bg-pink-50/40 dark:bg-pink-950/30 px-8 py-3 border-t border-pink-100 dark:border-pink-900/40 flex justify-between items-center">
                  <span className="text-[10px] font-bold text-pink-400 dark:text-pink-300 uppercase tracking-widest italic">Obrigada por escolher a Patty! 🌸</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Orders;
