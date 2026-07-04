
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  costPrice?: number;
  onSale?: boolean;
  category: 'Perfume' | 'Cosmético' | 'Maquiagem' | 'Outros';
  stock: number;
  image: string;
  gallery: string[];
  colors: string[];
  size?: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  label: string;
  description: string;
  minPurchase?: number;
  productId?: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  createdAt: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  date: string;
  items: OrderItem[];
  total: number;
  status: 'Pendente' | 'Entregue' | 'Cancelado';
  clientName?: string;
}

export interface StoreSettings {
  whatsapp: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  storeName: string;
  storeUrl?: string;
  customDomain?: string; // Novo campo para domínio profissional
  logo?: string;
  stockThreshold?: number;
  enableNotifications?: boolean;
  enableWhatsappAlerts?: boolean;
  adminPassword?: string; // Novo campo para trocar a senha do painel
  smtpHost?: string;
  smtpPort?: string;
  smtpUser?: string;
  smtpPass?: string;
  enableOrderEmailConfirmations?: boolean;
  bannerImage?: string; // Novo campo para o banner do topo gerado por IA
  highContrastMode?: boolean; // Novo campo para o modo de alto contraste
  shippingType?: 'fixed' | 'free_threshold' | 'free'; // Tipo de frete
  shippingFixedValue?: number; // Valor do frete fixo
  shippingFreeThreshold?: number; // Valor mínimo para frete grátis
}
