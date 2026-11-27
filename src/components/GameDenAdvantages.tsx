import React from 'react';
import { DollarSign, Star, ShieldCheck } from 'lucide-react';
import { Language } from '../types';

interface GameDenAdvantagesProps {
  lang: Language;
}

export const GameDenAdvantages: React.FC<GameDenAdvantagesProps> = ({ lang }) => {
  const advantages = [
    {
      icon: DollarSign,
      color: 'text-[#ffc93c]',
      titleEn: 'Higher Nightly Rates & Occupancy',
      titleEs: 'Mayor Tarifa por Noche y Ocupación',
      titlePt: 'Diárias Mais Altas e Mais Reservas',
      descEn: 'Memorable entertainment amenities justify a stronger ADR and fill mid-week or off-season calendar gaps faster—often paying for the kit in 1–2 stays.',
      descEs: 'Las amenidades de entretenimiento únicas justifican una tarifa promedio más alta y ayudan a llenar huecos entre semana o temporada baja más rápido.',
      descPt: 'Comodidades exclusivas justificam diárias maiores e preenchem lacunas no meio da semana ou baixa temporada, pagando o kit em poucas estadias.'
    },
    {
      icon: Star,
      color: 'text-[#ff4d94]',
      titleEn: 'More Unforgettable 5-Star Reviews',
      titleEs: 'Más Reseñas Memorables de 5 Estrellas',
      titlePt: 'Mais Avaliações 5 Estrelas Espontâneas',
      descEn: 'Parents and kids bond over classic arcade games together instead of staring at separate phones—turning evenings into glowing review mentions.',
      descEs: 'Padres e hijos comparten risas frente al televisor con clásicos arcade en lugar de aislarse en sus teléfonos, logrando menciones de 5 estrellas.',
      descPt: 'Pais e filhos se divertem juntos com clássicos arcade em vez de ficarem isolados no celular, gerando elogios autênticos nas avaliações.'
    },
    {
      icon: ShieldCheck,
      color: 'text-[#10b981]',
      titleEn: 'Zero-Stress Technical Reliability',
      titleEs: 'Cero Complicaciones Técnicas',
      titlePt: 'Zero Dor de Cabeça Técnica',
      descEn: 'Keep guests entertained on rainy days with offline, factory-original built-in games—no guest logins, downloads, updates, or Wi-Fi troubleshooting.',
      descEs: 'Entretenimiento garantizado en días lluviosos sin cuentas de usuario, descargas ni caídas de Wi-Fi. Juegos de fábrica listos con solo encender.',
      descPt: 'Diversão garantida em dias de chuva sem senhas, downloads ou falhas de Wi-Fi. Jogos originais de fábrica prontos ao ligar na tomada.'
    }
  ];

  return (
    <section id="advantages" className="py-20 bg-[#120f30] border-b border-[#2b2568]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <div className="text-xs font-semibold tracking-widest uppercase text-[#35e6d8] mb-2">
              {lang === 'pt' ? 'Por que um Game Den?' : lang === 'es' ? '¿Por qué un Game Den?' : 'Why Game Den?'}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white">
              {lang === 'pt' ? 'Por que você precisa de um Game Den' : lang === 'es' ? 'Por qué necesitas un Game Den' : 'Why You Need a Game Den'}
            </h2>
          </div>
          <p className="text-[#b9b3e0] text-sm sm:text-base max-w-md">
            {lang === 'pt'
              ? 'Transforme uma sala comum ou cantinho livre em um diferencial que gera mais cliques, diárias mais altas e avaliações 5 estrelas.'
              : lang === 'es'
              ? 'Convierte cualquier sala o rincón en una amenidad estrella que atrae más clics, mejores tarifas por noche y reseñas inolvidables.'
              : 'Turn an ordinary living room or spare corner into a standout amenity that earns more clicks, higher nightly rates, and 5-star guest memories.'}
          </p>
        </div>

        {/* 3 Advantage Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {advantages.map((item, idx) => {
            const Icon = item.icon;
            const title = lang === 'pt' ? item.titlePt : lang === 'es' ? item.titleEs : item.titleEn;
            const desc = lang === 'pt' ? item.descPt : lang === 'es' ? item.descEs : item.descEn;

            return (
              <div
                key={idx}
                className="bg-[#181447] border border-[#3a3480] hover:border-[#35e6d8]/60 rounded-xl p-6 transition-all duration-200 group flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-lg bg-[#0b0920] border border-[#3a3480] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    <Icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <h3 className="font-bold text-lg text-white mb-2">
                    {title}
                  </h3>
                  <p className="text-sm text-[#b9b3e0] leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Host Guarantee Banner */}
        <div className="mt-14 p-5 rounded-xl bg-[#181447]/60 border border-[#3a3480] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#35e6d8] shrink-0" />
            <div className="text-sm text-[#e2ddff]">
              <b>
                {lang === 'pt' ? 'Garantia do anfitrião:' : lang === 'es' ? 'Garantía de anfitrión:' : 'Host guarantee:'}
              </b>{' '}
              {lang === 'pt'
                ? 'Substituição expressa gratuita em até 7 dias em caso de qualquer dano durante o transporte.'
                : lang === 'es'
                ? 'Sustitución inmediata sin costes en 7 días en caso de desperfecto de transporte.'
                : 'Free 7-day replacement if any component arrives damaged during transit.'}
            </div>
          </div>
          <span className="text-xs text-[#b9b3e0] font-mono shrink-0">
            {lang === 'pt' ? 'Envios em 2 a 4 dias úteis' : lang === 'es' ? 'Envíos en 2-4 días hábiles' : 'Dispatches in 2–4 business days'}
          </span>
        </div>

      </div>
    </section>
  );
};
