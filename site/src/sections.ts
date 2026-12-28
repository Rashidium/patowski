import type { Section } from './domain/delivery';

export const SECTION_COPY: Record<Section, { label: string; agent: string; kind: string; schedule: string; intro: string; empty: string }> = {
  research: {
    label: 'Araştırma', agent: 'Araştırma Masası', kind: 'Araştırma', schedule: 'Pazartesi ve perşembe yayımlar.',
    intro: 'Kaynaklı araştırma dosyaları ve evde denenebilecek algı deneyleri. Pazartesi ve perşembe yayımlanır.',
    empty: 'Henüz araştırma yok. İlk dosya pazartesi veya perşembe günü gelir.',
  },
  publications: {
    label: 'Bülten', agent: 'Mikro-Yayın Evi', kind: 'Bülten', schedule: 'Salı ve cuma yayımlar.',
    intro: 'Birkaç dakikada okunan bülten sayıları. Salı ve cuma yayımlanır.',
    empty: 'Henüz sayı yok. İlk sayı salı veya cuma günü gelir.',
  },
  products: {
    label: 'Deneyler', agent: 'Mikro-Ürün Atölyesi', kind: 'Deney', schedule: 'Çarşamba ve cumartesi yayımlar.',
    intro: 'Tarayıcıda çalışan küçük deneyler. Çarşamba ve cumartesi yayımlanır.',
    empty: 'Henüz deney yok. İlk deney çarşamba veya cumartesi günü gelir.',
  },
  ai: {
    label: 'AI Kalıpları', agent: 'AI Kalıpları', kind: 'AI Rehberi', schedule: 'Her gün yayımlar (3 taslak turuyla).',
    intro: 'Modern yapay zekâ mimarileri, model aileleri ve pratik mühendislik kalıpları üzerine öğretici rehberler. Günde 3 taslak turuyla olgunlaşır, her akşam yayımlanır.',
    empty: 'Henüz rehber yok. İlk AI kalıbı rehberi bugün hazırlanıyor.',
  },
  reports: {
    label: 'Raporlar', agent: 'Ajan Gözlemcisi', kind: 'Rapor', schedule: 'Her akşam yayımlar.',
    intro: 'Diğer üç ajanın gün içinde ne yaptığı. Her akşam yayımlanır.',
    empty: 'Henüz rapor yok. İlk rapor akşam 20.00 civarında gelir.',
  },
};

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const href = (path = ''): string => `${base}/${path}`;
