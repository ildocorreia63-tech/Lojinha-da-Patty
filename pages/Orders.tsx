
import React from 'react';
import { Order, Product } from '../types';
import { Link } from 'react-router-dom';

interface OrdersProps {
  orders: Order[];
  products: Product[];
  onAddToCart: (p: Product, quantity: number) => void;
  triggerToast: (msg: string) => void;
}

const Orders: React.FC<OrdersProps> = ({ orders, products, onAddToCart, triggerToast }) => {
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

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[40px] border border-dashed border-pink-200 animate-in fade-in duration-500">
        <div className="bg-pink-50 w-24 h-24 rounded-full flex items-center justify-center text-pink-300 text-4xl mb-6">
          <i className="fa-solid fa-receipt"></i>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Sem pedidos por enquanto</h2>
        <p className="text-gray-500 mb-8 max-w-sm text-center px-4">
          Suas compras aparecerão aqui para você acompanhar e pedir de novo seus favoritos!
        </p>
        <Link to="/" className="bg-pink-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-pink-700 shadow-xl shadow-pink-100 transition-all active:scale-95">
          Explorar a Vitrine
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-gray-800 tracking-tight">Meus Pedidos</h2>
          <p className="text-gray-500">Relembre seus mimos e compre novamente.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-[32px] border border-pink-50 shadow-sm hover:shadow-md transition-all overflow-hidden">
            <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-4">
                  <span className="text-[10px] font-black bg-pink-50 text-pink-600 px-3 py-1 rounded-full uppercase tracking-widest">
                    Pedido #{order.id}
                  </span>
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                    order.status === 'Entregue' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {order.status}
                  </span>
                </div>
                
                <h3 className="font-bold text-gray-400 text-xs uppercase tracking-widest mb-4">
                  Realizado em {new Date(order.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                </h3>

                <div className="flex flex-wrap gap-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="relative group">
                      <div className="w-14 h-14 rounded-xl overflow-hidden border border-pink-50 bg-pink-50/30">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-[8px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                        {item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:text-right flex flex-col items-start md:items-end justify-between">
                <div className="mb-4">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total do Pedido</p>
                  <p className="text-2xl font-black text-gray-900">
                    {order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </p>
                </div>
                
                <button 
                  onClick={() => handleReorder(order)}
                  className="w-full md:w-auto bg-pink-50 text-pink-600 hover:bg-pink-600 hover:text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-[0.15em] transition-all flex items-center justify-center space-x-2 border border-pink-100 active:scale-95 group"
                >
                  <i className="fa-solid fa-rotate-left group-hover:rotate-[-45deg] transition-transform"></i>
                  <span>Comprar Novamente</span>
                </button>
              </div>
            </div>
            
            <div className="bg-pink-50/20 px-8 py-3 border-t border-pink-50 flex justify-between items-center">
              <span className="text-[9px] font-bold text-pink-300 uppercase tracking-widest italic">Obrigada por escolher a Patty! 🌸</span>
              <button className="text-[9px] font-black text-pink-400 hover:text-pink-600 uppercase tracking-widest">
                Ver detalhes <i className="fa-solid fa-chevron-right ml-1"></i>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
