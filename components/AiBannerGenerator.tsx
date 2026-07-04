import React, { useState, useEffect } from 'react';
import { StoreSettings } from '../types';

interface AiBannerGeneratorProps {
  settingsForm: StoreSettings;
  setSettingsForm: React.Dispatch<React.SetStateAction<StoreSettings>>;
  triggerToast: (msg: string) => void;
}

interface BannerStyle {
  id: string;
  name: string;
  icon: string;
  description: string;
  promptTemplate: (storeName: string) => string;
}

const BANNER_STYLES: BannerStyle[] = [
  {
    id: 'floral_romantic',
    name: 'Romântico e Floral 🌸',
    icon: 'fa-heart',
    description: 'Tons rosa pastel, flores de cerejeira e peônias suaves, frascos de perfumes sofisticados e maquiagem luxuosa.',
    promptTemplate: (storeName) => `A soft pastel pink cosmetic storefront promotional banner for "${storeName}", luxury perfume bottles, delicate makeup sets, blooming cherry blossoms, soft glowing golden dust, elegant light background, high resolution, professional commercial product photography, 8k, modern clean aesthetic`
  },
  {
    id: 'minimal_luxury',
    name: 'Luxo e Ouro ✨',
    icon: 'fa-gem',
    description: 'Minimalismo elegante nas cores preto e dourado, com detalhes em folhas de ouro e perfumes sofisticados.',
    promptTemplate: (storeName) => `A luxurious and minimalist beauty brand banner for "${storeName}", black and premium gold theme, exquisite perfume bottles on marble pedestal, elegant gold leaf accents, dramatic studio lighting, soft reflections, high fashion boutique styling, 8k resolution`
  },
  {
    id: 'natural_organic',
    name: 'Fresco e Orgânico 🌿',
    icon: 'fa-leaf',
    description: 'Estética spa e cosméticos naturais, com folhas verdes de eucalipto, bambu e gotas de orvalho puras.',
    promptTemplate: (storeName) => `A fresh organic skincare cosmetics banner for "${storeName}", soft green tea leaves, bamboo stalks, pure dew drops on wet river stones, glass dropper bottles, clean natural sunlight, splash of water, therapeutic spa aesthetic, photorealistic, 8k`
  },
  {
    id: 'neon_vibrant',
    name: 'Neon & Gloss Chic 💄',
    icon: 'fa-bolt',
    description: 'Maquiagens vibrantes, batons glossy, iluminação neon rosa e roxa com toques holográficos e modernos.',
    promptTemplate: (storeName) => `A vibrant and modern makeup beauty banner for "${storeName}", glossy lipsticks, colorful eyeshadow palettes, stylish pink and purple neon lights, glowing holographic textures, high contrast fashion studio photography, trendy youthful vibes`
  }
];

