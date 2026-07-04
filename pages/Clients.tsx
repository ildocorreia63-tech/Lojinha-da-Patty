
import React, { useState } from 'react';
import { Client } from '../types';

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
  
  const initialFormData = { name: '', phone: '', email: '', address: '' };
  const [formData, setFormData] = useState<Omit<Client, 'id' | 'createdAt'>>(initialFormData);
  
  const handleOpenModal = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      setFormData({ name: client.name, phone: client.phone, email: client.email || '', address: client.address });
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
          <h2 className="text-3xl font-black text-gray-800 tracking-tight">Minhas Clientes</h2>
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
              <div className="ml-4">
                <h3 className="font-black text-gray-800">{client.name}</h3>
                <p className="text-pink-700 text-[10px] font-black uppercase tracking-widest">{client.phone}</p>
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
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] w-full max-w-lg p-10 shadow-2xl relative border-4 border-pink-50 animate-in zoom-in-95">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-8 right-8 text-pink-200 hover:text-pink-700"><i className="fa-solid fa-xmark text-3xl"></i></button>
            <h3 className="text-2xl font-black text-gray-800 mb-8 uppercase tracking-tighter">Ficha da Cliente</h3>
            <div className="space-y-6">
              <div>
                <label className="block text-[11px] font-black text-pink-800 uppercase mb-2 ml-1">NOME COMPLETO *</label>
                <input type="text" className="w-full border-2 border-pink-100 rounded-2xl px-6 py-4 font-bold" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-[11px] font-black text-pink-800 uppercase mb-2 ml-1">WHATSAPP *</label>
                <input type="text" className="w-full border-2 border-pink-100 rounded-2xl px-6 py-4 font-bold" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-[11px] font-black text-pink-800 uppercase mb-2 ml-1">E-MAIL (OPCIONAL)</label>
                <input type="email" className="w-full border-2 border-pink-100 rounded-2xl px-6 py-4 font-bold" placeholder="exemplo@email.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-[11px] font-black text-pink-800 uppercase mb-2 ml-1">ENDEREÇO</label>
                <textarea className="w-full border-2 border-pink-100 rounded-2xl px-6 py-4 font-bold resize-none" rows={2} value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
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
