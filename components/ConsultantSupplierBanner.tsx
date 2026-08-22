import React, { useState } from 'react';
import { StoreSettings } from '../types';
import { DEFAULT_CONSULTANT_LINK, DEFAULT_CONSULTANT_MESSAGE } from '../constants';

interface ConsultantSupplierBannerProps {
  settings: StoreSettings;
  onToast?: (msg: string) => void;
}

export const ConsultantSupplierBanner: React.FC<ConsultantSupplierBannerProps> = ({
  settings,
  onToast
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const consultantLink = settings.consultantLink || DEFAULT_CONSULTANT_LINK;
  const consultantMsg = settings.consultantMessage || DEFAULT_CONSULTANT_MESSAGE;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(consultantLink);
    setCopied(true);
    if (onToast) onToast('Link do Espaço Natura & Avon copiado! 📋✨');
    setTimeout(() => setCopied(false), 3000);
  };

  const handleShareWhatsApp = () => {
    const text = `${consultantMsg}\n\n${consultantLink}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-amber-500/10 via-pink-500/10 to-rose-500/15 dark:from-amber-950/30 dark:via-pink-950/40 dark:to-purple-950/40 border-2 border-amber-300/60 dark:border-amber-700/50 p-5 sm:p-7 md:p-8 shadow-lg hover:shadow-xl transition-all">
        {/* Elementos Decorativos de Fundo */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-gradient-to-br from-amber-400/20 to-pink-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-gradient-to-tr from-rose-500/20 to-orange-400/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          
          {/* Lado Esquerdo: Textos e Explicação */}
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[9px] md:text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                <i className="fa-solid fa-sparkles"></i>
                Espaço Digital Oficial Natura & Avon
              </span>
              <span className="bg-white/80 dark:bg-black/50 text-pink-700 dark:text-pink-300 border border-pink-200 dark:border-pink-900/60 text-[9px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                <i className="fa-solid fa-truck-fast text-[10px]"></i>
                Entrega em Todo o Brasil
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
              Compre Direto da Fábrica <span className="bg-gradient-to-r from-amber-600 via-pink-600 to-rose-600 bg-clip-text text-transparent">Natura & Avon</span> com a Patty!
            </h3>

            <p className="text-xs sm:text-sm text-gray-700 dark:text-pink-100/90 leading-relaxed font-medium max-w-3xl">
              {consultantMsg}
            </p>

            {/* Destaque das 2 Formas de Comprar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="bg-white/90 dark:bg-[#1f0f1b]/90 p-3.5 rounded-2xl border border-pink-200/80 dark:border-pink-900/60 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-900/60 text-pink-700 dark:text-pink-300 flex items-center justify-center shrink-0 font-black text-sm">
                  🛍️
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900 dark:text-white">Na Lojinha da Patty (Aqui)</h4>
                  <p className="text-[11px] text-gray-600 dark:text-pink-200/80 leading-snug">
                    Pronta entrega local, paga direto para a Patty no Pix/Cartão e ganha mimos!
                  </p>
                </div>
              </div>

              <div className="bg-white/90 dark:bg-[#1f0f1b]/90 p-3.5 rounded-2xl border border-amber-300/80 dark:border-amber-900/60 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 font-black text-sm">
                  🌿
                </div>
                <div>
                  <h4 className="text-xs font-black text-gray-900 dark:text-white">No Link da Consultora (Online)</h4>
                  <p className="text-[11px] text-gray-600 dark:text-pink-200/80 leading-snug">
                    Catálogo de fábrica Natura/Avon, parcelamento em até 6x e entrega oficial na sua casa.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Lado Direito: Botões de Ação */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full lg:w-72 shrink-0">
            <a 
              href={consultantLink} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full bg-gradient-to-r from-amber-500 via-orange-500 to-pink-600 hover:from-amber-600 hover:to-pink-700 text-white py-3.5 px-4 rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 text-center"
            >
              <i className="fa-solid fa-arrow-up-right-from-square text-sm"></i>
              <span>Acessar Loja Oficial Agora</span>
            </a>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 bg-white dark:bg-[#251020] hover:bg-pink-50 dark:hover:bg-[#32152b] text-gray-800 dark:text-pink-200 border border-pink-200 dark:border-pink-800/60 py-2.5 px-3 rounded-xl font-bold text-[11px] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                title="Copiar link da loja Natura/Avon"
              >
                <i className={`fa-solid ${copied ? 'fa-check text-emerald-500' : 'fa-copy text-pink-600'}`}></i>
                <span>{copied ? 'Copiado!' : 'Copiar Link'}</span>
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="bg-emerald-500 hover:bg-emerald-600 text-white p-2.5 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center shrink-0 w-11"
                title="Compartilhar no WhatsApp"
              >
                <i className="fa-brands fa-whatsapp text-base"></i>
              </button>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="bg-pink-100 dark:bg-pink-950/80 hover:bg-pink-200 text-pink-800 dark:text-pink-200 p-2.5 rounded-xl text-sm transition-all flex items-center justify-center shrink-0 w-11"
                title="Ver explicação detalhada"
              >
                <i className="fa-solid fa-circle-question text-base"></i>
              </button>
            </div>

            <p className="text-[10px] text-center text-gray-500 dark:text-pink-300/70 font-semibold">
              🔒 Ambiente 100% Seguro Oficial Natura & Avon
            </p>
          </div>
        </div>
      </div>

      {/* Modal Explicativo Detalhado */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="bg-white dark:bg-[#1a0d16] rounded-[32px] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border-4 border-amber-200 dark:border-amber-900/60 p-6 sm:p-8 space-y-6 animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-pink-100 dark:border-pink-900/40 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-300 flex items-center justify-center text-xl">
                  🌿
                </div>
                <div>
                  <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">
                    Como Funcionam as Compras?
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-pink-200/70">
                    Entenda a diferença entre a Lojinha da Patty e o Espaço Digital Oficial
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-9 h-9 rounded-full bg-pink-50 dark:bg-pink-950 text-gray-700 dark:text-pink-300 hover:bg-pink-100 flex items-center justify-center"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* Comparativo Lado a Lado */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Opção 1: Lojinha da Patty */}
              <div className="bg-pink-50/50 dark:bg-[#251020] p-5 rounded-2xl border-2 border-pink-200 dark:border-pink-900/60 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🛍️</span>
                  <div>
                    <h4 className="text-sm font-black text-pink-700 dark:text-pink-400 uppercase">
                      Lojinha da Patty
                    </h4>
                    <span className="text-[10px] bg-pink-200 dark:bg-pink-900 text-pink-900 dark:text-pink-200 px-2 py-0.5 rounded-full font-black">
                      Pronta Entrega Local
                    </span>
                  </div>
                </div>
                <ul className="text-xs text-gray-700 dark:text-pink-100/90 space-y-2 font-medium">
                  <li className="flex items-start gap-2">
                    <i className="fa-solid fa-check text-emerald-500 mt-0.5"></i>
                    <span><b>Pagamento:</b> Direto para a Patty via Pix, Cartão ou Dinheiro.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <i className="fa-solid fa-check text-emerald-500 mt-0.5"></i>
                    <span><b>Entrega:</b> Rápida / Retirada local imediata.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <i className="fa-solid fa-check text-emerald-500 mt-0.5"></i>
                    <span><b>Vantagens:</b> Ganha pontos de fidelidade, caixinhas perfumadas e brindes da Patty.</span>
                  </li>
                </ul>
              </div>

              {/* Opção 2: Espaço Digital Natura & Avon */}
              <div className="bg-amber-50/50 dark:bg-[#281711] p-5 rounded-2xl border-2 border-amber-300 dark:border-amber-900/60 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🌿</span>
                  <div>
                    <h4 className="text-sm font-black text-amber-700 dark:text-amber-400 uppercase">
                      Espaço Digital Oficial
                    </h4>
                    <span className="text-[10px] bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 px-2 py-0.5 rounded-full font-black">
                      Direto da Fábrica
                    </span>
                  </div>
                </div>
                <ul className="text-xs text-gray-700 dark:text-amber-100/90 space-y-2 font-medium">
                  <li className="flex items-start gap-2">
                    <i className="fa-solid fa-check text-emerald-500 mt-0.5"></i>
                    <span><b>Pagamento:</b> Direto no site oficial Natura & Avon (Cartão em até 6x, Pix ou Boleto).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <i className="fa-solid fa-check text-emerald-500 mt-0.5"></i>
                    <span><b>Entrega:</b> Pela transportadora oficial da Natura em qualquer cidade do Brasil.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <i className="fa-solid fa-check text-emerald-500 mt-0.5"></i>
                    <span><b>Vantagens:</b> Todo o catálogo completo, lançamentos da fábrica e cupons exclusivos Natura/Avon.</span>
                  </li>
                </ul>
              </div>

            </div>

            {/* Link Destacado */}
            <div className="p-4 bg-gray-50 dark:bg-[#200d1c] rounded-2xl border border-pink-100 dark:border-pink-900/50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="truncate max-w-full text-center sm:text-left">
                <p className="text-[10px] font-black uppercase text-gray-500 dark:text-pink-300/70">
                  Link Oficial da Consultora Patty:
                </p>
                <p className="text-xs font-bold text-pink-700 dark:text-pink-300 truncate">
                  {consultantLink}
                </p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex-1 sm:flex-initial bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-200 px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider"
                >
                  {copied ? 'Copiado! ✨' : 'Copiar Link'}
                </button>
                <a
                  href={consultantLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-initial bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider text-center"
                >
                  Abrir Loja ↗
                </a>
              </div>
            </div>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-xs font-bold text-gray-500 dark:text-pink-300 hover:underline"
              >
                Fechar janela
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
