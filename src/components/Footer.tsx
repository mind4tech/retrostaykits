import React from 'react';
import { Mail, ShieldCheck } from 'lucide-react';
import { Language } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  lang: Language;
}

export const Footer: React.FC<FooterProps> = ({ lang }) => {
  return (
    <footer className="bg-[#0b0920] border-t border-[#3a3480]/60 py-12 sm:py-16 text-sm text-[#8c86bc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-8 border-b border-[#252055]">
          <div>
            <a href="#top" className="inline-block transition-opacity hover:opacity-90">
              <BrandLogo size="md" />
            </a>
            <div className="text-xs text-[#b9b3e0] mt-2">
              {lang === 'pt'
                ? 'Kits Game Den prontos para aluguel de temporada e Airbnb'
                : lang === 'es'
                ? 'Kits Game Den llave en mano para alquileres vacacionales'
                : 'Turnkey Game Den kits for vacation rentals'}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <a
              href="#reserve"
              className="flex items-center gap-1.5 text-white hover:text-[#35e6d8] transition-colors font-mono"
            >
              <Mail className="w-4 h-4 text-[#FF7A00]" />
              <span>info@retrostay.net</span>
            </a>
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div className="space-y-3 text-xs leading-relaxed max-w-4xl">
          <div className="flex items-center gap-2 text-[#35e6d8] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {lang === 'pt'
                ? 'Aviso legal e independência da marca'
                : lang === 'es'
                ? 'Aviso legal e independencia comercial'
                : 'Independent Startup Disclaimer'}
            </span>
          </div>

          <p>
            {lang === 'pt'
              ? 'RetroStay é uma startup independente e não possui vínculo, patrocínio ou endosso da Atari ou da AtGames. Atari e os nomes de produtos associados são marcas comerciais de seus respectivos proprietários e são utilizados exclusivamente para identificar os consoles inclusos em cada kit. Os consoles são comercializados originais de fábrica e sem qualquer modificação.'
              : lang === 'es'
              ? 'RetroStay es una empresa emergente independiente y no está afiliada ni respaldada por Atari ni AtGames. Atari y los nombres de productos relacionados son marcas comerciales registradas de sus respectivos propietarios y se utilizan únicamente con fines descriptivos para identificar las consolas incluidas en cada kit. Todas las consolas se comercializan estrictamente originales de fábrica y sin modificaciones de software o hardware.'
              : 'RetroStay is an independent startup and is not affiliated with or endorsed by Atari or AtGames. Atari and related product names are trademarks of their respective owners and are used only to identify the consoles included in each kit. Consoles are sold unmodified.'}
          </p>

          <p className="text-[#645e95]">
            © {new Date().getFullYear()} RetroStay. {lang === 'pt' ? 'Todos os direitos reservados.' : lang === 'es' ? 'Todos los derechos reservados.' : 'All rights reserved.'} Designed for vacation rental hosts, Airbnb Superhosts, and boutique hospitality properties.
          </p>
        </div>

      </div>
    </footer>
  );
};
