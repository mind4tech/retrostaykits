import React, { useState } from 'react';
import { Check, Sparkles, ChevronRight, Building2 } from 'lucide-react';
import { Language } from '../types';
import { KITS_DATA } from '../data/content';
import { playSound } from '../utils/sound';

interface KitsSectionProps {
  lang: Language;
  onSelectKit: (kitId: 'deluxe' | 'premium' | 'ultimate', qty?: number) => void;
}

const VOLUME_TIERS = [
  { qty: 1, discount: 0 },
  { qty: 3, discount: 0.05 },
  { qty: 5, discount: 0.10 },
  { qty: 10, discount: 0.12 }
] as const;

export const KitsSection: React.FC<KitsSectionProps> = ({ lang, onSelectKit }) => {
  const [selectedQty, setSelectedQty] = useState<number>(10);
  const currentTier = VOLUME_TIERS.find((t) => t.qty === selectedQty) || VOLUME_TIERS[0];
  const discountPct = Math.round(currentTier.discount * 100);

  return (
    <section id="kits" className="py-20 bg-[#0f0c29] border-b border-[#2b2568]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-semibold tracking-widest uppercase text-[#35e6d8] mb-2">
            {lang === 'pt' ? 'Coleção de Kits Plug & Play' : lang === 'es' ? 'Colección de Kits' : 'Plug & Play Hardware Bundles'}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white mb-4">
            {lang === 'pt' ? 'Escolha seu Kit Game Den' : lang === 'es' ? 'Elige tu Kit Game Den' : 'Pick your Game Den kit'}
          </h2>
          <p className="text-[#b9b3e0] text-base sm:text-lg">
            {lang === 'pt'
              ? 'Todos os kits trazem a mesma estética marcante de Game Room. Você escolhe o nível do console. Estamos atendendo os primeiros pedidos em lotes limitados.'
              : lang === 'es'
              ? 'Todos los kits tienen la misma estética Game Room. Tú eliges la consola. Estamos entregando los primeros pedidos en cantidades limitadas.'
              : 'Every kit has the same iconic Game Room look. You choose the console. We are filling first-run orders now, in limited quantities.'}
          </p>
        </div>

        {/* 3 Bundle Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {KITS_DATA.map((kit) => {
            const isPopular = kit.popular;
            const highlightsList = kit.highlights[lang] || kit.highlights.en;
            const taglineText = kit.tagline[lang] || kit.tagline.en;

            return (
              <article
                key={kit.id}
                className={`relative rounded-2xl flex flex-col transition-all duration-300 ${
                  isPopular
                    ? 'bg-[#181447] border-2 border-[#FF7A00] shadow-[0_0_35px_rgba(255,122,0,0.3)] md:-translate-y-2'
                    : 'bg-[#141038] border-2 border-[#3a3480]/80 hover:border-[#4d45a3]'
                }`}
              >
                {/* Popular Marker */}
                {isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-[#FF7A00] to-[#ff4d94] text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-[0_0_15px_rgba(255,122,0,0.6)] flex items-center gap-1.5 whitespace-nowrap z-20">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'pt' ? 'Mais popular' : lang === 'es' ? 'Más popular' : 'Most popular'}
                    </span>
                  </div>
                )}

                {/* Product Image Showcase */}
                <div className="relative w-full aspect-[4/3] rounded-t-2xl overflow-hidden bg-[#0a081a] border-b border-[#2b2568]">
                  <img
                    src={kit.image}
                    alt={`${kit.name} Game Room Kit`}
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141038] via-transparent to-transparent opacity-80" />
                  
                  {/* Console badge */}
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
                    <span className="font-mono text-[#35e6d8] font-semibold bg-[#0b0920]/80 px-2.5 py-1 rounded border border-[#35e6d8]/30 backdrop-blur-sm">
                      {kit.consoleModel}
                    </span>
                  </div>
                </div>

                {/* Card Content Body */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col">
                  {/* Title & Price */}
                  <div className="flex items-baseline justify-between mb-1">
                    <h3 className="font-display text-2xl sm:text-3xl text-white">
                      {kit.name}
                    </h3>
                    <div className="text-right">
                      <div className="flex items-baseline justify-end gap-2">
                        {currentTier.discount > 0 && (
                          <span className="text-sm font-mono text-[#7d77b0] line-through tabular-nums">
                            ${kit.price}
                          </span>
                        )}
                        <div className="font-display text-3xl sm:text-4xl text-[#ffc93c] tabular-nums">
                          ${Math.round(kit.price * (1 - currentTier.discount))}
                        </div>
                      </div>
                      <div className="text-xs text-[#b9b3e0]">
                        {lang === 'pt' ? 'por kit completo' : lang === 'es' ? 'por kit completo' : 'per complete kit'}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#b9b3e0] mb-6 line-clamp-2">
                    {taglineText}
                  </p>

                  {/* Highlights checklist */}
                  <ul className="space-y-3 mb-8 flex-1">
                    {highlightsList.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#e2ddff]">
                        <span className="w-5 h-5 rounded-full bg-[#35e6d8]/15 text-[#35e6d8] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Primary CTA */}
                  <button
                    onClick={() => {
                      playSound('coin');
                      onSelectKit(kit.id, selectedQty);
                    }}
                    type="button"
                    className={`w-full py-3.5 px-4 rounded-lg font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2 active:scale-95 ${
                      isPopular
                        ? 'bg-gradient-to-r from-[#FF7A00] to-[#ff4d94] hover:from-[#ff8c1a] hover:to-[#ff6aa7] text-white shadow-[0_0_20px_rgba(255,122,0,0.5)]'
                        : 'bg-transparent border-2 border-[#35e6d8] text-[#35e6d8] hover:bg-[#35e6d8] hover:text-[#0b0920]'
                    }`}
                  >
                    <span>
                      {lang === 'pt' ? `Reservar ${kit.name}` : lang === 'es' ? `Reservar ${kit.name}` : `Reserve ${kit.name}`}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Equipping Portfolio Volume Banner */}
        <div className="mt-14 p-5 rounded-xl bg-[#181447]/60 border border-[#3a3480] flex flex-col lg:flex-row items-center justify-between gap-4 text-center lg:text-left">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#e2ddff] mr-1">
              <Building2 className="w-5 h-5 text-[#35e6d8] shrink-0" />
              <span>
                {lang === 'pt' ? 'Equipando:' : lang === 'es' ? 'Equipando:' : 'Equipping:'}
              </span>
            </div>

            {VOLUME_TIERS.map((tier) => {
              const isSelected = selectedQty === tier.qty;
              const label =
                tier.qty === 1
                  ? lang === 'pt'
                    ? '1 Imóvel'
                    : lang === 'es'
                    ? '1 Propiedad'
                    : '1 Property'
                  : lang === 'pt'
                  ? `${tier.qty} Imóveis`
                  : lang === 'es'
                  ? `${tier.qty} Propiedades`
                  : `${tier.qty} Properties`;

              return (
                <button
                  key={tier.qty}
                  type="button"
                  onClick={() => {
                    playSound('blip');
                    setSelectedQty(tier.qty);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border ${
                    isSelected
                      ? 'bg-[#35e6d8] text-[#0b0920] border-[#35e6d8] shadow-[0_0_12px_rgba(53,230,216,0.45)]'
                      : 'bg-[#0b0920]/80 text-[#b9b3e0] border-[#3a3480] hover:border-[#35e6d8]/60 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="text-xs sm:text-sm font-semibold text-[#ffc93c] bg-[#ffc93c]/10 border border-[#ffc93c]/30 px-3.5 py-1.5 rounded-lg shrink-0">
            {discountPct > 0
              ? lang === 'pt'
                ? `🎉 ${discountPct}% de Desconto por Volume de Portfólio Aplicado`
                : lang === 'es'
                ? `🎉 ${discountPct}% de Descuento por Volumen de Portafolio Aplicado`
                : `🎉 ${discountPct}% Portfolio Volume Discount Applied`
              : lang === 'pt'
              ? 'Preço unitário padrão · Selecione 3+ para desconto'
              : lang === 'es'
              ? 'Precio estándar · Elige 3+ propiedades para descuento'
              : 'Standard single-unit rate · Select 3+ for volume discount'}
          </div>
        </div>

      </div>
    </section>
  );
};
