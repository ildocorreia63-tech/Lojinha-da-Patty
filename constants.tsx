
import { Product, Client } from './types';

export const COLORS = {
  primary: '#be185d', // pink-700 para contraste
  secondary: '#ec4899', // pink-500
  accent: '#9d174d', // pink-800
  bg: '#fff5f7'
};

export const STOCK_THRESHOLD = 5; 

// Nome do arquivo do logo enviado pelo usuário
export const LOGO_FILENAME = 'logo_patty.jpg';

export const ADMIN_PASSWORD = 'patty123'; 

export const CURRENT_YEAR = '2026';

export const AVAILABLE_COLORS = [
  { name: 'Rosa', hex: '#ff69b4' },
  { name: 'Vermelho', hex: '#ff0000' },
  { name: 'Nude', hex: '#e3b499' },
  { name: 'Dourado', hex: '#ffd700' },
  { name: 'Prata', hex: '#c0c0c0' },
  { name: 'Roxo', hex: '#800080' },
  { name: 'Pêssego', hex: '#ffdab9' },
  { name: 'Transparente', hex: 'rgba(255,255,255,0.5)' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Natura Essencial Exclusivo Feminino Deo Parfum',
    brand: 'Natura',
    description: 'Fragrância sofisticada e envolvente que combina notas florais nobres de magnólia e jasmim com o toque marcante das madeiras nobres e a sensualidade da priprioca, ingrediente exclusivo da biodiversidade brasileira. Máxima fixação para momentos inesquecíveis.',
    price: 199.90,
    oldPrice: 239.90,
    category: 'Perfume',
    stock: 12,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/PRODUTO/NATBRA-76423_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-76424_1.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/PRODUTO/NATBRA-76423_4.jpg'
    ],
    colors: ['Dourado'],
    size: '100ml'
  },
  {
    id: '2',
    name: 'Natura Kaiak Masculino Desodorante Colônia',
    brand: 'Natura',
    description: 'O frescor vibrante e inconfundível da Natura. Combinação aromática hiperaquosa com notas cítricas de bergamota, gálbano e o calor do musc e sândalo. Perfeito para quem busca liberdade, energia e dinamismo no dia a dia.',
    price: 139.90,
    oldPrice: 169.90,
    category: 'Perfume',
    stock: 18,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-108400_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-108400_2.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-108402_1.jpg'
    ],
    colors: ['Azul'],
    size: '100ml'
  },
  {
    id: '3',
    name: 'Natura Tododia Hidratante Corporal Cereja e Avelã',
    brand: 'Natura',
    description: 'Fórmula inteligente com nutrição prebiótica, manteiga de cacau e óleo de linhaça que se adapta ao que sua pele precisa a cada momento. Fragrância envolvente e marcante com notas frutadas e florais. Pele 4x mais hidratada e 2x mais firme.',
    price: 59.90,
    oldPrice: 72.90,
    category: 'Cosmético',
    stock: 25,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-99137_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-99137_2.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-100605_1.jpg'
    ],
    colors: ['Rosa'],
    size: '400ml'
  },
  {
    id: '4',
    name: 'Natura Luna Radiante Desodorante Colônia Feminino',
    brand: 'Natura',
    description: 'Um chipre brasileiro luminoso e sensual. Traz o acorde floral único da flor da paramela iluminado por notas cítricas intensas e o fundo amadeirado sofisticado do patchouli. Ganhe destaque por onde passar.',
    price: 149.90,
    oldPrice: 179.90,
    category: 'Perfume',
    stock: 9,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-2550_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-204451_1.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-44452_1.jpg'
    ],
    colors: ['Dourado'],
    size: '75ml'
  },
  {
    id: '5',
    name: 'Natura Ekos Polpa Hidratante para Mãos Castanha',
    brand: 'Natura',
    description: 'Elaborada com óleo bruto de castanha da Amazônia, rica em ômega-6 e ômega-9. Nutre até as camadas mais profundas da pele das mãos e fortalece as unhas. Textura cremosa de rápida absorção com toque aveludado e perfume irresistível.',
    price: 39.90,
    oldPrice: 48.90,
    category: 'Cosmético',
    stock: 30,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-70983_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-73562_1.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-203401_1.jpg'
    ],
    colors: ['Nude'],
    size: '75g'
  },
  {
    id: '6',
    name: 'Natura Humor Próprio Desodorante Colônia Feminino',
    brand: 'Natura',
    description: 'Cheia de personalidade e alegria! Uma mistura irreverente de cereja em calda e maçã do amor combinadas com a delicadeza das rosas e o fundo doce e quente de baunilha e âmbar.',
    price: 129.90,
    oldPrice: 149.90,
    category: 'Perfume',
    stock: 14,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-86727_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-86727_2.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-86723_1.jpg'
    ],
    colors: ['Vermelho'],
    size: '75ml'
  },
  {
    id: '7',
    name: 'Avon Far Away Glamour Deo Parfum Feminino',
    brand: 'Avon',
    description: 'Fragrância oriental floral glamourosa e inesquecível. Traz a sofisticação da groselha negra combinada com flor de laranjeira radiante e a intensidade da baunilha de Madagascar com almíscar preto.',
    price: 89.90,
    oldPrice: 119.90,
    category: 'Perfume',
    stock: 16,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-163484_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-163484_1.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-135574_1.jpg'
    ],
    colors: ['Preto'],
    size: '50ml'
  },
  {
    id: '8',
    name: 'Avon Renew Reversalist Creme Facial Noite Protinol',
    brand: 'Avon',
    description: 'Tecnologia patenteada Protinol + Phytol que potencializa a produção de colágeno duplo na pele. Reduz a aparência de linhas finas de expressão, renova a hidratação e deixa a pele mais firme e descansada ao acordar.',
    price: 79.90,
    oldPrice: 99.90,
    category: 'Cosmético',
    stock: 10,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-155717_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-155717_2.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-169798_1.jpg'
    ],
    colors: ['Vermelho'],
    size: '50g'
  },
  {
    id: '9',
    name: 'Avon Batom Ultramatte True Color FPS 15',
    brand: 'Avon',
    description: 'O batom matte icônico da Avon! Oferece 100% de acabamento matte aveludado sem repuxar ou craquelar. Enriquecido com óleo de abacate nutritivo e vitamina E para hidratação prolongada.',
    price: 29.90,
    oldPrice: 38.90,
    category: 'Maquiagem',
    stock: 35,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-136177_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-136177_2.jpg'
    ],
    colors: ['Vermelho', 'Rosa', 'Nude'],
    size: '3.6g'
  },
  {
    id: '10',
    name: 'Avon Máscara de Cílios Genius 5 em 1 Ultra Preto',
    brand: 'Avon',
    description: '5 benefícios poderosos em uma só passada: volume dramático, comprimento extremo, definição fio a fio, curvatura levantada e cor preta ultra intensa que não esfarela ao longo do dia.',
    price: 42.90,
    oldPrice: 54.90,
    category: 'Maquiagem',
    stock: 22,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-135234_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-avon-br-storefront-catalog/default/produtos/AVNBRA-135234_1.jpg'
    ],
    colors: ['Preto'],
    size: '10ml'
  },
  {
    id: '11',
    name: 'Natura Tododia Body Splash Algodão Floral Delicado',
    brand: 'Natura',
    description: 'Fragrância suave e refrescante que prolonga a deliciosa sensação de banho tomado. Traz o aconchego do algodão combinado com toques florais delicados e musk confortável. Ideal para aplicar em abundância.',
    price: 64.90,
    oldPrice: 79.90,
    category: 'Perfume',
    stock: 15,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/PRODUTO/NATBRA-72221_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/PRODUTO/NATBRA-72221_2.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-108155_1.jpg'
    ],
    colors: ['Rosa', 'Transparente'],
    size: '200ml'
  },
  {
    id: '12',
    name: 'Natura Una Base Sérum FPS 18 Nude Me',
    brand: 'Natura',
    description: 'Une o tratamento profundo do sérum com a sofisticação da maquiagem de alta definição. Acabamento radiante e textura fluida ultraleve que permite construir camadas sem pesar, tratando a vitalidade da pele.',
    price: 119.90,
    oldPrice: 145.90,
    category: 'Maquiagem',
    stock: 12,
    image: 'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-110201_1.jpg',
    gallery: [
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-110201_2.jpg',
      'https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/Produtos/NATBRA-110201_3.jpg'
    ],
    colors: ['Nude', 'Pêssego'],
    size: '30ml'
  }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: '1',
    name: 'Ana Silva',
    phone: '11999999999',
    email: 'ana@email.com',
    address: 'Rua das Flores, 123',
    createdAt: new Date().toISOString()
  }
];

export const WHATSAPP_NUMBER = '5511999999999';

export const DEFAULT_CONSULTANT_LINK = 'https://www.minhaloja.natura.com/consultoria/pattytoty';
export const DEFAULT_CONSULTANT_MESSAGE = 'Conheça a Minha Loja e aproveite os produtos incríveis que selecionei para você! Clique no link e faça seu pedido agora:';
