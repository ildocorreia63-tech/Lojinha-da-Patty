import React, { useState } from 'react';

interface HelpSectionContent {
  title: string;
  subtitle: string;
  icon: string;
  intro: string;
  steps: string[];
  tips: string[];
}

const helpSectionsData: Record<string, HelpSectionContent> = {
  inventory: {
    title: "Gerenciamento de Mimos & Estoque 📦",
    subtitle: "Controle seu estoque e cadastre novos mimos de forma prática",
    icon: "fa-solid fa-boxes-stacked",
    intro: "Aqui você gerencia todos os produtos que aparecem na vitrine da sua loja. Você pode criar novos itens manualmente ou trazer uma lista pronta usando o Importador de Planilhas.",
    steps: [
      "Para cadastrar um produto individual, clique no botão rosa **'Cadastrar Novo'**.",
      "Para atualizar os dados (como preço, estoque ou imagem) de um mimo já cadastrado, clique no botão com ícone de lápis rosa **(📝)** localizado no cartão do produto.",
      "Para excluir permanentemente um item que você não vende mais, clique no ícone de lixeira vermelha **(🗑️)**.",
      "Se algum produto estiver com estoque menor ou igual ao limite configurado, ele aparecerá com um alerta em vermelho para você saber que precisa repor!"
    ],
    tips: [
      "Mantenha o estoque sempre atualizado para evitar que clientes comprem produtos esgotados.",
      "Use fotos quadradas e com boa iluminação para valorizar ainda mais os seus mimos na vitrine!"
    ]
  },
  sheets_import: {
    title: "Importador Inteligente de Planilhas 📊",
    subtitle: "Como trazer seus dados do Excel ou Google Sheets sem complicação",
    icon: "fa-solid fa-file-excel",
    intro: "Nosso importador foi desenhado para quem não entende de planilhas! Você não precisa renomear colunas ou formatar dados complexos. O sistema faz a leitura inteligente para você.",
    steps: [
      "**Opção 1 (Google Sheets):** Abra sua planilha no Google Sheets, clique no botão azul **'Compartilhar'** no canto superior direito, mude o acesso para **'Qualquer pessoa com o link pode ler'**, copie o link do navegador, cole na caixa e clique em **'Sincronizar'**.",
      "**Opção 2 (Copiar & Colar):** Abra sua planilha (Excel ou Google Sheets), selecione as células dos seus produtos com o mouse, aperte **Ctrl+C** (para copiar). Depois, clique na caixa de texto da Opção 2 aqui no painel e aperte **Ctrl+V** (para colar).",
      "**Mapeamento de Colunas:** O sistema exibirá uma prévia dos dados colados. Basta olhar para as colunas e selecionar nas caixinhas qual delas representa o **'Nome'**, o **'Preço'**, o **'Estoque'** e a **'Marca'** do produto.",
      "Após conferir se os produtos estão listados corretamente, clique em **'Salvar Mimos Importados'**!"
    ],
    tips: [
      "A primeira linha da sua planilha deve conter os títulos das colunas (Ex: Nome, Preço, Estoque) para ajudar o sistema a identificá-las.",
      "Os preços na planilha podem estar em formato de moeda normal (R$ 15,90 ou 15.90) que o sistema limpa e converte automaticamente!"
    ]
  },
  publish: {
    title: "Publicando Minha Loja 🌐",
    subtitle: "Configure como as suas clientes encontram seu site na internet",
    icon: "fa-solid fa-globe",
    intro: "Sua loja já vem com um link padrão da internet, mas você pode usar um domínio próprio profissional (como www.lojinhadapatty.com.br) para passar ainda mais confiança.",
    steps: [
      "**Endereço Técnico:** É o endereço fixo onde seu site está hospedado. Você pode copiá-lo clicando em **'Copiar Link Técnico'** para mandar para clientes.",
      "**Domínio Profissional:** Se você já comprou um domínio próprio (no Registro.br, GoDaddy, Hostgator, etc.), digite-o no campo indicado.",
      "**Configurando DNS:** Para que seu domínio profissional abra a sua lojinha, acesse o painel onde você o comprou e configure um redirecionamento do tipo **CNAME** apontando o seu domínio para o nosso **Endereço Técnico da Loja**."
    ],
    tips: [
      "O domínio próprio pode levar até 24 horas para começar a funcionar em toda a internet após a configuração do CNAME.",
      "Sempre use o botão 'Copiar' para evitar errar qualquer letrinha ao compartilhar seu link oficial."
    ]
  },
  store_data: {
    title: "Dados da Lojinha 🌸",
    subtitle: "Personalize o cabeçalho, contatos e banners da sua vitrine",
    icon: "fa-solid fa-shop",
    intro: "Nesta seção você altera a identidade visual da sua vitrine para deixá-la charmosa e garantir que as clientes entrem em contato direto com você no WhatsApp.",
    steps: [
      "**Nome da Loja:** É o título que aparece na barra do navegador e no topo do seu site.",
      "**WhatsApp de Vendas:** Insira seu número completo com DDD (apenas números, ex: `11999998888`). Todas as clientes que fecharem carrinho enviarão a mensagem de compra para esse WhatsApp!",
      "**Logomarca:** Clique em cima do círculo da logomarca para subir uma imagem redonda com o logo da sua marca ou uma foto sua bem simpática.",
      "**Banner de Topo Inteligente:** Use nosso gerador integrado para criar ou escolher imagens lindas para o cabeçalho da sua loja."
    ],
    tips: [
      "Coloque um WhatsApp ativo e que tenha o aplicativo instalado, de preferência uma conta comercial (WhatsApp Business)!",
      "A logomarca fica ótima se for em formato quadrado ou redondo com fundo de cor sólida suave."
    ]
  },
  alerts: {
    title: "Gestão de Alertas & Notificações 🔔",
    subtitle: "Fique por dentro de cada nova venda e produtos acabando",
    icon: "fa-solid fa-bell",
    intro: "Mantenha o controle da sua operação ativando avisos sonoros e automáticos para novos pedidos ou falta de estoque de mimos.",
    steps: [
      "**Avisar Falta de Produtos:** Ative esta opção para habilitar o painel vermelho de alerta de reposição urgente quando seus mimos ficarem abaixo do limite de estoque configurado.",
      "**Botão de WhatsApp para Reposição:** Quando ativado, você poderá enviar uma mensagem automática formatada para seu fornecedor ou ajudante via WhatsApp com a lista de tudo o que precisa ser reposto.",
      "**Notificação de Novos Pedidos:** Deixe o painel aberto no computador ou celular! Ao receber uma nova venda, o sistema emitirá um som de sino charmoso e piscará uma notificação visual na tela para você preparar o pacote imediatamente."
    ],
    tips: [
      "Mantenha o volume do seu dispositivo ligado se quiser escutar o som dos novos pedidos chegando!",
      "Configure o limite de alerta de estoque para um número que te dê tempo de fazer novas compras antes que o item zere totalmente."
    ]
  },
  accessibility: {
    title: "Acessibilidade & Visual 👁️",
    subtitle: "Torne o painel confortável para seus olhos em qualquer situação",
    icon: "fa-solid fa-eye",
    intro: "Trabalhar gerenciando estoque e vendas pode cansar a visão. Oferecemos duas opções visuais para melhorar sua experiência no dia a dia.",
    steps: [
      "**Modo de Alto Contraste:** Perfeito para quem tem alguma dificuldade visual ou precisa de foco total. Desativa os degradês rosas suaves e deixa os textos em preto puro com fundos de altíssimo contraste.",
      "**Modo Escuro (Dark Mode):** Se você gosta de organizar seus produtos e pedidos à noite com as luzes apagadas, ative o Modo Escuro. Ele altera o painel para tons escuros de cinza e rosa suave, reduzindo drasticamente a luz azul que cansa os olhos."
    ],
    tips: [
      "Você pode ligar e desligar esses modos a qualquer momento sem perder nenhuma informação digitada nos formulários!",
      "Se estiver sob luz solar direta, o Alto Contraste é a melhor opção para enxergar a tela sem reflexos."
    ]
  },
  shipping: {
    title: "Configurações de Frete Simplificadas 🚚",
    subtitle: "Como cobrar e calcular as taxas de entrega de forma justa",
    icon: "fa-solid fa-truck-ramp-box",
    intro: "Esqueça cálculos difíceis de correios! Configure regras de frete diretas e fáceis para suas clientes no checkout.",
    steps: [
      "**Frete Grátis:** Nenhuma taxa de entrega é cobrada. Ótimo para promoções!",
      "**Frete Fixo:** Cobra um valor único (ex: R$ 15,00) em absolutamente todas as compras feitas no site.",
      "**Grátis com Valor Mínimo:** Define um valor padrão (ex: R$ 15,00), mas se a cliente atingir um limite de compras (ex: R$ 150,00), o frete automaticamente vira **Grátis** no carrinho dela.",
      "**Tabela CEP (Faixas de CEP):** Permite cobrar valores diferentes para cada região ou cidade. Basta digitar o nome da região (Ex: São Paulo Centro), o valor do frete para lá, e a faixa de CEP inicial e final. Você pode cadastrar quantas faixas quiser!"
    ],
    tips: [
      "Se usar a **Tabela de CEP**, configure também o **Frete Fallback/Padrão** abaixo dela. Caso a cliente digite um CEP que não esteja cadastrado nas suas faixas, ela pagará esse valor padrão, garantindo que você nunca fique sem cobrar o frete!",
      "Oferecer Frete Grátis a partir de um valor (ex: R$ 200) é uma tática excelente para fazer as clientes levarem mais mimos para casa."
    ]
  },
  smtp: {
    title: "Servidor de E-mail (SMTP) 📬",
    subtitle: "Envie confirmações de pedidos profissionais para os e-mails das clientes",
    icon: "fa-solid fa-envelope-open-text",
    intro: "Toda vez que uma cliente fechar um pedido na Lojinha, você pode enviar um e-mail automático super charmoso confirmando os itens comprados e o status. Para isso, precisamos configurar suas credenciais SMTP.",
    steps: [
      "**Ativar Envio Automático:** Ligue a chavinha para habilitar o envio de e-mails de vendas.",
      "**Preenchendo os dados (Exemplo para GMAIL):**",
      "  - **Servidor Host SMTP:** `smtp.gmail.com`",
      "  - **Porta SMTP:** `587`",
      "  - **Usuário / Remetente:** Seu e-mail completo do Gmail.",
      "**Senha de App (Segurança Google):** Não digite sua senha normal de login! Vá nas configurações da sua Conta Google, ative a 'Verificação em 2 Etapas', busque por **'Senhas de App'**, gere uma nova senha para a Lojinha, copie aquele código de 16 letras sem espaços e cole aqui no campo Senha.",
      "**Testador de SMTP:** Para ter certeza que digitou tudo certo, digite seu e-mail pessoal no console abaixo e clique em **'Iniciar Teste'**. Você verá um simulador de conexão enviando uma mensagem de teste em tempo real!"
    ],
    tips: [
      "As senhas de app do Google garantem que seus dados fiquem 100% protegidos e que o Google não bloqueie os disparos de e-mail da loja.",
      "Se o teste falhar, verifique se copiou a senha de app corretamente sem letrinhas faltando."
    ]
  },
  security: {
    title: "Segurança do Painel Administrativo 🔑",
    subtitle: "Proteja o acesso às suas configurações e dados de vendas",
    icon: "fa-solid fa-shield-halved",
    intro: "O Painel da Patty é restrito e exige uma senha de acesso. Por padrão, ele vem configurado com uma senha de fábrica, mas você pode personalizá-la.",
    steps: [
      "Para mudar a senha, digite a nova palavra-chave no campo **'Nova Senha de Acesso'**.",
      "Ao clicar em **'Salvar Tudo Agora'**, a nova senha passará a ser exigida no próximo login no painel.",
      "Se você quiser voltar para a senha padrão do sistema, basta apagar todo o texto deste campo e deixá-lo completamente em branco."
    ],
    tips: [
      "Escolha uma senha fácil de lembrar, mas que outras pessoas não consigam adivinhar facilmente.",
      "Guarde a senha em um local seguro ou anote-a para não perder o acesso ao seu painel!"
    ]
  },
  orders: {
    title: "Controle de Pedidos & Vendas 🌸",
    subtitle: "Como acompanhar suas vendas e mudar o status de entrega",
    icon: "fa-solid fa-receipt",
    intro: "Aqui você tem o controle total de todas as vendas realizadas. Você pode atualizar o andamento das entregas e imprimir recibos.",
    steps: [
      "**Buscando Pedidos:** Use a barra de pesquisa para digitar o número do pedido, o nome da cliente ou o WhatsApp para achar a venda rapidamente.",
      "**Filtros Rápidos:** Filtre os pedidos por status (**Pendentes**, **Entregues** ou **Cancelados**) para organizar sua rotina de empacotamento.",
      "**Atualizando o Status:** Clique no botão de status no pedido para alterá-lo. **Dica de Fidelidade:** Quando você altera o status para Pago ou Entregue, o sistema credita automaticamente os pontos no Programa de Fidelidade da cliente! Se o pedido for Cancelado, os pontos correspondentes são estornados.",
      "**Impressão de Recibo:** Clique em **'Imprimir Recibo'** para abrir uma tela de impressão térmica fofíssima. Você pode imprimir na sua impressora comum ou de etiquetas para colar na caixinha de entrega!"
    ],
    tips: [
      "Mantenha o status dos pedidos sempre atualizado para que o relatório financeiro de faturamento fique 100% correto.",
      "Anexar o recibo impresso na sacola demonstra profissionalismo e encanta as clientes!"
    ]
  },
  clients: {
    title: "Cadastro de Clientes & Fidelidade 👑",
    subtitle: "Gerencie suas clientes queridas e ajuste seus pontos",
    icon: "fa-solid fa-users",
    intro: "O relacionamento com suas clientes é o maior segredo do sucesso! Gerencie dados de contato, endereços e pontuações do Programa de Fidelidade Patty.",
    steps: [
      "**Cadastrar Nova:** Clique em **'Nova Cliente'** para registrar o Nome completo, WhatsApp, E-mail e o Endereço de entrega padrão da cliente.",
      "**Editar Ficha:** Clique em **'Editar'** no cartão de qualquer cliente para atualizar os dados cadastrais ou alterar os pontos de fidelidade manualmente (ótimo para dar pontos de bônus ou descontar resgates feitos por fora!).",
      "**Exportar para Excel:** Clique no botão **'Exportar Clientes'**. O sistema baixará automaticamente um arquivo de planilha compatível com Excel contendo o cadastro completo de todas as clientes. Perfeito para fazer listas de transmissão no WhatsApp ou guardar um backup!"
    ],
    tips: [
      "O WhatsApp da cliente deve ser cadastrado sempre com o DDD para que os links de conversa funcionem corretamente.",
      "Dê 10 ou 20 pontos de fidelidade de presente para novas clientes cadastradas como mimo de boas-vindas!"
    ]
  },
  reports: {
    title: "Relatórios VIP & Campanhas 💎",
    subtitle: "Analise seu faturamento e envie mensagens promocionais",
    icon: "fa-solid fa-chart-line",
    intro: "Entenda a saúde da sua lojinha e descubra quem são as suas maiores compradoras! Você pode disparar campanhas de WhatsApp direto daqui.",
    steps: [
      "**Indicadores Globais:** No topo, veja o **Faturamento Total**, o **Ticket Médio** (gasto médio por cliente), a quantidade de **Clientes VIP** e a sua **Top Compradora**.",
      "**Categorias VIP (Tiers):** O sistema classifica as clientes automaticamente em níveis de acordo com o total de compras reais:",
      "  - 💎 **Diamante (VIP Máximo):** Gastou R$ 500,00 ou mais na loja.",
      "  - 👑 **Ouro:** Gastou entre R$ 250,00 e R$ 499,99.",
      "  - ✨ **Bronze:** Fez compras de até R$ 249,99.",
      "  - 🌱 **Iniciante:** Cliente cadastrada que ainda não realizou compras.",
      "**Campanhas de WhatsApp:** Clique no ícone verde do WhatsApp ao lado de qualquer cliente no relatório. O sistema abrirá o chat dela com uma mensagem personalizada e carinhosa com base no nível dela, convidando-a a comprar ou lembrando de resgatar os prêmios acumulados!"
    ],
    tips: [
      "Use a ordenação por 'Total Gasto' para focar seus mimos de agradecimento ou ofertas exclusivas nas clientes Diamante e Ouro.",
      "Clientes do nível 'Iniciante' são ótimas para receber um cupom de primeira compra!"
    ]
  }
};

