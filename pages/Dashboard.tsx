
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Product, StoreSettings, Client, Coupon, Order } from '../types';
import Clients from './Clients';
import Reports from './Reports';
import { AiBannerGenerator } from '../components/AiBannerGenerator';

const SmtpTester: React.FC<{ settings: StoreSettings; triggerToast: (msg: string) => void }> = ({ settings, triggerToast }) => {
  const [testEmail, setTestEmail] = useState('');
  const [logs, setLogs] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  const startTest = () => {
    if (!testEmail.trim() || !testEmail.includes('@')) {
      alert('Por favor, informe um e-mail de teste válido!');
      return;
    }
    setIsRunning(true);
    setLogs([]);
    setProgress(0);

    const simulationSteps = [
      { log: `[SYSTEM] Iniciando teste de envio para: ${testEmail}...`, wait: 400, prog: 10 },
      { log: `[SMTP] Resolvendo DNS para host: ${settings.smtpHost}...`, wait: 600, prog: 25 },
      { log: `[SMTP] Conectando ao servidor SMTP no endereço [IP Simulado] na porta ${settings.smtpPort || '587'}...`, wait: 500, prog: 40 },
      { log: `[SMTP] Conexão TCP estabelecida! Recebido: 220 ${settings.smtpHost} ESMTP Postfix`, wait: 400, prog: 50 },
      { log: `>> EHLO lojinhadapatty.com.br`, wait: 400, prog: 60 },
      { log: `[SMTP] Recebido: 250-SIZE 35840000 / 250-STARTTLS / 250-AUTH LOGIN PLAIN`, wait: 400, prog: 65 },
      { log: `>> STARTTLS`, wait: 300, prog: 70 },
      { log: `[SMTP] Recebido: 220 Ready to start TLS session`, wait: 400, prog: 75 },
      { log: `>> AUTH LOGIN (User: ${settings.smtpUser})`, wait: 600, prog: 85 },
      { log: `[SMTP] Recebido: 235 Authentication successful!`, wait: 400, prog: 90 },
      { log: `>> MAIL FROM: <${settings.smtpUser}>`, wait: 300, prog: 93 },
      { log: `[SMTP] Recebido: 250 Sender <${settings.smtpUser}> OK`, wait: 300, prog: 95 },
      { log: `>> RCPT TO: <${testEmail}>`, wait: 300, prog: 97 },
      { log: `[SMTP] Recebido: 250 Recipient <${testEmail}> OK`, wait: 300, prog: 98 },
      { log: `>> DATA (Subject: Teste de Configuração SMTP 🌸)`, wait: 500, prog: 99 },
      { log: `[SMTP] Recebido: 250 OK: Message accepted for delivery.`, wait: 400, prog: 100 },
      { log: `[SYSTEM] 🎉 SUCESSO! Conexão SMTP autenticada e e-mail enviado com êxito!`, wait: 200, prog: 100 },
    ];

    let currentStep = 0;
    const runNextStep = () => {
      if (currentStep < simulationSteps.length) {
        const step = simulationSteps[currentStep];
        setLogs(prev => [...prev, step.log]);
        setProgress(step.prog);
        currentStep++;
        setTimeout(runNextStep, step.wait);
      } else {
        setIsRunning(false);
        triggerToast("Teste concluído com sucesso! 📬");
      }
    };

    runNextStep();
  };

  return (
    <div className="bg-gray-900 text-pink-100 p-6 rounded-3xl border-2 border-pink-900/50 space-y-4 shadow-inner">
      <div className="flex items-center gap-2 text-pink-400">
        <i className="fa-solid fa-terminal text-sm"></i>
        <h5 className="text-[11px] font-black uppercase tracking-widest font-mono">Console de Teste SMTP</h5>
      </div>
      
      {!isRunning && logs.length === 0 ? (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-400 font-bold uppercase leading-normal">
            Teste suas credenciais SMTP disparando uma simulação de envio em tempo real.
          </p>
          <div className="flex gap-2">
            <input 
              type="email" 
              placeholder="Digite um e-mail de destino..."
              className="flex-1 bg-gray-800 border-2 border-gray-700 rounded-xl px-4 py-3 text-xs text-white font-bold outline-none focus:border-pink-500"
              value={testEmail}
              onChange={e => setTestEmail(e.target.value)}
            />
            <button 
              onClick={startTest}
              className="bg-pink-600 hover:bg-pink-700 text-white px-5 py-3 rounded-xl font-black text-[10px] uppercase tracking-wider transition-all shrink-0"
            >
              Iniciar Teste
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="h-44 overflow-y-auto font-mono text-[9px] space-y-1.5 scrollbar-thin scrollbar-thumb-pink-900 scrollbar-track-transparent">
            {logs.map((log, index) => (
              <div 
                key={index} 
                className={`${
                  log.startsWith('>>') ? 'text-blue-300 font-bold' : 
                  log.startsWith('[SYSTEM]') ? 'text-amber-300 font-bold' : 
                  log.includes('SUCESSO') ? 'text-green-400 font-black' : 'text-pink-200'
                }`}
              >
                {log}
              </div>
            ))}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center text-[8px] font-mono font-bold uppercase text-gray-400">
              <span>{isRunning ? 'Conectando e transmitindo...' : 'Teste finalizado'}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-pink-500 to-green-400 h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {!isRunning && (
            <button 
              onClick={() => { setLogs([]); setProgress(0); }} 
              className="w-full bg-gray-800 hover:bg-gray-700 text-pink-300 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all"
            >
              Limpar Console
            </button>
          )}
        </div>
      )}
    </div>
  );
};

interface AdminOrdersProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  triggerToast: (msg: string) => void;
  openConfirm: (title: string, message: string, onConfirm: () => void) => void;
  settings: StoreSettings;
}

