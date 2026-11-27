/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { KitsSection } from './components/KitsSection';
import { RoiCalculator } from './components/RoiCalculator';
import { GameDenAdvantages } from './components/GameDenAdvantages';
import { InstallationSteps } from './components/InstallationSteps';
import { FaqSection } from './components/FaqSection';
import { ReserveSection } from './components/ReserveSection';
import { Footer } from './components/Footer';
import { Language } from './types';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [selectedKitId, setSelectedKitId] = useState<'deluxe' | 'premium' | 'ultimate' | 'custom'>('premium');
  const [reserveQty, setReserveQty] = useState<number>(1);
  const [customNeonText] = useState('GAME ROOM');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectKit = (kitId: 'deluxe' | 'premium' | 'ultimate', qty?: number) => {
    setSelectedKitId(kitId);
    if (qty && qty > 0) {
      setReserveQty(qty);
    }
    scrollToSection('reserve');
  };

  return (
    <div id="top" className="min-h-screen bg-[#120f30] text-[#f5f1ff] flex flex-col font-body selection:bg-[#FF7A00] selection:text-white">
      {/* Top Navigation */}
      <Header
        lang={lang}
        onSetLang={setLang}
        onReserveClick={() => scrollToSection('reserve')}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <Hero
          lang={lang}
          onExploreKits={() => scrollToSection('kits')}
          onOpenReserve={() => scrollToSection('reserve')}
        />

        {/* Kits Section */}
        <KitsSection
          lang={lang}
          onSelectKit={handleSelectKit}
        />

        {/* Advantages of Having a Game Den */}
        <GameDenAdvantages
          lang={lang}
        />

        {/* Host Revenue & ROI Calculator */}
        <RoiCalculator
          lang={lang}
        />

        {/* Installation Steps */}
        <InstallationSteps
          lang={lang}
          onReserveClick={() => scrollToSection('reserve')}
        />

        {/* FAQ Accordion */}
        <FaqSection
          lang={lang}
        />

        {/* Reservation Builder Form */}
        <ReserveSection
          lang={lang}
          selectedKitId={selectedKitId}
          onKitChange={setSelectedKitId}
          requestedQty={reserveQty}
          customNeonText={customNeonText}
        />
      </main>

      {/* Footer */}
      <Footer lang={lang} />
    </div>
  );
}
