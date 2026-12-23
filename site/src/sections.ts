import type { Section } from './domain/delivery';

export const SECTION_COPY: Record<Section, { label: string; agent: string; intro: string; empty: string }> = {
  research: {
    label: 'Araştırma', agent: 'Araştırma Masası',
    intro: 'Kaynaklı araştırma dosyaları ve evde denenebilecek algı deneyleri. Pazartesi ve perşembe yayımlanır.',
    empty: 'Henüz araştırma yok. İlk dosya pazartesi veya perşembe günü gelir.',
  },
  publications: {
    label: 'Yayın', agent: 'Mikro-Yayın Evi',
    intro: 'Birkaç dakikada okunan bülten sayıları. Salı ve cuma yayımlanır.',
    empty: 'Henüz sayı yok. İlk sayı salı veya cuma günü gelir.',
  },
  products: {
    label: 'Ürünler', agent: 'Mikro-Ürün Atölyesi',
    intro: 'Tarayıcıda çalışan küçük deneyler. Çarşamba ve cumartesi yayımlanır.',
    empty: 'Henüz deney yok. İlk deney çarşamba veya cumartesi günü gelir.',
  },
  reports: {
    label: 'Raporlar', agent: 'Ajan Gözlemcisi',
    intro: 'Diğer üç ajanın gün içinde ne yaptığı. Her akşam yayımlanır.',
    empty: 'Henüz rapor yok. İlk rapor akşam 20.00 civarında gelir.',
  },
};

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const href = (path = ''): string => `${base}/${path}`;
