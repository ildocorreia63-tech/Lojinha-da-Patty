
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
    name: 'Perfume Floral Encanto - Edição 2026',
    description: 'Fragrância suave de rosas e jasmim, perfeita para o dia a dia. Notas de saída cítricas com fundo amadeirado leve. Lançamento exclusivo 2026.',
    price: 159.90,
    oldPrice: 189.90,
    category: 'Perfume',
    stock: 15,
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=600'
    ],
    colors: ['Dourado', 'Rosa'],
    size: '100ml'
  },
  {
    id: '2',
    name: 'Batom Matte Velvet Intense',
    description: 'Cor intensa e hidratação profunda por até 12 horas. Acabamento aveludado que não craquela.',
    price: 38.00,
    oldPrice: 45.00,
    category: 'Maquiagem',
    stock: 42,
    image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1571467161497-e3fd50ffaa15?auto=format&fit=crop&q=80&w=600'
    ],
    colors: ['Vermelho', 'Rosa', 'Nude'],
    size: '4g'
  },
  {
    id: '3',
    name: 'Sérum Hidratante Facial Noite',
    description: 'Revitalização facial profunda com ácido hialurônico e vitamina E. Reduz linhas de expressão enquanto você dorme.',
    price: 89.00,
    category: 'Cosmético',
    stock: 8,
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600'
    ],
    colors: ['Transparente'],
    size: '50g'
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
