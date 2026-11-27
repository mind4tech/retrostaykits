import React from 'react';
import { PackageCheck, Tv, Sparkles, HeartHandshake, ArrowRight, Wrench } from 'lucide-react';
import { Language } from '../types';
import { playSound } from '../utils/sound';

interface InstallationStepsProps {
  lang: Language;
  onReserveClick: () => void;
}

export const InstallationSteps: React.FC<InstallationStepsProps> = ({ lang, onReserveClick }) => {
  const steps = [
    {
      num: '01',
      icon: PackageCheck,
      time: '3 min',
      titleEn: 'Reserve your kits',
      titleEs: 'Reserva tus kits',
      titlePt: 'Reserve seus kits',
      descEn: 'Pick your preferred console level and tell us how many units or properties you manage. We confirm inventory within 24–48 hours.',
      descEs: 'Elige tu nivel de consola y dinos cuántas propiedades gestionas. Confirmamos disponibilidad en 24 a 48 horas.',
      descPt: 'Escolha o nível de console desejado e informe quantos imóveis você administra. Confirmamos a disponibilidade em 24 a 48 horas.'
    },
    {
      num: '02',
      icon: Tv,
      time: '10 min',
      titleEn: 'Unbox & connect',
      titleEs: 'Desempaca y conecta',
      titlePt: 'Desembale e conecte',
      descEn: 'Plug HDMI and USB power into the TV. Boot the console to verify video and audio output, then test joystick buttons.',
      descEs: 'Conecta el cable HDMI y la alimentación a la TV. Enciende la consola para verificar audio y video y prueba los mandos.',
      descPt: 'Conecte o cabo HDMI e a fonte na TV. Ligue o console para conferir a imagem e o som e teste os controles.'
    },
    {
      num: '03',
      icon: Sparkles,
      time: '12 min',
      titleEn: 'Hang the signs',
      titleEs: 'Cuelga los letreros',
      titlePt: 'Pendure a decoração',
      descEn: 'Press damage-free 3M Command adhesive strips against clean dry drywall. Hang the LED neon sign and 2 brushed aluminum art plaques.',
      descEs: 'Presiona las tiras 3M Command removibles sobre la pared limpia. Cuelga el letrero de neón y las 2 láminas de aluminio.',
      descPt: 'Pressione as fitas adesivas 3M Command na parede limpa. Pendure o letreiro neon LED e as duas placas de alumínio escovado.'
    },
    {
      num: '04',
      icon: HeartHandshake,
      time: '5 min',
      titleEn: 'Leave the care card',
      titleEs: 'Deja la tarjeta de cuidado',
      titlePt: 'Apoie o cartão e fotografe',
      descEn: 'Place the tabletop guest care card beside the TV and take high-resolution hero photos to immediately update your Airbnb listing cover!',
      descEs: 'Coloca la tarjeta informativa junto a la TV y saca fotos de calidad para actualizar de inmediato la portada de tu anuncio en Airbnb.',
      descPt: 'Coloque o cartão de apoio ao lado da TV e tire fotos de alta resolução para atualizar de imediato a foto de capa do anúncio no Airbnb!'
    }
  ];

  return (
    <section id="how" className="py-20 bg-[#0d0a27] border-b border-[#2b2568]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-semibold tracking-widest uppercase text-[#FF7A00] mb-2">
            {lang === 'pt' ? 'Montagem Rápida em 35 Minutos' : lang === 'es' ? 'Montaje Rápido en 35 Minutos' : 'Zero Contractor Required'}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white mb-4">
            {lang === 'pt' ? 'Como funciona o processo' : lang === 'es' ? 'Cómo funciona el proceso' : 'How it works'}
          </h2>
          <p className="text-[#b9b3e0] text-base sm:text-lg">
            {lang === 'pt'
              ? 'Sem reformas, sem instaladores e sem furadeira. Apenas uma parede limpa e uma tomada comum.'
              : lang === 'es'
              ? 'Sin técnicos, sin polvo, sin taladrar. Solo necesitas una pared limpia y una toma de corriente.'
              : 'No installer, no messy dust, no tools beyond a clean wall and an electrical outlet.'}
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            const title = lang === 'pt' ? s.titlePt : lang === 'es' ? s.titleEs : s.titleEn;
            const desc = lang === 'pt' ? s.descPt : lang === 'es' ? s.descEs : s.descEn;

            return (
              <div
                key={idx}
                className="bg-[#15113d] border-2 border-[#3a3480] rounded-2xl p-6 sm:p-7 relative flex flex-col justify-between hover:border-[#35e6d8] transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-display text-3xl text-[#FF7A00] group-hover:scale-110 transition-transform">
                      {s.num}
                    </span>
                    <span className="text-[11px] font-mono text-[#35e6d8] bg-[#0b0920] px-2.5 py-1 rounded-full border border-[#35e6d8]/30">
                      ~{s.time}
                    </span>
                  </div>

                  <div className="w-10 h-10 rounded-lg bg-[#1f1954] flex items-center justify-center text-[#35e6d8] mb-4">
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="font-bold text-lg text-white mb-2">
                    {title}
                  </h3>

                  <p className="text-sm text-[#b9b3e0] leading-relaxed">
                    {desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#2b2568] flex items-center justify-between text-xs text-[#9d97cf]">
                  <span>
                    {lang === 'pt' ? `Etapa ${idx + 1} de 4` : lang === 'es' ? `Paso ${idx + 1} de 4` : `Step ${idx + 1} of 4`}
                  </span>
                  <span className="text-[#35e6d8]">
                    ✓ {lang === 'pt' ? 'Faça Você Mesmo' : lang === 'es' ? 'Listo' : 'DIY Ready'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 text-center">
          <button
            onClick={() => {
              playSound('coin');
              onReserveClick();
            }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#35e6d8] hover:bg-[#2bc4b7] text-[#0b0920] font-bold text-sm rounded-lg transition-all active:scale-95 shadow-[0_0_20px_rgba(53,230,216,0.35)]"
          >
            <span>
              {lang === 'pt' ? 'Começar reservando meus kits' : lang === 'es' ? 'Empieza reservando tus kits' : 'Reserve kits for your rentals'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Maintenance Plans Banner */}
        <div className="mt-12 p-5 rounded-xl bg-[#181447]/60 border border-[#3a3480] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <Wrench className="w-6 h-6 text-[#35e6d8] shrink-0" />
            <div className="text-sm text-[#e2ddff] font-semibold">
              {lang === 'pt'
                ? 'Pergunte sobre nossos Planos de Manutenção'
                : lang === 'es'
                ? 'Pregunta por nuestros Planes de Mantenimiento'
                : 'Ask about our Maintenance Plans'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('blip');
              onReserveClick();
            }}
            className="text-xs text-[#b9b3e0] hover:text-[#35e6d8] font-mono transition-colors shrink-0"
          >
            {lang === 'pt' ? 'Consultar com a equipe →' : lang === 'es' ? 'Consultar ahora →' : 'Inquire with our team →'}
          </button>
        </div>

      </div>
    </section>
  );
};
