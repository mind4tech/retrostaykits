export type Language = 'en' | 'es' | 'pt';

export interface KitOption {
  id: 'deluxe' | 'premium' | 'ultimate';
  name: string;
  tagline: {
    en: string;
    es: string;
    pt: string;
  };
  consoleModel: string;
  price: number;
  popular?: boolean;
  image: string;
  highlights: {
    en: string[];
    es: string[];
    pt: string[];
  };
  specs: {
    gamesCount: { en: string; es: string; pt: string };
    controllers: { en: string; es: string; pt: string };
    tvConnection: { en: string; es: string; pt: string };
    neonSign: { en: string; es: string; pt: string };
    wallArt: { en: string; es: string; pt: string };
    warranty: { en: string; es: string; pt: string };
  };
}

export interface ReservationData {
  name: string;
  company: string;
  email: string;
  phone: string;
  propertyCount: string;
  kit: 'deluxe' | 'premium' | 'ultimate' | 'custom';
  quantity: number;
  customNeonText?: string;
  message: string;
}