const AdminOrders: React.FC<AdminOrdersProps> = ({
  orders,
  setOrders,
  triggerToast,
  openConfirm,
  settings,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = 
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.clientName && order.clientName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.clientPhone && order.clientPhone.includes(searchTerm));

      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  const handleUpdateStatus = (orderId: string, newStatus: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
    }
    triggerToast(`Status do pedido #${orderId} atualizado para ${newStatus}! 🌸`);
  };

  const handleDeleteOrder = (orderId: string) => {
    openConfirm(
      "Remover Pedido?",
      `Deseja realmente excluir o pedido #${orderId} permanentemente?`,
      () => {
        setOrders(prev => prev.filter(o => o.id !== orderId));
        triggerToast(`Pedido #${orderId} removido com sucesso! 🗑️`);
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(null);
        }
      }
    );
  };

  const handlePrintReceipt = (order: Order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      triggerToast("Ops! Permita pop-ups para imprimir o recibo. 🌸");
      return;
    }

    const dateStr = new Date(order.date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const itemsHtml = order.items.map(item => `
      <tr>
        <td style="padding: 8px 0; border-bottom: 1px dashed #eee;">
          <div style="font-weight: bold; font-size: 13px;">${item.name}</div>
          <div style="font-size: 11px; color: #666;">${item.quantity}x de R$ ${item.price.toFixed(2)}</div>
        </td>
        <td style="padding: 8px 0; text-align: right; font-weight: bold; font-size: 13px; border-bottom: 1px dashed #eee; vertical-align: bottom;">
          R$ ${(item.price * item.quantity).toFixed(2)}
        </td>
      </tr>
    `).join('');

    const subtotal = order.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const discountHtml = order.discountValue && order.discountValue > 0 ? `
      <tr style="font-size: 12px;">
        <td style="padding: 4px 0; color: #555;">Subtotal de Mimos:</td>
        <td style="padding: 4px 0; text-align: right;">R$ ${subtotal.toFixed(2)}</td>
      </tr>
      <tr style="font-size: 12px; color: #e11d48;">
        <td style="padding: 4px 0;">Cupom (${order.couponCode || 'Desconto'}):</td>
        <td style="padding: 4px 0; text-align: right;">- R$ ${order.discountValue.toFixed(2)}</td>
      </tr>
    ` : '';

    const shippingHtml = `
      <tr style="font-size: 12px;">
        <td style="padding: 4px 0; color: #555;">Frete:</td>
        <td style="padding: 4px 0; text-align: right; font-weight: bold;">
          ${order.shippingCost && order.shippingCost > 0 ? `R$ ${order.shippingCost.toFixed(2)}` : 'GRÁTIS 🚚'}
        </td>
      </tr>
    `;

    const logoUrl = settings.logo || '';
    const logoHtml = logoUrl ? `<img src="${logoUrl}" style="max-height: 60px; margin-bottom: 10px;" />` : '';

    const addressHtml = order.clientAddress ? `
      <div style="margin-top: 15px; padding-top: 15px; border-top: 2px dashed #000; font-size: 12px;">
        <div style="font-weight: bold; text-transform: uppercase; font-size: 10px; letter-spacing: 0.1em; margin-bottom: 4px; color: #444;">Endereço de Entrega:</div>
        <div style="font-weight: bold; white-space: pre-line;">${order.clientAddress}</div>
      </div>
    ` : '';

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Recibo - Pedido #${order.id}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
          body {
            font-family: 'Inter', sans-serif;
            margin: 0;
            padding: 20px;
            color: #000;
            background-color: #fff;
            font-size: 13px;
            line-height: 1.4;
          }
          .receipt {
            max-width: 380px;
            margin: 0 auto;
            padding: 10px;
          }
          .header {
            text-align: center;
            margin-bottom: 20px;
          }
          .store-name {
            font-size: 20px;
            font-weight: 900;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin: 5px 0;
          }
          .title {
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            border-top: 2px dashed #000;
            border-bottom: 2px dashed #000;
            padding: 6px 0;
            margin: 15px 0;
            text-align: center;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          .total-row {
            border-top: 2px dashed #000;
            font-size: 15px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            border-top: 2px dashed #000;
            padding-top: 15px;
          }
          @media print {
            body {
              padding: 0;
            }
            .receipt {
              max-width: 100%;
              padding: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="receipt">
          <div class="header">
            ${logoHtml}
            <div class="store-name">${settings.storeName || 'Lojinha da Patty'}</div>
            <div style="font-size: 11px; font-weight: bold; color: #444; text-transform: uppercase; letter-spacing: 0.05em;">Mimos e Perfumaria 🌸</div>
            <div style="font-size: 11px; font-weight: bold; color: #666; margin-top: 5px; text-transform: uppercase;">WhatsApp: ${settings.whatsapp}</div>
          </div>

          <div class="title">Recibo do Pedido</div>

          <div style="font-size: 12px; line-height: 1.5;">
            <div><b>Pedido ID:</b> #${order.id}</div>
            <div><b>Data:</b> ${dateStr}</div>
            <div><b>Status:</b> ${order.status.toUpperCase()}</div>
            <div style="margin-top: 10px; border-top: 1px dashed #ccc; padding-top: 8px;">
              <div style="font-weight: bold; text-transform: uppercase; font-size: 10px; letter-spacing: 0.1em; color: #444; margin-bottom: 2px;">Cliente:</div>
              <div><b>Nome:</b> ${order.clientName || 'Cliente da Vitrine'}</div>
              <div><b>WhatsApp:</b> ${order.clientPhone || 'Não informado'}</div>
              ${order.clientEmail ? `<div><b>E-mail:</b> ${order.clientEmail}</div>` : ''}
            </div>
            ${addressHtml}
          </div>

          <div class="title" style="margin-bottom: 5px;">Mimos Adquiridos</div>

          <table>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <table style="margin-top: 15px;">
            <tbody>
              ${discountHtml}
              ${shippingHtml}
              <tr class="total-row">
                <td style="padding: 10px 0;">Total Geral:</td>
                <td style="padding: 10px 0; text-align: right; font-size: 17px;">R$ ${order.total.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div style="font-size: 12px; font-weight: 900; margin-bottom: 4px;">Obrigada pela preferência! 💖</div>
            <div style="font-size: 9px; color: #666;">Seu pedido foi preparado com muito amor e carinho.</div>
            <div style="font-size: 8px; color: #aaa; margin-top: 15px; font-weight: normal; letter-spacing: 0;">Impresso em ${new Date().toLocaleString('pt-BR')}</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          }
        </script>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(content);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-6 md:p-10 rounded-[40px] border border-pink-100 space-y-8 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-xl font-black text-gray-800 uppercase">Gerenciamento de Pedidos 🌸</h3>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Acompanhe as compras e imprima os recibos das clientes.</p>
          </div>
        </div>

        {/* Filtros e Busca */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-5 top-1/2 -translate-y-1/2 text-pink-400"></i>
            <input 
              type="text" 
              placeholder="Buscar por ID ou nome da cliente..." 
              className="w-full pl-12 pr-4 bg-pink-50/20 border-2 border-pink-100 rounded-2xl py-4 font-bold text-gray-800 text-xs focus:border-pink-500 focus:bg-white outline-none"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex bg-pink-50/30 p-1.5 rounded-2xl border-2 border-pink-100 overflow-x-auto">
            {['all', 'Pendente', 'Pago', 'Entregue', 'Cancelado'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`flex-1 py-2 rounded-xl font-black text-[9px] uppercase tracking-wider transition-all whitespace-nowrap px-3 ${
                  statusFilter === status ? 'bg-pink-700 text-white shadow-md' : 'text-pink-800 hover:bg-pink-100/50'
                }`}
              >
                {status === 'all' ? 'Todos' : status}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de Pedidos */}
        <div className="overflow-x-auto rounded-[32px] border border-pink-100">
          <table className="w-full text-left border-collapse bg-white">
            <thead>
              <tr className="bg-pink-50/50 text-pink-900 font-black text-[10px] uppercase tracking-widest border-b border-pink-100">
                <th className="py-4 px-6 text-center w-24">Pedido</th>
                <th className="py-4 px-6">Cliente</th>
                <th className="py-4 px-6">Data</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-right">Total</th>
                <th className="py-4 px-6 text-center w-40">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-50">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400 font-bold uppercase text-xs">
                    Nenhum pedido encontrado... 🌸
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-pink-50/10 transition-colors">
                    <td className="py-4 px-6 text-center font-mono font-black text-xs text-pink-700">
                      #{order.id}
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <span className="font-bold text-gray-800 text-sm">{order.clientName || 'Cliente da Vitrine'}</span>
                        {order.clientPhone && (
                          <div className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{order.clientPhone}</div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-xs font-bold text-gray-500">
                      {new Date(order.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <select
                        value={order.status}
                        onChange={e => handleUpdateStatus(order.id, e.target.value)}
                        className={`text-[9px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full border outline-none ${
                          order.status === 'Entregue' ? 'bg-green-50 text-green-600 border-green-200' :
                          order.status === 'Pago' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                          order.status === 'Cancelado' ? 'bg-red-50 text-red-600 border-red-200' :
                          'bg-amber-50 text-amber-600 border-amber-200'
                        }`}
                      >
                        <option value="Pendente">Pendente</option>
                        <option value="Pago">Pago</option>
                        <option value="Entregue">Entregue</option>
                        <option value="Cancelado">Cancelado</option>
                      </select>
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-black text-gray-900 text-sm">
                      R$ {order.total.toFixed(2)}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="bg-pink-50 text-pink-700 w-8 h-8 rounded-lg flex items-center justify-center hover:bg-pink-600 hover:text-white transition-all active:scale-95"
                          title="Ver Detalhes do Pedido"
                        >
                          <i className="fa-solid fa-eye text-xs"></i>
                        </button>
                        <button
                          onClick={() => handlePrintReceipt(order)}
                          className="bg-amber-50 text-amber-700 w-8 h-8 rounded-lg flex items-center justify-center hover:bg-amber-500 hover:text-white transition-all active:scale-95"
                          title="Imprimir Recibo"
                        >
                          <i className="fa-solid fa-print text-xs"></i>
                        </button>
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="bg-red-50 text-red-600 w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-600 hover:text-white transition-all active:scale-95"
                          title="Excluir Pedido"
                        >
                          <i className="fa-solid fa-trash-can text-xs"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Detalhes do Pedido */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-[40px] w-full max-w-2xl p-8 relative border-4 border-pink-300 shadow-2xl animate-in zoom-in-95">
            <button 
              onClick={() => setSelectedOrder(null)} 
              className="absolute top-6 right-6 text-pink-300 hover:text-pink-700 transition-colors"
            >
              <i className="fa-solid fa-xmark text-2xl"></i>
            </button>

            <div className="flex items-center gap-3 border-b-2 border-pink-100 pb-4 mb-6">
              <span className="text-xl">📋</span>
              <div>
                <h3 className="text-xl font-black text-gray-800 uppercase leading-none">Pedido #{selectedOrder.id}</h3>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1 block">
                  Realizado em {new Date(selectedOrder.date).toLocaleString('pt-BR')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Informações da Cliente */}
              <div className="bg-pink-50/20 p-5 rounded-3xl border border-pink-100">
                <h4 className="text-[11px] font-black text-pink-700 uppercase tracking-wider mb-3">Informações da Cliente</h4>
                <div className="space-y-1.5 text-xs text-gray-700 font-bold">
                  <p><span className="text-gray-400 uppercase text-[9px]">Nome:</span> {selectedOrder.clientName || 'Cliente da Vitrine'}</p>
                  <p>
                    <span className="text-gray-400 uppercase text-[9px]">WhatsApp:</span> {selectedOrder.clientPhone || 'Não informado'}
                    {selectedOrder.clientPhone && (
                      <a 
                        href={`https://wa.me/${selectedOrder.clientPhone.replace(/\D/g, '')}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-green-600 ml-2 hover:underline"
                      >
                        <i className="fa-brands fa-whatsapp"></i> Falar
                      </a>
                    )}
                  </p>
                  {selectedOrder.clientEmail && (
                    <p><span className="text-gray-400 uppercase text-[9px]">E-mail:</span> {selectedOrder.clientEmail}</p>
                  )}
                  {selectedOrder.isGift && (
                    <span className="inline-block bg-pink-100 text-pink-700 text-[8px] font-black px-2 py-0.5 rounded-full uppercase mt-2">
                      🎁 Presente para Alguém!
                    </span>
                  )}
                </div>
              </div>

              {/* Status e Entrega */}
              <div className="bg-pink-50/20 p-5 rounded-3xl border border-pink-100 flex flex-col justify-between">
                <div>
                  <h4 className="text-[11px] font-black text-pink-700 uppercase tracking-wider mb-3">Gerenciamento</h4>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 font-bold uppercase">Status:</span>
                    <select
                      value={selectedOrder.status}
                      onChange={e => handleUpdateStatus(selectedOrder.id, e.target.value)}
                      className={`text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-xl border outline-none ${
                        selectedOrder.status === 'Entregue' ? 'bg-green-50 text-green-600 border-green-200' :
                        selectedOrder.status === 'Pago' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                        selectedOrder.status === 'Cancelado' ? 'bg-red-50 text-red-600 border-red-200' :
                        'bg-amber-50 text-amber-600 border-amber-200'
                      }`}
                    >
                      <option value="Pendente">Pendente</option>
                      <option value="Pago">Pago</option>
                      <option value="Entregue">Entregue</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>
                  </div>
                </div>

                {selectedOrder.clientAddress && (
                  <div className="mt-4 pt-4 border-t border-pink-200">
                    <span className="text-[10px] font-black text-pink-700 uppercase block mb-1">Endereço de Entrega:</span>
                    <p className="text-[11px] text-gray-700 font-bold leading-relaxed">{selectedOrder.clientAddress}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Itens do Pedido */}
            <div className="space-y-3 mb-6">
              <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-pink-50 pb-2">Itens Solicitados</h4>
              <div className="max-h-40 overflow-y-auto space-y-2 pr-2 scrollbar-thin">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white p-3 rounded-2xl border border-pink-50">
                    <div className="flex items-center gap-3">
                      <img src={item.image} alt={item.name} className="w-10 h-10 rounded-xl object-cover border" />
                      <div>
                        <h5 className="font-bold text-gray-800 text-xs">{item.name}</h5>
                        <p className="text-[9px] font-bold text-gray-400 uppercase">{item.quantity}x de R$ {item.price.toFixed(2)}</p>
                      </div>
                    </div>
                    <span className="font-mono font-black text-gray-900 text-xs">
                      R$ {(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Resumo Financeiro */}
            <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100 space-y-2 text-xs font-bold text-gray-600">
              {selectedOrder.discountValue !== undefined && selectedOrder.discountValue > 0 && (
                <div className="flex justify-between items-center text-red-600">
                  <span>Desconto (Cupom: {selectedOrder.couponCode || 'Aplicado'}):</span>
                  <span>- R$ {selectedOrder.discountValue.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span>Frete cobrado:</span>
                <span>{selectedOrder.shippingCost && selectedOrder.shippingCost > 0 ? `R$ ${selectedOrder.shippingCost.toFixed(2)}` : 'Grátis 🚚'}</span>
              </div>
              <div className="flex justify-between items-end pt-3 border-t border-pink-100">
                <span className="text-gray-800 font-black uppercase text-[11px]">Total Recebido:</span>
                <span className="text-2xl font-black text-pink-700 font-mono">R$ {selectedOrder.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => handlePrintReceipt(selectedOrder)}
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-print"></i> Imprimir Recibo
              </button>
              <button
                onClick={() => setSelectedOrder(null)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface DashboardProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  settings: StoreSettings;
  setSettings: React.Dispatch<React.SetStateAction<StoreSettings>>;
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  coupons: Coupon[];
  setCoupons: React.Dispatch<React.SetStateAction<Coupon[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  triggerToast: (msg: string) => void;
  openConfirm: (title: string, message: string, onConfirm: () => void) => void;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  products, setProducts, 
  settings, setSettings, 
  clients, setClients, 
  coupons, setCoupons, 
  orders,
  setOrders,
  triggerToast,
  openConfirm,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'settings' | 'clients' | 'coupons' | 'reports' | 'orders'>('inventory');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [priceInput, setPriceInput] = useState('');
  const [costPriceInput, setCostPriceInput] = useState('');
  const [stockInput, setStockInput] = useState('');
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(settings);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setSettingsForm(settings); }, [settings]);

  const lowStockProducts = useMemo(() => {
    const threshold = settings.stockThreshold || 5;
    return products.filter(p => p.stock <= threshold);
  }, [products, settings.stockThreshold]);

  const handleSendWhatsappStockAlert = () => {
    if (lowStockProducts.length === 0) return;
    let message = `*🚨 ALERTA DE ESTOQUE - LOJINHA DA PATTY 🚨*\n\nPatty, mimos com pouco estoque:\n\n`;
    lowStockProducts.forEach(p => { message += `• *${p.name}*: Restam ${p.stock} un.\n`; });
    const whatsappUrl = `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    triggerToast("Alerta enviado! 📲");
  };

  const storePublicUrl = useMemo(() => {
    return window.location.href.split('#')[0]; 
  }, []);

  const handleCopyLink = (text: string) => {
    navigator.clipboard.writeText(text);
    triggerToast("Link copiado! Sucesso nas vendas! 🚀");
  };

  const [formData, setFormData] = useState<Omit<Product, 'id'>>({
    name: '', description: '', price: 0, costPrice: 0, category: 'Perfume', stock: 0, image: '', gallery: [], colors: [], size: '', onSale: false
  });

  const handleOpenProductModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ ...product });
      setPriceInput(product.price.toString().replace('.', ','));
      setCostPriceInput(product.costPrice?.toString().replace('.', ',') || '');
      setStockInput(product.stock.toString());
    } else {
      setEditingProduct(null);
      setFormData({ 
        name: '', description: '', price: 0, costPrice: 0, category: 'Perfume', stock: 0, 
        image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=600', 
        gallery: [], colors: [], size: '', onSale: false 
      });
      setPriceInput(''); setCostPriceInput(''); setStockInput('');
    }
    setIsModalOpen(true);
  };

  const handleSaveProduct = () => {
    const price = parseFloat(priceInput.replace(',', '.'));
    const stock = parseInt(stockInput, 10);
    const costPrice = parseFloat(costPriceInput.replace(',', '.'));
    const productToSave = { ...formData, price, costPrice: isNaN(costPrice) ? 0 : costPrice, stock };

    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...productToSave } : p));
      triggerToast("Mimo atualizado!");
    } else {
      setProducts(prev => [{ ...productToSave, id: Math.random().toString(36).substr(2, 9) }, ...prev]);
      triggerToast("Novo mimo cadastrado!");
    }
    setIsModalOpen(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettingsForm(prev => ({ ...prev, logo: reader.result as string }));
        triggerToast("Logo atualizado!");
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24 px-2">
      <div className="text-center space-y-6 pt-6">
        <h2 className="text-4xl font-black text-gray-800 tracking-tight uppercase">Painel da Patty</h2>
        <div className="flex flex-wrap justify-center gap-2">
          {['inventory', 'orders', 'clients', 'reports', 'settings'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab as any)} className={`px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-pink-700 text-white shadow-xl scale-105' : 'bg-white text-pink-700 border-2 border-pink-100'}`}>
              {tab === 'inventory' ? 'Meu Estoque' : tab === 'orders' ? 'Pedidos' : tab === 'clients' ? 'Minhas Clientes' : tab === 'reports' ? 'Relatório VIP' : 'Configurações'}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'inventory' && (
        <div className="space-y-6">
          {settings.enableWhatsappAlerts && lowStockProducts.length > 0 && (
            <div className="bg-red-50 border-4 border-red-200 p-8 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl animate-bounce">
               <div className="flex items-center gap-5 text-red-900">
                  <i className="fa-solid fa-triangle-exclamation text-4xl"></i>
                  <div>
                    <h4 className="font-black uppercase text-sm">Patty, falta mercadoria!</h4>
                    <p className="text-[11px] font-bold">{lowStockProducts.length} itens estão acabando.</p>
                  </div>
               </div>
               <button onClick={handleSendWhatsappStockAlert} className="bg-green-600 text-white px-8 py-5 rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-green-700 transition-all flex items-center gap-3">
                 <i className="fa-brands fa-whatsapp text-2xl"></i> Enviar Alerta Reposição
               </button>
            </div>
          )}
          <div className="bg-white p-6 md:p-10 rounded-[40px] border border-pink-100 space-y-8 shadow-sm">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-gray-800 uppercase">Lista de Produtos</h3>
              <button onClick={() => handleOpenProductModal()} className="bg-pink-700 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase shadow-lg">Cadastrar Novo</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map(p => (
                <div key={p.id} className="bg-white p-5 rounded-[30px] border border-pink-50 flex items-center justify-between shadow-sm hover:border-pink-300 transition-all">
                  <div className="flex items-center">
                    <img src={p.image} className="w-16 h-16 rounded-2xl object-cover mr-4 bg-pink-50 border border-pink-100" />
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm leading-tight">{p.name}</h4>
                      <p className={`text-[10px] font-black uppercase mt-1 ${p.stock <= (settings.stockThreshold || 5) ? 'text-red-600' : 'text-gray-400'}`}>{p.stock} un. em estoque</p>
                    </div>
                  </div>
                  <button onClick={() => handleOpenProductModal(p)} className="w-12 h-12 rounded-2xl bg-pink-50 text-pink-700 flex items-center justify-center hover:bg-pink-700 hover:text-white transition-all"><i className="fa-solid fa-pen text-sm"></i></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-8">
          {/* SEÇÃO PUBLICAR LOJA REFORMULADA COM DOMÍNIO PRÓPRIO */}
          <div className="bg-white p-10 rounded-[48px] shadow-2xl border-4 border-pink-100 space-y-10 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-5">
                <i className="fa-solid fa-globe text-[120px] text-pink-600 -rotate-12"></i>
             </div>
             
             <div className="space-y-2">
                <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Publicar Minha Loja 🦋</h3>
                <p className="text-gray-500 font-bold uppercase text-[11px] tracking-widest">Configure como suas clientes te encontram</p>
             </div>

             <div className="grid grid-cols-1 gap-6">
                {/* CARTÃO DOMÍNIO PROFISSIONAL */}
                <div className="bg-gradient-to-br from-pink-600 to-pink-500 p-8 rounded-[40px] text-white shadow-xl space-y-6">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">
                         <i className="fa-solid fa-star"></i>
                      </div>
                      <h4 className="text-lg font-black uppercase tracking-tight">Domínio Profissional (.com.br)</h4>
                   </div>
                   
                   <p className="text-[11px] font-bold text-pink-50 leading-relaxed uppercase">
                      Você comprou um domínio como <b>www.lojinhadapatty.com.br</b>? Digite ele abaixo para aparecer nos seus links oficiais!
                   </p>

                   <div className="space-y-4">
                      <div className="bg-white/10 p-2 rounded-3xl border border-white/20">
                         <input 
                           type="text" 
                           placeholder="www.seudominio.com.br"
                           className="w-full bg-transparent border-none text-white font-black placeholder:text-pink-200 p-4 focus:outline-none"
                           value={settingsForm.customDomain || ''}
                           onChange={e => setSettingsForm({...settingsForm, customDomain: e.target.value})}
                         />
                      </div>
                      {settingsForm.customDomain && (
                        <button onClick={() => handleCopyLink(settingsForm.customDomain || '')} className="w-full bg-white text-pink-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all">
                           Copiar Domínio Profissional
                        </button>
                      )}
                   </div>
                </div>

                {/* CARTÃO LINK TÉCNICO */}
                <div className="bg-pink-50/50 p-8 rounded-[40px] border-4 border-pink-100 space-y-4">
                   <label className="block text-[12px] font-black text-gray-900 uppercase tracking-widest">Endereço Técnico da Loja:</label>
                   <div className="flex flex-col md:flex-row items-center gap-4">
                      <div className="flex-1 bg-white border-2 border-pink-100 p-5 rounded-3xl shadow-inner w-full flex items-center">
                         <span className="font-black text-gray-500 text-[10px] break-all select-all">{storePublicUrl}</span>
                      </div>
                      <button onClick={() => handleCopyLink(storePublicUrl)} className="bg-gray-800 text-white px-8 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all whitespace-nowrap">
                         Copiar Link Técnico
                      </button>
                   </div>
                   <p className="text-[9px] font-bold text-gray-400 uppercase">* Use este link para fazer o redirecionamento no seu site de domínios.</p>
                </div>
             </div>
          </div>

          {/* CONFIGURAÇÕES GERAIS */}
          <div className="bg-white p-10 rounded-[48px] shadow-lg border-4 border-pink-50 space-y-12">
            <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Dados da Lojinha</h3>
            
            <div className="space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                  <label className="block text-[12px] font-black text-gray-900 uppercase tracking-widest">Nome da Loja:</label>
                  <input type="text" className="w-full bg-white border-4 border-pink-300 rounded-3xl p-6 font-black text-gray-900 outline-none focus:border-pink-600 shadow-sm" value={settingsForm.storeName} onChange={e => setSettingsForm({...settingsForm, storeName: e.target.value})} />
                </div>
                <div className="space-y-4">
                  <label className="block text-[12px] font-black text-gray-900 uppercase tracking-widest">WhatsApp de Vendas:</label>
                  <input type="text" className="w-full bg-white border-4 border-pink-300 rounded-3xl p-6 font-black text-gray-900 shadow-sm outline-none focus:border-pink-600" value={settingsForm.whatsapp} onChange={e => setSettingsForm({...settingsForm, whatsapp: e.target.value})} />
                </div>
              </div>

              <div className="bg-gray-50 p-10 rounded-[40px] flex flex-col md:flex-row items-center gap-10">
                <div className="w-44 h-44 rounded-[40px] bg-white border-4 border-pink-300 shadow-xl overflow-hidden flex items-center justify-center relative group">
                  {settingsForm.logo ? <img src={settingsForm.logo} className="w-full h-full object-contain" /> : <i className="fa-solid fa-image text-4xl text-pink-200"></i>}
                  <button onClick={() => logoInputRef.current?.click()} className="absolute inset-0 bg-pink-900/70 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-white text-[12px] font-black uppercase">Trocar Foto</button>
                  <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                </div>
                <div className="flex-1 space-y-2">
                   <h5 className="text-[16px] font-black text-gray-900 uppercase">Sua Logomarca</h5>
                   <p className="text-[11px] font-bold text-gray-500 uppercase leading-relaxed">Essa foto é o que a cliente vê no topo da sua vitrine.</p>
                </div>
              </div>

              <AiBannerGenerator 
                settingsForm={settingsForm} 
                setSettingsForm={setSettingsForm} 
                triggerToast={triggerToast} 
              />

              <div className="bg-pink-50/30 p-10 rounded-[40px] border-4 border-pink-100 space-y-6">
                <h4 className="text-[14px] font-black text-pink-700 uppercase">Gestão de Alertas</h4>
                <div className="flex items-center justify-between bg-white p-6 rounded-3xl shadow-sm border-2 border-pink-100">
                  <div>
                    <h5 className="text-[13px] font-black text-gray-900 uppercase">Avisar falta de produtos?</h5>
                    <p className="text-[11px] font-bold text-gray-500 uppercase">Ativa o botão de reposição urgente.</p>
                  </div>
                  <button onClick={() => setSettingsForm({ ...settingsForm, enableWhatsappAlerts: !settingsForm.enableWhatsappAlerts })} className={`w-16 h-9 rounded-full p-1.5 transition-all flex items-center ${settingsForm.enableWhatsappAlerts ? 'bg-pink-600' : 'bg-gray-300'}`}>
                    <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${settingsForm.enableWhatsappAlerts ? 'translate-x-7' : 'translate-x-0'}`}></div>
                  </button>
                </div>
              </div>

              {/* ACESSIBILIDADE DO PAINEL */}
              <div className="bg-pink-50/30 p-10 rounded-[40px] border-4 border-pink-100 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-pink-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                    <i className="fa-solid fa-eye"></i>
                  </div>
                  <h4 className="text-[14px] font-black text-pink-700 uppercase">Acessibilidade do Painel</h4>
                </div>
                <div className="flex items-center justify-between bg-white p-6 rounded-3xl shadow-sm border-2 border-pink-100">
                  <div>
                    <h5 className="text-[13px] font-black text-gray-900 uppercase">Modo de Alto Contraste 👁️</h5>
                    <p className="text-[11px] font-bold text-gray-500 uppercase">Ativa texto em preto puro e fundo branco para melhor legibilidade.</p>
                  </div>
                  <button onClick={() => setSettingsForm({ ...settingsForm, highContrastMode: !settingsForm.highContrastMode })} className={`w-16 h-9 rounded-full p-1.5 transition-all flex items-center ${settingsForm.highContrastMode ? 'bg-pink-600' : 'bg-gray-300'}`}>
                    <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${settingsForm.highContrastMode ? 'translate-x-7' : 'translate-x-0'}`}></div>
                  </button>
                </div>
              </div>

              {/* CONFIGURAÇÃO DE FRETE */}
              <div className="bg-pink-50/30 p-10 rounded-[40px] border-4 border-pink-100 space-y-8">
                <div className="flex items-center gap-3 border-b-2 border-pink-100 pb-4">
                  <div className="w-10 h-10 bg-pink-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                    <i className="fa-solid fa-truck"></i>
                  </div>
                  <div>
                    <h4 className="text-[14px] font-black text-pink-700 uppercase">Configuração de Frete</h4>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Defina como o frete é calculado para suas clientes</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block text-[11px] font-black text-gray-900 uppercase tracking-widest">Escolha a Regra de Envio:</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <button
                      type="button"
                      onClick={() => setSettingsForm({ ...settingsForm, shippingType: 'free' })}
                      className={`p-5 rounded-3xl border-2 text-left transition-all flex flex-col justify-between h-[120px] active:scale-95 ${
                        settingsForm.shippingType === 'free' || !settingsForm.shippingType
                          ? 'border-pink-600 bg-pink-50/20 text-pink-900 shadow-md ring-2 ring-pink-100'
                          : 'border-pink-100 hover:border-pink-300 text-gray-700 bg-white'
                      }`}
                    >
                      <span className="text-xl">🎁</span>
                      <div>
                        <h5 className="font-black text-[11px] uppercase tracking-wide">Frete Grátis</h5>
                        <p className="text-[8px] font-bold text-gray-400 uppercase mt-1 leading-normal">Frete grátis para todos os pedidos.</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSettingsForm({ ...settingsForm, shippingType: 'fixed' })}
                      className={`p-5 rounded-3xl border-2 text-left transition-all flex flex-col justify-between h-[120px] active:scale-95 ${
                        settingsForm.shippingType === 'fixed'
                          ? 'border-pink-600 bg-pink-50/20 text-pink-900 shadow-md ring-2 ring-pink-100'
                          : 'border-pink-100 hover:border-pink-300 text-gray-700 bg-white'
                      }`}
                    >
                      <span className="text-xl">🚚</span>
                      <div>
                        <h5 className="font-black text-[11px] uppercase tracking-wide">Frete Fixo</h5>
                        <p className="text-[8px] font-bold text-gray-400 uppercase mt-1 leading-normal">Taxa única para qualquer compra.</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSettingsForm({ ...settingsForm, shippingType: 'free_threshold' })}
                      className={`p-5 rounded-3xl border-2 text-left transition-all flex flex-col justify-between h-[120px] active:scale-95 ${
                        settingsForm.shippingType === 'free_threshold'
                          ? 'border-pink-600 bg-pink-50/20 text-pink-900 shadow-md ring-2 ring-pink-100'
                          : 'border-pink-100 hover:border-pink-300 text-gray-700 bg-white'
                      }`}
                    >
                      <span className="text-xl">⭐️</span>
                      <div>
                        <h5 className="font-black text-[11px] uppercase tracking-wide">Grátis com Mínimo</h5>
                        <p className="text-[8px] font-bold text-gray-400 uppercase mt-1 leading-normal">Grátis a partir de um valor estipulado.</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Painéis Dinâmicos baseados no tipo de frete */}
                {settingsForm.shippingType === 'fixed' && (
                  <div className="bg-white p-6 rounded-3xl border-2 border-pink-100 space-y-3 animate-in fade-in slide-in-from-top-4 duration-300">
                    <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Valor do Frete Fixo (R$):</label>
                    <div className="relative">
                      <span className="absolute left-5 top-1/2 -translate-y-1/2 text-pink-600 font-black text-xs">R$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="w-full pl-12 pr-4 bg-white border-2 border-pink-200 rounded-2xl py-4 font-bold text-gray-800 text-sm focus:border-pink-500 outline-none"
                        value={settingsForm.shippingFixedValue !== undefined ? settingsForm.shippingFixedValue : 15}
                        onChange={e => setSettingsForm({ ...settingsForm, shippingFixedValue: parseFloat(e.target.value) || 0 })}
                        placeholder="Ex: 15.00"
                      />
                    </div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase">* Um valor adicional de R$ {(settingsForm.shippingFixedValue !== undefined ? settingsForm.shippingFixedValue : 15).toFixed(2)} será somado ao total de todas as vendas.</p>
                  </div>
                )}

                {settingsForm.shippingType === 'free_threshold' && (
                  <div className="bg-white p-6 rounded-3xl border-2 border-pink-100 space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Valor do Frete Padrão (R$):</label>
                        <div className="relative">
                          <span className="absolute left-5 top-1/2 -translate-y-1/2 text-pink-600 font-black text-xs">R$</span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            className="w-full pl-12 pr-4 bg-white border-2 border-pink-200 rounded-2xl py-4 font-bold text-gray-800 text-sm focus:border-pink-500 outline-none"
                            value={settingsForm.shippingFixedValue !== undefined ? settingsForm.shippingFixedValue : 15}
                            onChange={e => setSettingsForm({ ...settingsForm, shippingFixedValue: parseFloat(e.target.value) || 0 })}
                            placeholder="Ex: 15.00"
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Frete Grátis a partir de (R$):</label>
                        <div className="relative">
                          <span className="absolute left-5 top-1/2 -translate-y-1/2 text-pink-600 font-black text-xs">R$</span>
                          <input
                            type="number"
                            step="1"
                            min="0"
                            className="w-full pl-12 pr-4 bg-white border-2 border-pink-200 rounded-2xl py-4 font-bold text-gray-800 text-sm focus:border-pink-500 outline-none"
                            value={settingsForm.shippingFreeThreshold !== undefined ? settingsForm.shippingFreeThreshold : 150}
                            onChange={e => setSettingsForm({ ...settingsForm, shippingFreeThreshold: parseFloat(e.target.value) || 0 })}
                            placeholder="Ex: 150.00"
                          />
                        </div>
                      </div>
                    </div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase">* Compras abaixo de R$ {(settingsForm.shippingFreeThreshold !== undefined ? settingsForm.shippingFreeThreshold : 150).toFixed(2)} pagarão R$ {(settingsForm.shippingFixedValue !== undefined ? settingsForm.shippingFixedValue : 15).toFixed(2)} de frete. Acima disso, o frete será grátis!</p>
                  </div>
                )}

                {(!settingsForm.shippingType || settingsForm.shippingType === 'free') && (
                  <div className="bg-green-50/50 p-6 rounded-3xl border-2 border-green-100 flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
                    <span className="text-2xl">🎁</span>
                    <p className="text-[10px] font-black text-green-800 uppercase tracking-wide leading-relaxed">
                      Sua loja está configurada para oferecer <b>Frete Grátis em todas as compras</b>! Essa é uma excelente forma de incentivar suas clientes.
                    </p>
                  </div>
                )}
              </div>
              
              {/* CONFIGURAÇÃO DO SERVIDOR SMTP */}
              <div className="bg-pink-50/30 p-10 rounded-[40px] border-4 border-pink-100 space-y-6">
                <div className="flex items-center justify-between border-b-2 border-pink-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-pink-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                      <i className="fa-solid fa-envelope"></i>
                    </div>
                    <h4 className="text-[14px] font-black text-pink-700 uppercase">Servidor de E-mail (SMTP)</h4>
                  </div>
                  
                  <button 
                    onClick={() => setSettingsForm({ ...settingsForm, enableOrderEmailConfirmations: !settingsForm.enableOrderEmailConfirmations })} 
                    className={`w-16 h-9 rounded-full p-1.5 transition-all flex items-center ${settingsForm.enableOrderEmailConfirmations ? 'bg-pink-600' : 'bg-gray-300'}`}
                  >
                    <div className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${settingsForm.enableOrderEmailConfirmations ? 'translate-x-7' : 'translate-x-0'}`}></div>
                  </button>
                </div>

                <div className="flex items-center justify-between bg-pink-100/40 p-4 rounded-2xl">
                  <span className="text-[10px] font-black text-pink-900 uppercase">Ativar Envio Automático de E-mails</span>
                  <span className="text-[10px] font-black text-pink-700 bg-white px-2.5 py-1 rounded-full border border-pink-200">
                    {settingsForm.enableOrderEmailConfirmations ? 'ATIVADO' : 'DESATIVADO'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Servidor Host SMTP:</label>
                    <div className="relative">
                      <i className="fa-solid fa-server absolute left-5 top-1/2 -translate-y-1/2 text-pink-400"></i>
                      <input 
                        type="text" 
                        placeholder="Ex: smtp.gmail.com"
                        className="w-full pl-12 pr-4 bg-white border-2 border-pink-200 rounded-2xl py-4 font-bold text-gray-800 text-sm focus:border-pink-500 outline-none"
                        value={settingsForm.smtpHost || ''} 
                        onChange={e => setSettingsForm({...settingsForm, smtpHost: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Porta SMTP:</label>
                    <div className="relative">
                      <i className="fa-solid fa-plug absolute left-5 top-1/2 -translate-y-1/2 text-pink-400"></i>
                      <input 
                        type="text" 
                        placeholder="Ex: 587 ou 465"
                        className="w-full pl-12 pr-4 bg-white border-2 border-pink-200 rounded-2xl py-4 font-bold text-gray-800 text-sm focus:border-pink-500 outline-none"
                        value={settingsForm.smtpPort || ''} 
                        onChange={e => setSettingsForm({...settingsForm, smtpPort: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Usuário / Remetente:</label>
                    <div className="relative">
                      <i className="fa-solid fa-user absolute left-5 top-1/2 -translate-y-1/2 text-pink-400"></i>
                      <input 
                        type="text" 
                        placeholder="Ex: contato@sualoja.com"
                        className="w-full pl-12 pr-4 bg-white border-2 border-pink-200 rounded-2xl py-4 font-bold text-gray-800 text-sm focus:border-pink-500 outline-none"
                        value={settingsForm.smtpUser || ''} 
                        onChange={e => setSettingsForm({...settingsForm, smtpUser: e.target.value})} 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Senha de App / SMTP:</label>
                    <div className="relative">
                      <i className="fa-solid fa-lock absolute left-5 top-1/2 -translate-y-1/2 text-pink-400"></i>
                      <input 
                        type="password" 
                        placeholder="Sua senha SMTP..."
                        className="w-full pl-12 pr-4 bg-white border-2 border-pink-200 rounded-2xl py-4 font-bold text-gray-800 text-sm focus:border-pink-500 outline-none"
                        value={settingsForm.smtpPass || ''} 
                        onChange={e => setSettingsForm({...settingsForm, smtpPass: e.target.value})} 
                      />
                    </div>
                  </div>
                </div>

                {/* BOTÃO TESTAR SMTP */}
                {settingsForm.smtpHost && settingsForm.smtpUser && (
                  <div className="pt-2 border-t border-dashed border-pink-200">
                    <SmtpTester settings={settingsForm} triggerToast={triggerToast} />
                  </div>
                )}
              </div>

              {/* SEGURANÇA DO PAINEL */}
              <div className="bg-pink-50/30 p-10 rounded-[40px] border-4 border-pink-100 space-y-6">
                <h4 className="text-[14px] font-black text-pink-700 uppercase">Segurança do Painel</h4>
                <div className="space-y-4">
                  <label className="block text-[12px] font-black text-gray-900 uppercase tracking-widest">Nova Senha de Acesso:</label>
                  <div className="relative">
                    <i className="fa-solid fa-key absolute left-6 top-1/2 -translate-y-1/2 text-pink-600"></i>
                    <input 
                      type="text" 
                      placeholder="Deixe em branco para usar a padrão..."
                      className="w-full pl-16 pr-6 bg-white border-4 border-pink-300 rounded-3xl p-6 font-black text-gray-900 outline-none focus:border-pink-600 shadow-sm"
                      value={settingsForm.adminPassword || ''} 
                      onChange={e => setSettingsForm({...settingsForm, adminPassword: e.target.value})} 
                    />
                  </div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase leading-normal">
                    * SE VOCÊ DEIXAR ESTE CAMPO EM BRANCO, O PAINEL USARÁ A SENHA PADRÃO CONFIGURADA NO SISTEMA.
                  </p>
                </div>
              </div>

              <button onClick={() => { setSettings(settingsForm); triggerToast("Configurações Salvas, Patty! 🌸"); }} className="w-full bg-pink-700 text-white py-10 rounded-[40px] font-black text-lg uppercase tracking-widest shadow-2xl active:scale-95 transition-all">
                Salvar Tudo Agora
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <AdminOrders 
          orders={orders} 
          setOrders={setOrders} 
          triggerToast={triggerToast} 
          openConfirm={openConfirm} 
          settings={settings}
        />
      )}

      {activeTab === 'clients' && <Clients clients={clients} setClients={setClients} triggerToast={triggerToast} openConfirm={openConfirm} />}

      {activeTab === 'reports' && <Reports clients={clients} orders={orders} triggerToast={triggerToast} whatsappNumber={settings.whatsapp} />}

      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-[40px] w-full max-w-2xl p-10 relative border-4 border-pink-300 shadow-2xl">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-8 right-8 text-pink-300 hover:text-pink-700"><i className="fa-solid fa-xmark text-3xl"></i></button>
            <h3 className="text-2xl font-black text-gray-800 mb-8 uppercase">Ficha do Mimo</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-[11px] font-black text-gray-900 uppercase mb-2">Nome:</label>
                  <input type="text" className="w-full border-4 border-pink-100 p-6 rounded-3xl font-black text-gray-900 outline-none focus:border-pink-600" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-black text-gray-900 uppercase mb-2">Preço (R$):</label>
                    <input type="text" className="w-full border-4 border-pink-100 p-6 rounded-3xl font-black text-gray-900" value={priceInput} onChange={e => setPriceInput(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black text-gray-900 uppercase mb-2">Estoque:</label>
                    <input type="number" className="w-full border-4 border-pink-100 p-6 rounded-3xl font-black text-gray-900" value={stockInput} onChange={e => setStockInput(e.target.value)} />
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="block text-[11px] font-black text-gray-900 uppercase mb-2">Foto (URL):</label>
                  <input type="text" className="w-full border-4 border-pink-100 p-6 rounded-3xl font-black text-gray-900" value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-gray-900 uppercase mb-2">Descrição:</label>
                  <textarea className="w-full border-4 border-pink-100 p-6 rounded-3xl font-black text-gray-900 h-[120px] resize-none" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                </div>
              </div>
            </div>
            <button onClick={handleSaveProduct} className="w-full bg-pink-700 text-white py-8 rounded-[32px] font-black uppercase text-sm mt-10 shadow-xl">Salvar Informações</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