interface HelpButtonProps {
  section: string;
  id?: string;
}

export const HelpButton: React.FC<HelpButtonProps> = ({ section, id }) => {
  const [isOpen, setIsOpen] = useState(false);
  const data = helpSectionsData[section];

  if (!data) return null;

  return (
    <>
      <button
        type="button"
        id={id || `help-btn-${section}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOpen(true);
        }}
        className="inline-flex items-center justify-center w-6 h-6 ml-2 rounded-full bg-pink-100 hover:bg-pink-200 text-pink-700 hover:text-pink-800 transition-all cursor-pointer shadow-sm active:scale-90"
        title="Ajuda sobre esta seção 🌸"
      >
        <i className="fa-solid fa-circle-question text-sm"></i>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] w-full max-w-2xl p-8 sm:p-10 relative border-4 border-pink-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
            
            {/* Cabeçalho */}
            <div className="flex items-start justify-between border-b border-pink-50 pb-5">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-pink-50 flex items-center justify-center text-pink-600 text-2xl">
                  <i className={data.icon}></i>
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-900 tracking-tight leading-tight">
                    {data.title}
                  </h3>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                    {data.subtitle}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsOpen(false)} 
                className="text-pink-300 hover:text-pink-700 transition-colors p-1"
              >
                <i className="fa-solid fa-xmark text-2xl"></i>
              </button>
            </div>

            {/* Conteúdo rolável */}
            <div className="flex-1 overflow-y-auto space-y-6 py-6 pr-2 scrollbar-thin scrollbar-thumb-pink-100">
              
              {/* Introdução amigável */}
              <div className="bg-pink-50/30 border border-pink-100/50 rounded-3xl p-5">
                <p className="text-sm text-pink-900 font-medium leading-relaxed">
                  {data.intro}
                </p>
              </div>

              {/* Passos */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-pink-800 uppercase tracking-widest flex items-center gap-2">
                  <i className="fa-solid fa-list-check text-sm"></i>
                  <span>Passo a Passo Simplificado:</span>
                </h4>
                <ol className="space-y-3 pl-1">
                  {data.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start text-xs font-medium text-gray-700 leading-relaxed">
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-pink-100 text-pink-700 font-black text-[10px] shrink-0 mr-3 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="flex-1" dangerouslySetInnerHTML={{
                        __html: step
                          .replace(/\*\*(.*?)\*\*/g, '<b class="font-black text-gray-900">$1</b>')
                          .replace(/`(.*?)`/g, '<code class="bg-gray-100 text-pink-600 px-1.5 py-0.5 rounded font-bold font-mono">$1</code>')
                      }} />
                    </li>
                  ))}
                </ol>
              </div>

              {/* Dicas de Ouro */}
              <div className="border-t border-dashed border-pink-100 pt-6 space-y-3">
                <h4 className="text-xs font-black text-pink-800 uppercase tracking-widest flex items-center gap-2">
                  <i className="fa-solid fa-wand-magic-sparkles text-sm text-amber-500"></i>
                  <span>Dicas de Ouro da Patty:</span>
                </h4>
                <ul className="space-y-2.5">
                  {data.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start text-xs font-medium text-gray-500 leading-relaxed">
                      <i className="fa-solid fa-star text-amber-400 text-[10px] mr-3 mt-1 shrink-0"></i>
                      <span className="flex-1">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            {/* Rodapé */}
            <div className="border-t border-pink-50 pt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="bg-pink-600 hover:bg-pink-700 text-white px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-md shadow-pink-100"
              >
                Entendi, Patty! 🌸
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
