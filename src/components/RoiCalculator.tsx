import React, { useState } from 'react';
import { Calculator, TrendingUp, Star, Award } from 'lucide-react';
import { Language } from '../types';
import { playSound } from '../utils/sound';

interface RoiCalculatorProps {
  lang: Language;
}

export const RoiCalculator: React.FC<RoiCalculatorProps> = ({ lang }) => {
  const [properties, setProperties] = useState<number>(1);
  const [nightlyRate, setNightlyRate] = useState<number>(185);
  const [bookedNights, setBookedNights] = useState<number>(17);
  const [rateLift, setRateLift] = useState<number>(18);

  const kitCost = 189; // Standard Premium Kit price benchmark

  // Calculations
  const monthlyExtraPerProp = bookedNights * rateLift;
  const annualExtraPerProp = monthlyExtraPerProp * 12;
  const totalAnnualRevenue = annualExtraPerProp * properties;
  const totalInvestment = kitCost * properties;
  const netFirstYearProfit = totalAnnualRevenue - totalInvestment;
  const daysToPayback = Math.ceil(kitCost / rateLift);

  return (
    <section id="calculator" className="py-20 bg-[#0c0922] border-b border-[#2b2568]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-semibold tracking-widest uppercase text-[#35e6d8] mb-2 flex items-center justify-center gap-1.5">
            <Calculator className="w-4 h-4 text-[#35e6d8]" />
            <span>
              {lang === 'pt' ? 'Calculadora de Retorno (ROI)' : lang === 'es' ? 'Calculadora de Rentabilidad' : 'Host ROI & Payback'}
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white mb-4">
            {lang === 'pt' ? 'Quanto rende a mais um Game Room?' : lang === 'es' ? '¿Cuánto ingresa un Game Room?' : 'Calculate Your Rental Return'}
          </h2>
          <p className="text-[#b9b3e0] text-base sm:text-lg">
            {lang === 'pt'
              ? 'Espaços de entretenimento exclusivos para hóspedes e famílias permitem elevar a diária média (ADR) e preencher vagas na baixa temporada.'
              : lang === 'es'
              ? 'Las amenidades de ocio infantil y nostálgico permiten aumentar el precio por noche y mejorar la ocupación en temporada baja.'
              : 'Dedicated entertainment spaces let you command a higher average daily rate (ADR) and fill off-season calendar gaps.'}
          </p>
        </div>

        {/* Interactive Calculator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Sliders Input */}
          <div className="lg:col-span-7 bg-[#15113d] border-2 border-[#3a3480] rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xl">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#ffc93c]" />
              <span>
                {lang === 'pt' ? 'Números do seu imóvel' : lang === 'es' ? 'Tus parámetros de alquiler' : 'Your Property Numbers'}
              </span>
            </h3>

            <div className="space-y-6">
              {/* Properties Slider */}
              <div>
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-[#e2ddff] font-medium">
                    {lang === 'pt' ? 'Quantidade de imóveis' : lang === 'es' ? 'Propiedades que gestionas' : 'Number of Properties'}
                  </span>
                  <span className="font-mono text-lg font-bold text-[#35e6d8] tabular-nums">
                    {properties} {properties === 1 ? (lang === 'pt' ? 'imóvel' : lang === 'es' ? 'alojamiento' : 'property') : (lang === 'pt' ? 'imóveis' : lang === 'es' ? 'alojamientos' : 'properties')}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="12"
                  value={properties}
                  onChange={(e) => {
                    setProperties(parseInt(e.target.value));
                    playSound('blip');
                  }}
                  className="w-full accent-[#35e6d8] cursor-pointer"
                />
              </div>

              {/* Current Nightly Rate */}
              <div>
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-[#e2ddff] font-medium">
                    {lang === 'pt' ? 'Diária média atual' : lang === 'es' ? 'Tarifa media por noche actual' : 'Current Average Nightly Rate'}
                  </span>
                  <span className="font-mono text-lg font-bold text-[#ffc93c] tabular-nums">
                    ${nightlyRate} / {lang === 'pt' ? 'noite' : lang === 'es' ? 'noche' : 'night'}
                  </span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="500"
                  step="5"
                  value={nightlyRate}
                  onChange={(e) => {
                    setNightlyRate(parseInt(e.target.value));
                    playSound('blip');
                  }}
                  className="w-full accent-[#ffc93c] cursor-pointer"
                />
              </div>

              {/* Monthly Booked Nights */}
              <div>
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-[#e2ddff] font-medium">
                    {lang === 'pt' ? 'Noites reservadas por mês' : lang === 'es' ? 'Noches reservadas al mes' : 'Booked Nights per Month'}
                  </span>
                  <span className="font-mono text-lg font-bold text-white tabular-nums">
                    {bookedNights} {lang === 'pt' ? 'noites' : lang === 'es' ? 'noches' : 'nights'}
                  </span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="28"
                  value={bookedNights}
                  onChange={(e) => {
                    setBookedNights(parseInt(e.target.value));
                    playSound('blip');
                  }}
                  className="w-full accent-white cursor-pointer"
                />
              </div>

              {/* Nightly rate lift */}
              <div>
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-[#e2ddff] font-medium">
                    {lang === 'pt' ? 'Aumento estimado por noite com Game Den' : lang === 'es' ? 'Aumento estimado por noche con Game Den' : 'Estimated Nightly Rate Lift'}
                  </span>
                  <span className="font-mono text-lg font-bold text-[#FF7A00] tabular-nums">
                    +${rateLift} / {lang === 'pt' ? 'noite' : lang === 'es' ? 'noche' : 'night'}
                  </span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="40"
                  step="2"
                  value={rateLift}
                  onChange={(e) => {
                    setRateLift(parseInt(e.target.value));
                    playSound('blip');
                  }}
                  className="w-full accent-[#FF7A00] cursor-pointer"
                />
                <div className="text-xs text-[#9d97cf] mt-1.5">
                  {lang === 'pt'
                    ? 'Um acréscimo de apenas US$ 15 a 25 por noite é facilmente aceito por famílias que buscam lazer no imóvel.'
                    : lang === 'es'
                    ? 'Un incremento de tan solo $15-$25/noche es fácilmente absorbido por familias y parejas en busca de ocio nocturno.'
                    : 'A modest $15–$25 nightly bump is standard for rentals offering dedicated game amenities.'}
                </div>
              </div>
            </div>

            {/* Proof badges */}
            <div className="mt-8 pt-6 border-t border-[#3a3480]/60 grid grid-cols-2 gap-3 text-xs text-[#b9b3e0]">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#ffc93c] shrink-0" />
                <span>
                  {lang === 'pt' ? 'Mais avaliações 5 estrelas' : lang === 'es' ? 'Más menciones de 5 estrellas' : 'Increases 5-star review rate'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#35e6d8] shrink-0" />
                <span>
                  {lang === 'pt' ? 'Selo de Hóspede Favorito' : lang === 'es' ? 'Elegible como Guest Favorite' : 'Boosts "Guest Favorite" rank'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Financial Results Display */}
          <div className="lg:col-span-5 bg-gradient-to-b from-[#1b1747] to-[#120f30] border-2 border-[#FF7A00] rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-[0_0_30px_rgba(255,122,0,0.25)]">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[#35e6d8] mb-1">
                {lang === 'pt' ? 'Retorno de Investimento Projetado' : lang === 'es' ? 'Retorno de Inversión Estimado' : 'Projected Financial Impact'}
              </div>
              
              <div className="mt-4 mb-6">
                <div className="text-xs text-[#b9b3e0] uppercase font-semibold">
                  {lang === 'pt' ? 'Receita Bruta Adicional / Ano' : lang === 'es' ? 'Beneficio Anual Adicional' : 'Additional Annual Gross Revenue'}
                </div>
                <div className="font-display text-4xl sm:text-5xl text-[#ffc93c] tabular-nums mt-1">
                  +${totalAnnualRevenue.toLocaleString()}
                </div>
                <div className="text-xs text-[#b9b3e0] mt-1">
                  {lang === 'pt'
                    ? `(+$${monthlyExtraPerProp.toLocaleString()} / mês por imóvel)`
                    : lang === 'es' 
                    ? `(+$${monthlyExtraPerProp.toLocaleString()} / mes por propiedad)` 
                    : `(+$${monthlyExtraPerProp.toLocaleString()} / month per property)`}
                </div>
              </div>

              {/* Payback period card */}
              <div className="p-4 rounded-xl bg-[#0b0920]/80 border border-[#35e6d8]/40 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">
                    {lang === 'pt' ? 'Tempo de amortização:' : lang === 'es' ? 'Tiempo de amortización:' : 'Payback Timeline:'}
                  </span>
                  <span className="font-display text-2xl text-[#35e6d8] tabular-nums">
                    {daysToPayback} {lang === 'pt' ? 'noites' : lang === 'es' ? 'noches' : 'nights'}
                  </span>
                </div>
                <div className="text-xs text-[#b9b3e0] mt-1">
                  {lang === 'pt'
                    ? `O kit inteiro se paga com apenas ${daysToPayback} noites reservadas.`
                    : lang === 'es'
                    ? `El kit se paga solo con apenas ${daysToPayback} noches reservadas.`
                    : `The entire kit pays for itself in just ${daysToPayback} booked nights.`}
                </div>
              </div>

              {/* Net ROI stat */}
              <div className="space-y-2.5 text-xs text-[#e2ddff]">
                <div className="flex justify-between py-1.5 border-b border-[#2b2568]">
                  <span className="text-[#b9b3e0]">
                    {lang === 'pt' ? 'Investimento Inicial (Kits):' : lang === 'es' ? 'Inversión inicial (Kits):' : 'Initial Kit Investment:'}
                  </span>
                  <span className="font-mono font-bold text-white tabular-nums">${totalInvestment}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#2b2568]">
                  <span className="text-[#b9b3e0]">
                    {lang === 'pt' ? 'Lucro Líquido no 1º Ano:' : lang === 'es' ? 'Ganancia Neta Año 1:' : 'Net Year 1 Profit:'}
                  </span>
                  <span className="font-mono font-bold text-[#35e6d8] tabular-nums">+${netFirstYearProfit.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[#b9b3e0]">
                    {lang === 'pt' ? 'Retorno sobre o Investimento:' : lang === 'es' ? 'Retorno sobre inversión (ROI):' : 'Return on Investment:'}
                  </span>
                  <span className="font-mono font-bold text-[#FF7A00] tabular-nums">{Math.round((totalAnnualRevenue / totalInvestment) * 100)}%</span>
                </div>
              </div>
            </div>

            {/* Bottom CTA to reserve */}
            <div className="mt-8 pt-4">
              <a
                href="#reserve"
                onClick={() => playSound('coin')}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-[#FF7A00] to-[#ff4d94] hover:from-[#ff8c1a] hover:to-[#ff6aa7] text-white font-bold text-sm rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <span>
                  {lang === 'pt' ? 'Equipar Meu Imóvel Agora' : lang === 'es' ? 'Comenzar con tu Alojamiento' : 'Equip Your Rental Now'}
                </span>
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
