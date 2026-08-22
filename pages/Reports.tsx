import React, { useState, useMemo } from 'react';
import { Client, Order } from '../types';
import { HelpButton } from '../components/HelpButton';

interface ReportsProps {
  clients: Client[];
  orders: Order[];
  triggerToast: (msg: string) => void;
  whatsappNumber: string;
}

const Reports: React.FC<ReportsProps> = ({ clients, orders, triggerToast, whatsappNumber }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [vipFilter, setVipFilter] = useState<'all' | 'vip' | 'regular'>('all');
  const [sortBy, setSortBy] = useState<'totalSpent' | 'orderCount' | 'name'>('totalSpent');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Calcular estatísticas de cada cliente
  const clientStats = useMemo(() => {
    return clients.map(client => {
      // Filtrar pedidos deste cliente (ignorando cancelados)
      const clientOrders = orders.filter(o => 
        o.status !== 'Cancelado' && 
        o.clientName && 
        o.clientName.trim().toLowerCase() === client.name.trim().toLowerCase()
      );

      const totalSpent = clientOrders.reduce((sum, order) => sum + order.total, 0);
      const orderCount = clientOrders.length;

      // Classificação VIP baseada no valor gasto
      let vipTier: 'Diamante' | 'Ouro' | 'Bronze' | 'Iniciante' = 'Iniciante';
      let tierColor = 'bg-gray-100 text-gray-500 border-gray-200';
      let tierIcon = 'fa-seedling';

      if (totalSpent >= 500) {
        vipTier = 'Diamante';
        tierColor = 'bg-cyan-50 text-cyan-700 border-cyan-200';
        tierIcon = 'fa-gem';
      } else if (totalSpent >= 250) {
        vipTier = 'Ouro';
        tierColor = 'bg-amber-50 text-amber-700 border-amber-200';
        tierIcon = 'fa-crown';
      } else if (totalSpent > 0) {
        vipTier = 'Bronze';
        tierColor = 'bg-pink-50 text-pink-700 border-pink-200';
        tierIcon = 'fa-sparkles';
      }

      return {
        ...client,
        totalSpent,
        orderCount,
        vipTier,
        tierColor,
        tierIcon
      };
    });
  }, [clients, orders]);

  // Estatísticas Globais de Vendas para o Painel de Controle
  const globalStats = useMemo(() => {
    const totalSpentSum = clientStats.reduce((sum, c) => sum + c.totalSpent, 0);
    const activeClients = clientStats.filter(c => c.totalSpent > 0).length;
    const avgTicket = activeClients > 0 ? totalSpentSum / activeClients : 0;
    
    // Top Compradora
    const topClient = [...clientStats].sort((a, b) => b.totalSpent - a.totalSpent)[0] || null;
    
    // Contagem de Clientes VIP (Ouro e Diamante, acima de R$ 250)
    const vipCount = clientStats.filter(c => c.totalSpent >= 250).length;

    return {
      totalSpentSum,
      avgTicket,
      topClient,
      vipCount
    };
  }, [clientStats]);

  // Filtragem e Ordenação dos clientes
  const filteredAndSortedClients = useMemo(() => {
    let result = clientStats.filter(client => {
      const matchesSearch = 
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.phone.replace(/\D/g, '').includes(searchTerm.replace(/\D/g, '')) ||
        (client.email && client.email.toLowerCase().includes(searchTerm.toLowerCase()));

      if (!matchesSearch) return false;

      if (vipFilter === 'vip') {
        return client.totalSpent >= 250;
      }
      if (vipFilter === 'regular') {
        return client.totalSpent < 250;
      }
      return true;
    });

    // Ordenar os resultados
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'totalSpent') {
        comparison = a.totalSpent - b.totalSpent;
      } else if (sortBy === 'orderCount') {
        comparison = a.orderCount - b.orderCount;
      } else if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [clientStats, searchTerm, vipFilter, sortBy, sortOrder]);

  const toggleSort = (field: 'totalSpent' | 'orderCount' | 'name') => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleExportCSV = () => {
    if (clientStats.length === 0) {
      triggerToast("Sem dados para exportar! 🌸");
      return;
    }

    const headers = ['Posição', 'Nome', 'WhatsApp', 'E-mail', 'Qtd Pedidos', 'Total Gasto (R$)', 'Nível VIP', 'Data Cadastro'];
    
    // Ordenado sempre por total gasto para o CSV
    const sortedForCsv = [...clientStats].sort((a, b) => b.totalSpent - a.totalSpent);
    
    const rows = sortedForCsv.map((client, index) => [
      `#${index + 1}`,
      client.name,
      client.phone,
      client.email || '',
      client.orderCount,
      client.totalSpent.toFixed(2),
      client.vipTier,
      new Date(client.createdAt).toLocaleDateString('pt-BR')
    ]);

    const csvContent = [
      headers.join(';'),
      ...rows.map(e => e.join(';'))
    ].join('\n');

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Relatorio_Clientes_VIP_Patty_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Relatório exportado com sucesso! 📊");
  };

  const sendVipMessage = (clientName: string, phone: string, tier: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    let message = `Olá, ${clientName}! 🌸\n\n`;
    message += `Passando para dizer que você é uma de nossas clientes mais especiais aqui na *Lojinha da Patty*! `;
    
    if (tier === 'Diamante') {
      message += `Você atingiu o nível máximo de mimo: *Cliente VIP Diamante*! 💎\n\n`;
      message += `Como agradecimento pelo seu carinho, preparamos um cupom especial de *15% de desconto* na sua próxima comprinha: *MIMODIAMANTE*\n\n`;
    } else if (tier === 'Ouro') {
      message += `Você é uma *Cliente VIP Ouro* na nossa lojinha! 👑\n\n`;
      message += `Como agradecimento pelo seu carinho, preparamos um cupom especial de *10% de desconto* na sua próxima comprinha: *MIMOOURO*\n\n`;
    } else {
      message += `Temos muito carinho em ter você como cliente! 💖\n\n`;
      message += `Para deixar seu dia mais cheiroso e especial, use o cupom *PATTYLOVER* e ganhe um brinde surpresa no seu próximo pedido!\n\n`;
    }

    message += `Aproveite e faça uma visita na nossa vitrine digital! Beijos da Patty! 🦋`;
    
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* SEÇÃO CARDS DE ESTATÍSTICAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Gasto */}
        <div className="bg-white p-6 rounded-[36px] border-4 border-pink-100 flex items-center gap-4 shadow-sm">
          <div className="w-14 h-14 bg-pink-100 text-pink-700 rounded-2xl flex items-center justify-center text-2xl shrink-0">
            <i className="fa-solid fa-hand-holding-dollar"></i>
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Total de Vendas</p>
            <h4 className="text-xl font-black text-gray-800">R$ {globalStats.totalSpentSum.toFixed(2)}</h4>
            <p className="text-[9px] font-bold text-pink-600 mt-0.5 uppercase">Receita dos Clientes</p>
          </div>
        </div>

        {/* Ticket Médio */}
        <div className="bg-white p-6 rounded-[36px] border-4 border-pink-100 flex items-center gap-4 shadow-sm">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-2xl shrink-0">
            <i className="fa-solid fa-chart-line"></i>
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Ticket Médio</p>
            <h4 className="text-xl font-black text-gray-800">R$ {globalStats.avgTicket.toFixed(2)}</h4>
            <p className="text-[9px] font-bold text-amber-600 mt-0.5 uppercase">Gasto médio p/ cliente</p>
          </div>
        </div>

        {/* Clientes VIPs */}
        <div className="bg-white p-6 rounded-[36px] border-4 border-pink-100 flex items-center gap-4 shadow-sm">
          <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center text-2xl shrink-0">
            <i className="fa-solid fa-crown"></i>
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Clientes VIP</p>
            <h4 className="text-xl font-black text-gray-800">{globalStats.vipCount}</h4>
            <p className="text-[9px] font-bold text-purple-600 mt-0.5 uppercase">Compraram &gt; R$ 250</p>
          </div>
        </div>

        {/* Top Compradora */}
        <div className="bg-gradient-to-br from-pink-600 to-pink-500 p-6 rounded-[36px] flex items-center gap-4 shadow-lg text-white">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl shrink-0">
            <i className="fa-solid fa-trophy text-amber-300"></i>
          </div>
          <div className="overflow-hidden">
            <p className="text-[9px] font-black text-pink-100 uppercase tracking-wider">Estrela da Lojinha ⭐</p>
            <h4 className="text-md font-black truncate leading-tight">{globalStats.topClient ? globalStats.topClient.name : 'Nenhuma'}</h4>
            <p className="text-[9px] font-black text-yellow-200 uppercase mt-0.5">
              {globalStats.topClient ? `R$ ${globalStats.topClient.totalSpent.toFixed(2)}` : 'Sem pedidos'}
            </p>
          </div>
        </div>

      </div>

      {/* PAINEL PRINCIPAL COM TABELA DE RELATÓRIO */}
      <div className="bg-white p-6 md:p-10 rounded-[48px] border-4 border-pink-100 space-y-8 shadow-sm">
        
        {/* Cabeçalho e Botão de Exportar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-pink-100 pb-6">
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight flex items-center">
              <span>Ranking de Melhores Clientes 🏆</span>
              <HelpButton section="reports" />
            </h3>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Veja quem mais valoriza seus mimos e envie cupons VIP!</p>
          </div>
          <button 
            onClick={handleExportCSV}
            className="bg-gray-800 hover:bg-gray-700 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-file-csv text-base"></i> Exportar Relatório (CSV)
          </button>
        </div>

        {/* Filtros e Busca */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Busca por texto */}
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-5 top-1/2 -translate-y-1/2 text-pink-400"></i>
            <input 
              type="text" 
              placeholder="Buscar por nome, WhatsApp..." 
              className="w-full pl-12 pr-4 bg-pink-50/20 border-2 border-pink-100 rounded-2xl py-4 font-bold text-gray-800 text-xs focus:border-pink-500 focus:bg-white outline-none"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filtro VIP */}
          <div className="flex bg-pink-50/30 p-1.5 rounded-2xl border-2 border-pink-100">
            {(['all', 'vip', 'regular'] as const).map(f => (
              <button
                key={f}
                onClick={() => setVipFilter(f)}
                className={`flex-1 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-wider transition-all ${
                  vipFilter === f ? 'bg-pink-700 text-white shadow-md' : 'text-pink-800 hover:bg-pink-100/50'
                }`}
              >
                {f === 'all' ? 'Todas' : f === 'vip' ? 'VIPs (Ouro+)' : 'Regulares'}
              </button>
            ))}
          </div>

          {/* Ordenação rápida */}
          <div className="flex gap-2">
            <button 
              onClick={() => toggleSort('totalSpent')}
              className={`flex-1 py-4 border-2 rounded-2xl font-black text-[9px] uppercase tracking-wider transition-all ${
                sortBy === 'totalSpent' ? 'bg-pink-100/50 border-pink-300 text-pink-800' : 'bg-white border-pink-100 text-gray-400 hover:border-pink-200'
              }`}
            >
              R$ Gasto {sortBy === 'totalSpent' && (sortOrder === 'desc' ? '▼' : '▲')}
            </button>
            <button 
              onClick={() => toggleSort('orderCount')}
              className={`flex-1 py-4 border-2 rounded-2xl font-black text-[9px] uppercase tracking-wider transition-all ${
                sortBy === 'orderCount' ? 'bg-pink-100/50 border-pink-300 text-pink-800' : 'bg-white border-pink-100 text-gray-400 hover:border-pink-200'
              }`}
            >
              Qtd Pedidos {sortBy === 'orderCount' && (sortOrder === 'desc' ? '▼' : '▲')}
            </button>
          </div>

        </div>

        {/* Tabela Responsiva */}
        <div className="overflow-x-auto rounded-[32px] border-4 border-pink-50">
          <table className="w-full text-left border-collapse bg-white">
            <thead>
              <tr className="bg-pink-50/50 text-pink-900 font-black text-[10px] uppercase tracking-widest border-b-2 border-pink-100">
                <th className="py-5 px-6 text-center w-16">Rank</th>
                <th className="py-5 px-6">Cliente</th>
                <th className="py-5 px-6 text-center">Pedidos</th>
                <th className="py-5 px-6 text-right">Total Gasto</th>
                <th className="py-5 px-6 text-center">Nível VIP</th>
                <th className="py-5 px-6 text-center w-36">Ações VIP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-50">
              {filteredAndSortedClients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400 font-bold uppercase text-xs">
                    Nenhuma cliente encontrada com os filtros aplicados... 🌸
                  </td>
                </tr>
              ) : (
                filteredAndSortedClients.map((client, idx) => {
                  // Calcular posição real (rank) baseada na ordenação por total gasto
                  const originalIndex = [...clientStats]
                    .sort((a, b) => b.totalSpent - a.totalSpent)
                    .findIndex(c => c.id === client.id);
                  const rank = originalIndex + 1;

                  return (
                    <tr key={client.id} className="hover:bg-pink-50/20 transition-colors group">
                      {/* Ranking */}
                      <td className="py-5 px-6 text-center">
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-black text-xs ${
                          rank === 1 ? 'bg-yellow-100 text-yellow-800 ring-2 ring-yellow-400 shadow-md' :
                          rank === 2 ? 'bg-slate-100 text-slate-800 ring-2 ring-slate-300' :
                          rank === 3 ? 'bg-amber-100 text-amber-900 ring-2 ring-amber-300' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {rank}
                        </span>
                      </td>

                      {/* Nome e Contatos */}
                      <td className="py-5 px-6">
                        <div>
                          <h5 className="font-black text-gray-800 text-sm leading-tight group-hover:text-pink-700 transition-colors">{client.name}</h5>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold text-gray-400 uppercase mt-1">
                            <span className="flex items-center gap-1">
                              <i className="fa-brands fa-whatsapp text-green-500"></i> {client.phone}
                            </span>
                            {client.email && (
                              <span className="flex items-center gap-1 truncate max-w-[150px]">
                                <i className="fa-solid fa-envelope text-pink-400"></i> {client.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Quantidade de pedidos */}
                      <td className="py-5 px-6 text-center">
                        <span className="font-mono font-black text-gray-800 bg-gray-100 px-3 py-1.5 rounded-xl text-xs">
                          {client.orderCount}
                        </span>
                      </td>

                      {/* Total gasto */}
                      <td className="py-5 px-6 text-right">
                        <span className="font-mono font-black text-gray-900 text-sm">
                          R$ {client.totalSpent.toFixed(2)}
                        </span>
                      </td>

                      {/* Selo VIP */}
                      <td className="py-5 px-6 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${client.tierColor}`}>
                          <i className={`fa-solid ${client.tierIcon} text-[8px]`}></i>
                          {client.vipTier}
                        </span>
                      </td>

                      {/* Botões de Ação */}
                      <td className="py-5 px-6 text-center">
                        <button 
                          onClick={() => sendVipMessage(client.name, client.phone, client.vipTier)}
                          title="Enviar Cupom de Agradecimento VIP via WhatsApp"
                          className="bg-green-500 hover:bg-green-600 text-white w-10 h-10 rounded-xl inline-flex items-center justify-center shadow-md active:scale-90 transition-all hover:rotate-6"
                        >
                          <i className="fa-brands fa-whatsapp text-lg"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Guia explicativa de Níveis */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-pink-50/20 p-6 rounded-3xl border-2 border-pink-50">
          <div className="space-y-1">
            <h5 className="text-[10px] font-black text-pink-900 uppercase">🏷️ Níveis VIP da Loja:</h5>
            <p className="text-[9px] font-bold text-gray-400 uppercase leading-relaxed">Os mimos valorizam quem compra!</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 flex items-center justify-center"><i className="fa-solid fa-gem text-xs"></i></span>
            <div>
              <h6 className="text-[10px] font-black text-cyan-800 uppercase">Diamante 💎</h6>
              <p className="text-[8px] font-bold text-gray-500 uppercase">Comprou ≥ R$ 500</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center"><i className="fa-solid fa-crown text-xs"></i></span>
            <div>
              <h6 className="text-[10px] font-black text-amber-800 uppercase">Ouro ⭐</h6>
              <p className="text-[8px] font-bold text-gray-500 uppercase">Comprou ≥ R$ 250</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-pink-50 text-pink-700 border border-pink-200 flex items-center justify-center"><i className="fa-solid fa-sparkles text-xs"></i></span>
            <div>
              <h6 className="text-[10px] font-black text-pink-800 uppercase">Bronze 🌸</h6>
              <p className="text-[8px] font-bold text-gray-500 uppercase">Comprou &gt; R$ 0</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Reports;
