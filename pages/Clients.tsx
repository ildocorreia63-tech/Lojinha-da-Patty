
import React, { useState } from 'react';
import { Client } from '../types';
import { HelpButton } from '../components/HelpButton';

interface ClientsProps {
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  triggerToast: (msg: string) => void;
  openConfirm: (title: string, message: string, onConfirm: () => void) => void;
}

const Clients: React.FC<ClientsProps> = ({ clients, setClients, triggerToast, openConfirm }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  const initialFormData = { name: '', phone: '', email: '', address: '', loyaltyPoints: 0 };
  const [formData, setFormData] = useState<Omit<Client, 'id' | 'createdAt'>>(initialFormData);
  
  const handleOpenModal = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      setFormData({ 
        name: client.name, 
        phone: client.phone, 
        email: client.email || '', 
        address: client.address,
        loyaltyPoints: client.loyaltyPoints || 0
      });
    } else {
      setEditingClient(null);
      setFormData(initialFormData);
    }
    setIsModalOpen(true);
  };

  const handleSave = (shouldClose = false) => {
    // Validação de campos obrigatórios
    if (!formData.name.trim() || !formData.phone.trim()) {
      alert("Nome e WhatsApp são obrigatórios! 🌸");
      return;
    }

    // Validação de formato de e-mail (se preenchido)
    if (formData.email && formData.email.trim() !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        alert("Por favor, insira um formato de e-mail válido! (ex: nome@exemplo.com) 🌸");
        return;
      }
    }

    if (editingClient) {
      setClients(prev => prev.map(c => String(c.id).trim() === String(editingClient.id).trim() ? { ...c, ...formData } : c));
      triggerToast('Cadastro atualizado! ✨');
      setIsModalOpen(false);
    } else {
      const newClient: Client = { ...formData, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
      setClients(prev => [newClient, ...prev]);
      triggerToast('Nova cliente cadastrada! 💖');
      
      // Limpa os campos automaticamente para facilitar o próximo cadastro
      setFormData(initialFormData);
      
      // Se o usuário clicou em "Salvar e Fechar", fechamos o modal. 
      // Caso contrário (padrão para novos), mantemos aberto e limpo.
      if (shouldClose) {
        setIsModalOpen(false);
      }
    }
  };

  const handleDeleteClient = (targetId: string, name: string) => {
    openConfirm(
      "Remover Cliente?",
      `Tem certeza que deseja excluir ${name}?`,
      () => {
        setClients(prev => prev.filter(c => String(c.id).trim() !== String(targetId).trim()));
        triggerToast('Cliente removida com sucesso! 🗑️');
      }
    );
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleExportCSV = () => {
    if (clients.length === 0) {
      triggerToast("Não há clientes para exportar! 🌸");
      return;
    }

    const headers = ['Nome', 'WhatsApp', 'E-mail', 'Endereço', 'Data de Cadastro'];
    const rows = clients.map(client => [
      client.name,
      client.phone,
      client.email || '',
      client.address.replace(/\n/g, ' ').replace(/"/g, '""'),
      new Date(client.createdAt).toLocaleDateString('pt-BR')
    ]);

    // Usando ';' para compatibilidade automática com Excel em Português
    const csvContent = [
      headers.join(';'),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(';'))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fileName = `clientes_patty_${new Date().toISOString().split('T')[0]}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerToast("Lista de clientes exportada para Excel! 📁");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-gray-800 tracking-tight flex items-center">
            <span>Minhas Clientes</span>
            <HelpButton section="clients" />
          </h2>
          <p className="text-gray-500 font-bold text-xs uppercase tracking-widest">Gerencie seus contatos preferidos.</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button 
            onClick={handleExportCSV} 
            className="flex-1 md:flex-none bg-white text-pink-700 border-2 border-pink-100 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-pink-50 transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <i className="fa-solid fa-file-excel"></i>
            Exportar Clientes
          </button>
          <button 
            onClick={() => handleOpenModal()} 
            className="flex-1 md:flex-none bg-pink-700 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-pink-100 active:scale-95 transition-all"
          >
            Nova Cliente
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map(client => (
          <div 
            key={client.id} 
            className={`bg-white p-6 rounded-[32px] shadow-sm border-2 transition-all relative group cursor-pointer ${selectedIds.has(client.id) ? 'border-pink-500 bg-pink-50/10' : 'border-pink-50 hover:border-pink-200'}`}
          >
            <div className="flex items-center mb-6" onClick={() => toggleSelect(client.id)}>
              <div className="w-12 h-12 bg-pink-700 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg shadow-pink-100">{client.name.charAt(0).toUpperCase()}</div>
              <div className="ml-4 flex-1">
                <h3 className="font-black text-gray-800">{client.name}</h3>
                <p className="text-pink-700 text-[10px] font-black uppercase tracking-widest">{client.phone}</p>
                <div className="flex items-center space-x-1.5 mt-1 bg-pink-50 text-pink-700 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider w-fit">
                  <i className="fa-solid fa-crown text-[8px]"></i>
                  <span>{client.loyaltyPoints || 0} Pontos</span>
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <button onClick={() => handleOpenModal(client)} className="flex-1 bg-pink-50 text-pink-800 py-3 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-pink-100 transition-all">Editar</button>
              <button 
                type="button" 
                onClick={(e) => { e.stopPropagation(); handleDeleteClient(client.id, client.name); }} 
                className="w-12 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all shadow-sm active:scale-110"
              >
                <i className="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-[40px] w-full max-w-4xl p-10 shadow-2xl relative border-4 border-pink-50 animate-in zoom-in-95 my-8">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-8 right-8 text-pink-200 hover:text-pink-700"><i className="fa-solid fa-xmark text-3xl"></i></button>
            <h3 className="text-2xl font-black text-gray-800 mb-8 uppercase tracking-tighter">Ficha da Cliente</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Coluna Esquerda: Dados cadastrais */}
              <div className="space-y-6">
                <div>
                  <label className="block text-[11px] font-black text-pink-800 uppercase mb-2 ml-1">NOME COMPLETO *</label>
                  <input type="text" className="w-full border-2 border-pink-100 rounded-2xl px-6 py-4 font-bold text-sm" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-pink-800 uppercase mb-2 ml-1">WHATSAPP *</label>
                  <input type="text" className="w-full border-2 border-pink-100 rounded-2xl px-6 py-4 font-bold text-sm" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-pink-800 uppercase mb-2 ml-1">E-MAIL (OPCIONAL)</label>
                  <input type="email" className="w-full border-2 border-pink-100 rounded-2xl px-6 py-4 font-bold text-sm" placeholder="exemplo@email.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-pink-800 uppercase mb-2 ml-1">ENDEREÇO</label>
                  <textarea className="w-full border-2 border-pink-100 rounded-2xl px-6 py-4 font-bold text-sm resize-none" rows={2} value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-pink-800 uppercase mb-2 ml-1">PONTOS DE FIDELIDADE</label>
                  <input 
                    type="number" 
                    className="w-full border-2 border-pink-100 rounded-2xl px-6 py-4 font-bold text-sm" 
                    value={formData.loyaltyPoints || 0} 
                    onChange={e => setFormData({ ...formData, loyaltyPoints: parseInt(e.target.value, 10) || 0 })} 
                  />
                </div>
              </div>

              {/* Coluna Direita: Programa de Fidelidade & Recompensas */}
              <div className="bg-pink-50/20 p-6 rounded-[32px] border-2 border-pink-50 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black uppercase bg-pink-100 text-pink-700 px-3 py-1 rounded-full tracking-widest">
                      Cartão de Fidelidade
                    </span>
                    <span className="text-sm font-black text-pink-700 flex items-center">
                      <i className="fa-solid fa-crown mr-1"></i> {formData.loyaltyPoints || 0} pts
                    </span>
                  </div>

                  {/* Progress bar towards next milestone */}
                  {(() => {
                    const pts = formData.loyaltyPoints || 0;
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
                      <div className="mb-6 bg-white p-4 rounded-2xl border border-pink-100">
                        <div className="flex justify-between text-[10px] font-black text-gray-500 uppercase tracking-wider mb-2">
                          <span>Progresso</span>
                          <span>{pts >= 500 ? 'Nível Máximo! 🎉' : `Faltam ${nextMilestone.value - pts} pts para ${nextMilestone.label}`}</span>
                        </div>
                        <div className="w-full h-3 bg-pink-100/50 rounded-full overflow-hidden">
                          <div className="h-full bg-pink-500 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }}></div>
                        </div>
                      </div>
                    );
                  })()}

                  <h4 className="text-xs font-black text-pink-800 uppercase tracking-wider mb-3">Recompensas</h4>
                  
                  <div className="space-y-3">
                    {[
                      { threshold: 50, name: 'Frete Grátis 🚚', desc: 'Isenção de taxa de entrega.' },
                      { threshold: 120, name: 'Mimo Surpresa 🎁', desc: 'Brinde cheiroso na caixa.' },
                      { threshold: 250, name: 'Cupom 15% OFF 🌸', desc: 'Desconto extra em todo o pedido.' },
                      { threshold: 500, name: 'Perfume Mini ✨', desc: 'Miniatura de luxo colecionável.' }
                    ].map((reward) => {
                      const isUnlocked = (formData.loyaltyPoints || 0) >= reward.threshold;
                      
                      return (
                        <div 
                          key={reward.threshold} 
                          className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                            isUnlocked 
                              ? 'bg-white border-pink-200 shadow-sm' 
                              : 'bg-gray-50 border-gray-100 opacity-60'
                          }`}
                        >
                          <div>
                            <p className={`text-xs font-black ${isUnlocked ? 'text-gray-800' : 'text-gray-400'}`}>
                              {reward.name}
                            </p>
                            <p className="text-[9px] font-bold text-gray-400 mt-0.5">{reward.desc}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                              isUnlocked ? 'bg-pink-100 text-pink-700' : 'bg-gray-100 text-gray-400'
                            }`}>
                              {reward.threshold} pts
                            </span>
                            {isUnlocked && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Deseja resgatar "${reward.name}" deduzindo ${reward.threshold} pontos da cliente?`)) {
                                    setFormData(prev => ({
                                      ...prev,
                                      loyaltyPoints: Math.max(0, (prev.loyaltyPoints || 0) - reward.threshold)
                                    }));
                                    triggerToast(`Resgate de "${reward.name}" efetuado com sucesso! 🎉`);
                                  }
                                }}
                                className="bg-pink-600 hover:bg-pink-700 text-white text-[8px] font-black uppercase px-2 py-1 rounded-lg tracking-wider active:scale-95 transition-all"
                              >
                                Resgatar
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-pink-50 text-[9px] font-bold text-pink-400 uppercase tracking-widest text-center italic">
                  Mimos & carinho para quem ama a Patty! 🌸
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-3 mt-10">
              <button 
                onClick={() => handleSave(false)} 
                className="w-full bg-pink-700 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all"
              >
                {editingClient ? 'Salvar Alterações' : 'Salvar e Adicionar Outro'}
              </button>
              
              {!editingClient && (
                <button 
                  onClick={() => handleSave(true)} 
                  className="w-full bg-pink-50 text-pink-700 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-pink-100 transition-all"
                >
                  Salvar e Fechar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
