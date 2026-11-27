import React, { useState } from 'react';
import { Printer, Download, Sparkles, X, Check } from 'lucide-react';
import { Language } from '../types';
import { playSound } from '../utils/sound';

interface GuestCareCardModalProps {
  lang: Language;
  onClose: () => void;
}

export const GuestCareCardModal: React.FC<GuestCareCardModalProps> = ({ lang, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [selectedLang, setSelectedLang] = useState<'bilingual' | 'pt' | 'es' | 'en'>('bilingual');

  const handlePrint = () => {
    playSound('coin');
    window.print();
  };

  const handleCopyText = () => {
    playSound('coin');
    let textToCopy = '';
    if (selectedLang === 'pt' || (selectedLang === 'bilingual' && lang === 'pt')) {
      textToCopy = `GUIA DO GAME ROOM PARA HÓSPEDES
1. ENTRADA DA TV: Mude a fonte da TV para HDMI 2 (Retro Gaming).
2. LIGAR: Pressione o botão POWER no console. O letreiro neon tem interruptor no fio.
3. JOGAR: Use o Joystick 1 para navegar entre mais de 100 jogos clássicos. Aperte o botão vermelho para iniciar.
4. CUIDADOS: Mantenha bebidas na mesa de centro e guarde os controles no suporte após jogar.
Divirta-se batendo o recorde!`;
    } else {
      textToCopy = `WELCOME TO THE RETRO GAME ROOM!
1. TV SETUP: Switch your TV input to HDMI 2 (Retro Gaming).
2. POWER ON: Press the red POWER button on the console base.
3. SELECT GAME: Use Joystick 1 to browse through 100+ classics. Press FIRE to launch.
4. CARE NOTE: Please keep food/drinks on the table and return controllers after playing.
Have fun setting the high score!`;
    }

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
      <div className="bg-[#141038] border-2 border-[#FF7A00] rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#3a3480] pb-4 mb-6">
          <div>
            <div className="text-xs font-mono uppercase text-[#35e6d8] flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {lang === 'pt' ? 'Recurso Pronto para Anfitriões' : lang === 'es' ? 'Recurso para Anfitriones' : 'Turnkey Host Asset'}
              </span>
            </div>
            <h3 className="font-display text-2xl text-white">
              {lang === 'pt' ? 'Cartão de Instruções para o Hóspede' : lang === 'es' ? 'Tarjeta de Instrucciones para Huéspedes' : 'Tabletop Guest Care Card'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#0b0920] text-[#b9b3e0] hover:text-white flex items-center justify-center border border-[#3a3480] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#b9b3e0] mb-5">
          {lang === 'pt'
            ? 'Este cartão é enviado impresso em papel couchê de alta gramatura para colocar num porta-retrato ao lado da TV. Reduz dúvidas técnicas dos hóspedes em mais de 90%.'
            : lang === 'es'
            ? 'Esta tarjeta viene impresa en cartulina mate de alto gramaje para colocar en un marco 10x15cm junto a la TV. Reduce dudas de huéspedes en un 90%.'
            : 'Included printed on heavy matte cardstock ready for a 4x6" tabletop frame beside the TV. Eliminates 90% of guest tech inquiries.'}
        </p>

        {/* Language Tabs - Ordered 1-EN, 2-ES, 3-PT */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            onClick={() => setSelectedLang('en')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold tracking-wider border ${selectedLang === 'en' ? 'bg-[#FF7A00] text-white border-[#FF7A00]' : 'bg-[#1b1747] text-[#b9b3e0] border-[#3a3480]'}`}
          >
            EN
          </button>
          <button
            onClick={() => setSelectedLang('es')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold tracking-wider border ${selectedLang === 'es' ? 'bg-[#FF7A00] text-white border-[#FF7A00]' : 'bg-[#1b1747] text-[#b9b3e0] border-[#3a3480]'}`}
          >
            ES
          </button>
          <button
            onClick={() => setSelectedLang('pt')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold tracking-wider border ${selectedLang === 'pt' ? 'bg-[#FF7A00] text-white border-[#FF7A00]' : 'bg-[#1b1747] text-[#b9b3e0] border-[#3a3480]'}`}
          >
            PT
          </button>
          <button
            onClick={() => setSelectedLang('bilingual')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold tracking-wider border ${selectedLang === 'bilingual' ? 'bg-[#35e6d8] text-[#0b0920] border-[#35e6d8]' : 'bg-[#1b1747] text-[#b9b3e0] border-[#3a3480]'}`}
          >
            EN / ES / PT
          </button>
        </div>

        {/* Printable Card Preview */}
        <div className="bg-[#fcfaf2] text-[#1a1824] rounded-xl p-6 sm:p-7 shadow-inner border border-stone-300 font-sans leading-relaxed select-text">
          <div className="border-b-2 border-[#1a1824] pb-3 mb-4 flex items-center justify-between">
            <span className="font-display tracking-wider text-xl text-[#FF7A00]">RETRO GAME DEN</span>
            <span className="text-xs font-mono font-bold uppercase text-stone-500">GUEST GUIDE</span>
          </div>

          {(selectedLang === 'bilingual' || selectedLang === 'pt') && (
            <div className="mb-4">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-1 flex items-center gap-1.5">
                <span>🇧🇷</span>
                <span>PORTUGUÊS</span>
              </div>
              <ul className="text-xs space-y-1.5 list-disc pl-4 text-stone-800">
                <li><b>1. Entrada da TV:</b> Mude a fonte da televisão para <b>HDMI 2</b> (Retro Gaming).</li>
                <li><b>2. Ligar:</b> Aperte o botão Power na base do console. O letreiro neon tem botão no fio.</li>
                <li><b>3. Começar a Jogar:</b> Use o Joystick 1 para navegar entre os jogos. Aperte o botão vermelho para iniciar.</li>
                <li><b>4. Cuidados:</b> Mantenha comidas e bebidas na mesa de centro e recoloque os controles no lugar após o uso.</li>
              </ul>
            </div>
          )}

          {(selectedLang === 'bilingual' || selectedLang === 'en') && (
            <div className={`mb-4 ${selectedLang === 'bilingual' ? 'pt-3 border-t border-stone-300' : ''}`}>
              <div className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-1 flex items-center gap-1.5">
                <span>🇺🇸</span>
                <span>ENGLISH</span>
              </div>
              <ul className="text-xs space-y-1.5 list-disc pl-4 text-stone-800">
                <li><b>1. TV Input:</b> Switch television source to <b>HDMI 2</b> (Retro Gaming).</li>
                <li><b>2. Power On:</b> Press the Power toggle on the console base. Neon sign switch is on the cord.</li>
                <li><b>3. Start Playing:</b> Use Joystick 1 to select from over 100 classics. Press the red button to launch.</li>
                <li><b>4. Care Note:</b> Please keep food/drinks on the coffee table and return controllers to the dock.</li>
              </ul>
            </div>
          )}

          {selectedLang === 'es' && (
            <div className="mb-4">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-1 flex items-center gap-1.5">
                <span>🇪🇸</span>
                <span>ESPAÑOL</span>
              </div>
              <ul className="text-xs space-y-1.5 list-disc pl-4 text-stone-800">
                <li><b>1. Entrada de TV:</b> Cambia el canal de entrada del televisor a <b>HDMI 2</b>.</li>
                <li><b>2. Encendido:</b> Presiona el botón Power en la consola. El neón tiene interruptor en el cable.</li>
                <li><b>3. Jugar:</b> Usa el mando 1 para navegar entre los juegos y el botón rojo para iniciar.</li>
                <li><b>4. Cuidado:</b> Mantén bebidas alejadas de la consola y deja los mandos en su sitio al salir.</li>
              </ul>
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-stone-200 text-center text-[11px] font-mono text-stone-500">
            {lang === 'pt'
              ? 'Tenha uma ótima estadia e supere o recorde! · Have fun setting the high score!'
              : 'Enjoy your stay & set the high score! · Disfruta tu estancia y supera el récord.'}
          </div>
        </div>

        {/* Modal actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handleCopyText}
            className="px-4 py-2 bg-[#1b1747] hover:bg-[#252060] text-xs font-bold text-white rounded-lg border border-[#3a3480] flex items-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#10b981]" /> : <Download className="w-3.5 h-3.5" />}
            <span>
              {copied 
                ? (lang === 'pt' ? 'Texto copiado!' : lang === 'es' ? '¡Copiado!' : 'Copied text!') 
                : (lang === 'pt' ? 'Copiar texto para mensagem no Airbnb' : lang === 'es' ? 'Copiar texto para mensaje de Airbnb' : 'Copy text for Airbnb message')}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-[#35e6d8] hover:bg-[#2bc4b7] text-xs font-bold text-[#0b0920] rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>
                {lang === 'pt' ? 'Imprimir Cartão' : lang === 'es' ? 'Imprimir tarjeta' : 'Print Care Card'}
              </span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#201b57] hover:bg-[#2c2675] text-xs font-semibold text-white rounded-lg"
            >
              {lang === 'pt' ? 'Fechar' : lang === 'es' ? 'Cerrar' : 'Close'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