export const AiBannerGenerator: React.FC<AiBannerGeneratorProps> = ({ settingsForm, setSettingsForm, triggerToast }) => {
  const [selectedStyleId, setSelectedStyleId] = useState('floral_romantic');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationLogs, setGenerationLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  // Atualizar o prompt customizado quando o estilo ou o nome da loja mudarem
  useEffect(() => {
    const style = BANNER_STYLES.find(s => s.id === selectedStyleId);
    if (style) {
      setCustomPrompt(style.promptTemplate(settingsForm.storeName || 'Lojinha da Patty'));
    }
  }, [selectedStyleId, settingsForm.storeName]);

  const startGeneration = () => {
    if (!customPrompt.trim()) {
      alert('Por favor, informe uma descrição para o banner!');
      return;
    }

    setIsGenerating(true);
    setGenerationLogs([]);
    setProgress(0);

    const steps = [
      { log: `[IA] Analisando o nome da loja: "${settingsForm.storeName}"...`, wait: 500, prog: 10 },
      { log: `[IA] Nicho identificado: Cosméticos, Perfumaria & Beleza ✨`, wait: 600, prog: 20 },
      { log: `[IA] Ajustando prompt otimizado baseado no estilo selecionado...`, wait: 500, prog: 35 },
      { log: `[IA] Conectando ao modelo de difusão de imagem inteligente...`, wait: 700, prog: 50 },
      { log: `[IA] Modelando paleta de cores e atmosfera de iluminação...`, wait: 600, prog: 65 },
      { log: `[IA] Renderizando embalagens, frascos e detalhes promocionais...`, wait: 700, prog: 80 },
      { log: `[IA] Aplicando filtro de nitidez de estúdio e profundidade de campo...`, wait: 600, prog: 90 },
      { log: `[IA] Finalizando renderização do banner (resolução recomendada: 1200x400)...`, wait: 500, prog: 97 },
      { log: `[SYSTEM] 🎉 SUCESSO! Novo banner gerado e integrado à vitrine da loja!`, wait: 300, prog: 100 },
    ];

    let currentStep = 0;
    const runNextStep = () => {
      if (currentStep < steps.length) {
        const step = steps[currentStep];
        setGenerationLogs(prev => [...prev, step.log]);
        setProgress(step.prog);
        currentStep++;
        setTimeout(runNextStep, step.wait);
      } else {
        // Usar Pollinations para gerar uma imagem real e dinâmica na hora
        const randomSeed = Math.floor(Math.random() * 1000000);
        const generatedUrl = `https://image.pollinations.ai/p/${encodeURIComponent(customPrompt)}?width=1200&height=400&nologo=true&seed=${randomSeed}`;
        
        setSettingsForm(prev => ({
          ...prev,
          bannerImage: generatedUrl
        }));

        setIsGenerating(false);
        triggerToast("Banner promocional gerado com IA! 🎨✨");
      }
    };

    runNextStep();
  };

  const handleApplyOfficialBanner = () => {
    setSettingsForm(prev => ({
      ...prev,
      bannerImage: '/patty_store_banner.jpg'
    }));
    triggerToast("Arte Exclusiva da Patty aplicada com sucesso! 🌸");
  };

  const currentBannerUrl = settingsForm.bannerImage || '/patty_store_banner.jpg';

  return (
    <div className="bg-white p-8 rounded-[40px] border-4 border-pink-100 space-y-8 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-pink-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-pink-700 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-pink-200">
            <i className="fa-solid fa-wand-magic-sparkles"></i>
          </div>
          <div>
            <h4 className="text-[15px] font-black text-gray-900 uppercase">Banner Promocional com IA</h4>
            <p className="text-[9px] font-black text-pink-500 uppercase tracking-wider">Crie capas exclusivas para o topo da sua vitrine</p>
          </div>
        </div>
        
        {/* Botão de Restaurar Banner Oficial */}
        <button
          onClick={handleApplyOfficialBanner}
          className="bg-pink-50 hover:bg-pink-100 text-pink-700 border-2 border-pink-200 px-5 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-sm active:scale-95"
        >
          ✨ Usar Arte da Patty
        </button>
      </div>

      {/* Pré-visualização do Banner Atual */}
      <div className="space-y-3">
        <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Banner Atual do Topo (Preview):</label>
        <div className="relative w-full rounded-3xl overflow-hidden border-4 border-pink-100 aspect-[3/1] bg-pink-50 shadow-inner group">
          <img 
            src={currentBannerUrl} 
            alt="Banner Atual da Loja" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-5">
            <div>
              <span className="bg-pink-600 text-white px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-wider shadow-md">
                {settingsForm.bannerImage === '/patty_store_banner.jpg' ? 'Arte Premium' : settingsForm.bannerImage ? 'Gerado por IA' : 'Banner Padrão'}
              </span>
              <h5 className="text-white font-black text-sm md:text-xl uppercase tracking-tight mt-1 leading-none drop-shadow-md">
                {settingsForm.storeName || 'Lojinha da Patty'}
              </h5>
            </div>
          </div>
        </div>
      </div>

      {/* Seletor de Estilos */}
      <div className="space-y-4">
        <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Selecione o Estilo do Banner:</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BANNER_STYLES.map(style => (
            <button
              key={style.id}
              onClick={() => setSelectedStyleId(style.id)}
              disabled={isGenerating}
              className={`p-5 rounded-3xl border-2 text-left transition-all flex flex-col justify-between h-[130px] active:scale-95 ${
                selectedStyleId === style.id 
                  ? 'border-pink-600 bg-pink-50/20 text-pink-900 shadow-md ring-2 ring-pink-100' 
                  : 'border-pink-100 hover:border-pink-300 text-gray-700 bg-white'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm ${
                  selectedStyleId === style.id ? 'bg-pink-600 text-white' : 'bg-pink-100 text-pink-700'
                }`}>
                  <i className={`fa-solid ${style.icon}`}></i>
                </span>
                {selectedStyleId === style.id && (
                  <span className="w-2 h-2 rounded-full bg-pink-600 animate-ping"></span>
                )}
              </div>
              <div>
                <h5 className="font-black text-[11px] uppercase tracking-wide leading-none">{style.name}</h5>
                <p className="text-[8px] font-bold text-gray-400 uppercase mt-1 leading-normal line-clamp-2">{style.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Caixa de Prompt Customizada */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label className="block text-[10px] font-black text-gray-900 uppercase tracking-widest">Prompt de Criação da IA (Inglês recomendado para melhor fidelidade):</label>
          <span className="text-[8px] font-bold text-pink-600 bg-pink-50 px-2 py-0.5 rounded-full border border-pink-100 uppercase">Editável ✨</span>
        </div>
        <textarea
          value={customPrompt}
          onChange={e => setCustomPrompt(e.target.value)}
          disabled={isGenerating}
          rows={3}
          className="w-full bg-white border-2 border-pink-100 rounded-3xl p-5 font-bold text-gray-800 text-xs focus:border-pink-500 outline-none resize-none leading-relaxed shadow-inner"
          placeholder="Descreva o banner que você deseja criar..."
        />
      </div>

      {/* Console de Geração */}
      {isGenerating ? (
        <div className="bg-gray-900 text-pink-100 p-6 rounded-3xl border-2 border-pink-900/50 space-y-4 shadow-inner">
          <div className="flex items-center gap-2 text-pink-400">
            <i className="fa-solid fa-terminal text-sm"></i>
            <h5 className="text-[11px] font-black uppercase tracking-widest font-mono">Gerador de Imagens IA v1.2</h5>
          </div>

          <div className="h-36 overflow-y-auto font-mono text-[9px] space-y-1.5 scrollbar-thin scrollbar-thumb-pink-900 scrollbar-track-transparent">
            {generationLogs.map((log, index) => (
              <div 
                key={index} 
                className={`${
                  log.startsWith('[IA]') ? 'text-pink-300 font-bold' : 
                  log.startsWith('[SYSTEM]') ? 'text-green-400 font-black' : 'text-gray-300'
                }`}
              >
                {log}
              </div>
            ))}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center text-[8px] font-mono font-bold uppercase text-gray-400">
              <span>Sintetizando e gerando texturas...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-pink-500 to-green-400 h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={startGeneration}
          className="w-full bg-pink-700 hover:bg-pink-800 text-white py-6 rounded-[32px] font-black text-sm uppercase tracking-widest shadow-xl shadow-pink-100 active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          <i className="fa-solid fa-wand-magic-sparkles text-lg animate-pulse"></i>
          Criar Banner com IA Baseado em "{settingsForm.storeName}"
        </button>
      )}
    </div>
  );
};
