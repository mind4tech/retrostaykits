import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { Language } from '../types';
import { FAQS } from '../data/content';
import { playSound } from '../utils/sound';

interface FaqSectionProps {
  lang: Language;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ lang }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    playSound('blip');
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-20 bg-[#0d0a27] border-b border-[#2b2568]/70">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <div className="text-xs font-semibold tracking-widest uppercase text-[#35e6d8] mb-2 flex items-center justify-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-[#35e6d8]" />
            <span>
              {lang === 'pt' ? 'Perguntas Frequentes' : lang === 'es' ? 'Preguntas Frecuentes' : 'Frequently Asked Questions'}
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl text-white mb-4">
            {lang === 'pt' ? 'Perguntas e Respostas' : lang === 'es' ? 'Preguntas y Respuestas' : 'Questions'}
          </h2>
          <p className="text-[#b9b3e0] text-base">
            {lang === 'pt'
              ? 'Tudo o que você precisa saber sobre hardware, garantias, envios e suporte para o seu imóvel.'
              : lang === 'es'
              ? 'Todo lo que necesitas saber sobre garantías, legalidad y soporte para tu alojamiento.'
              : 'Clear answers on hardware integrity, damage protection, and multi-unit orders.'}
          </p>
        </div>

        {/* Accordion list */}
        <div className="space-y-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            const question = lang === 'pt' ? faq.qPt : lang === 'es' ? faq.qEs : faq.qEn;
            const answer = lang === 'pt' ? faq.aPt : lang === 'es' ? faq.aEs : faq.aEn;

            return (
              <div
                key={idx}
                className="bg-[#15113d] border border-[#3a3480] rounded-xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-base sm:text-lg text-white hover:text-[#35e6d8] transition-colors"
                >
                  <span>{question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#35e6d8] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-sm sm:text-base text-[#b9b3e0] leading-relaxed border-t border-[#2b2568]/60 animate-in fade-in">
                    {answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Direct contact note */}
        <div className="mt-12 text-center text-sm text-[#b9b3e0]">
          {lang === 'pt'
            ? 'Tem alguma dúvida específica sobre seu imóvel ou entrega no Brasil?'
            : lang === 'es'
            ? '¿Tienes otra consulta específica?'
            : 'Have a custom inquiry or special property layout?'}{' '}
          <a
            href="#reserve"
            className="text-[#FF7A00] hover:underline font-semibold"
          >
            info@retrostay.net
          </a>
        </div>

      </div>
    </section>
  );
};
