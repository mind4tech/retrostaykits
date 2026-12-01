import React, { useState, useEffect } from 'react';
import {
  Mail,
  Send,
  Sparkles,
  Building,
  Phone,
  User,
  Package,
  MessageSquare,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { Language } from '../types';
import { playSound } from '../utils/sound';

interface ReserveSectionProps {
  lang: Language;
  selectedKitId: 'deluxe' | 'premium' | 'ultimate' | 'custom';
  onKitChange: (kit: 'deluxe' | 'premium' | 'ultimate' | 'custom') => void;
  requestedQty?: number;
  customNeonText: string;
}

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = 'bd76e685-35e7-453f-89bb-7b6d585137be';

export const ReserveSection: React.FC<ReserveSectionProps> = ({
  lang,
  selectedKitId,
  onKitChange,
  requestedQty,
  customNeonText,
}) => {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [qty, setQty] = useState<number>(requestedQty || 1);

  useEffect(() => {
    if (requestedQty && requestedQty > 0) {
      setQty(requestedQty);
    }
  }, [requestedQty]);

  const [neonText, setNeonText] = useState(
    selectedKitId === 'custom' ? '' : customNeonText || 'GAME ROOM'
  );
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  useEffect(() => {
    if (selectedKitId === 'custom') {
      setNeonText('');
    } else {
      setNeonText((prev) => (prev.trim() === '' ? customNeonText || 'GAME ROOM' : prev));
    }
  }, [selectedKitId, customNeonText]);

  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (!submitSuccess) return;
    const timer = setTimeout(() => {
      setSubmitSuccess(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, [submitSuccess]);

  const isCustomKit = selectedKitId === 'custom';

  // Price calculations
  const kitPrices: Record<string, number> = {
    deluxe: 169,
    premium: 189,
    ultimate: 229,
  };

  const unitPrice = isCustomKit ? 0 : kitPrices[selectedKitId] || 189;
  const subtotal = unitPrice * qty;

  // Bulk discounts (only for fixed-price kits)
  const discountRate = isCustomKit ? 0 : qty >= 10 ? 0.12 : qty >= 5 ? 0.1 : qty >= 3 ? 0.05 : 0;
  const discountAmount = subtotal * discountRate;
  const total = subtotal - discountAmount;

  const getKitDisplayName = (kitId: 'deluxe' | 'premium' | 'ultimate' | 'custom') => {
    if (kitId === 'custom') {
      return lang === 'pt'
        ? 'PERSONALIZADO'
        : lang === 'es'
        ? 'PERSONALIZADA'
        : 'CUSTOM';
    }
    return kitId.toUpperCase();
  };

  const getTaxAndShippingSuffix = () => {
    if (lang === 'pt') return '+ TAX + envio';
    if (lang === 'es') return '+ TAX + envío';
    return '+ TAX + shipping';
  };

  const estimatedTotalDisplay = isCustomKit
    ? ''
    : `$${total.toFixed(0)} ${getTaxAndShippingSuffix()}`;

  const getSummaryText = (codeOverride?: string) => {
    const code =
      codeOverride || (lang === 'pt' ? 'NOVO' : lang === 'es' ? 'NUEVO' : 'NEW');
    const discountPct = Math.round(discountRate * 100);
    const kitLabel = getKitDisplayName(selectedKitId);
    const totalLinePt = isCustomKit
      ? ''
      : `${estimatedTotalDisplay} (${discountRate > 0 ? `${discountPct}% de desconto por volume aplicado` : 'Padrão'})`;
    const totalLineEs = isCustomKit
      ? ''
      : `${estimatedTotalDisplay} (${discountRate > 0 ? `${discountPct}% de descuento por volumen aplicado` : 'Estándar'})`;
    const totalLineEn = isCustomKit
      ? ''
      : `${estimatedTotalDisplay} (${discountRate > 0 ? `${discountPct}% bulk discount applied` : 'Standard'})`;
    const neonDisplay = neonText.trim() ? `"${neonText}"` : '';

    if (lang === 'pt') {
      return `Solicitação de Reserva RetroStay [${code}]
-----------------------------------------
Idioma: PT
Nome: ${name}
Empresa/Imóveis: ${company || 'N/A'}
E-mail: ${email}
Telefone: ${phone || 'N/A'}
Kit Selecionado: ${kitLabel}
Quantidade: ${qty}
Frase no Letreiro Neon: ${neonDisplay}
Total Estimado: ${totalLinePt}

Mensagem do Anfitrião:
${message || 'Sem observações adicionais.'}`;
    }

    if (lang === 'es') {
      return `Solicitud de Reserva RetroStay [${code}]
-----------------------------------------
Idioma: ES
Nombre: ${name}
Empresa/Propiedades: ${company || 'N/A'}
Correo electrónico: ${email}
Teléfono: ${phone || 'N/A'}
Kit Seleccionado: ${kitLabel}
Cantidad: ${qty}
Texto del Letrero Neón: ${neonDisplay}
Total Estimado: ${totalLineEs}

Mensaje del Anfitrión:
${message || 'Sin notas adicionales.'}`;
    }

    return `RetroStay Reservation Request [${code}]
-----------------------------------------
Language: EN
Name: ${name}
Company/Properties: ${company || 'N/A'}
Email: ${email}
Phone: ${phone || 'N/A'}
Selected Kit: ${kitLabel}
Quantity: ${qty}
Custom Neon Sign Text: ${neonDisplay}
Estimated Total: ${totalLineEn}

Host Message:
${message || 'No additional notes.'}`;
  };

  const getSubjectText = (code: string) => {
    const kitUnit = qty === 1 ? 'kit' : 'kits';
    const kitLabel = getKitDisplayName(selectedKitId);
    if (lang === 'pt' || lang === 'es') {
      return `Reserva de Kit [${code}]: ${kitLabel} (${qty} ${kitUnit}) - ${name}`;
    }
    return `Kit Reservation [${code}]: ${kitLabel} (${qty} ${kitUnit}) - ${name}`;
  };

  const clearFormFields = () => {
    setName('');
    setCompany('');
    setEmail('');
    setPhone('');
    setQty(1);
    setNeonText(selectedKitId === 'custom' ? '' : customNeonText || 'GAME ROOM');
    setMessage('');
    setHoneypot('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;

    setIsSending(true);
    setErrorMessage('');
    setSubmitSuccess(false);

    const code = `RS-${Math.floor(10000 + Math.random() * 90000)}`;
    const kitLabel = getKitDisplayName(selectedKitId);
    const formattedMessage = getSummaryText(code);

    const formData = new FormData();
    formData.append('access_key', WEB3FORMS_ACCESS_KEY);
    formData.append('subject', getSubjectText(code));
    formData.append('from_name', 'RetroStay Kit Reservation');
    formData.append('replyto', email);
    if (honeypot) {
      formData.append('botcheck', honeypot);
    }
    formData.append('reservation_code', code);
    formData.append('name', name);
    formData.append('email', email);
    formData.append('company', company || 'N/A');
    formData.append('phone', phone || 'N/A');
    formData.append('kit', kitLabel);
    formData.append('quantity', String(qty));
    formData.append('neon_text', neonText);
    formData.append('estimated_total', estimatedTotalDisplay);
    formData.append('language', lang.toUpperCase());
    formData.append('message', formattedMessage);

    // Instant UI feedback: clear filled fields and unlock form right away
    clearFormFields();
    playSound('coin');
    setTimeout(() => setIsSending(false), 500);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    void fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      keepalive: true,
      body: formData,
      signal: controller.signal,
    })
      .then(async (response) => {
        clearTimeout(timeoutId);
        const result = (await response.json().catch(() => ({}))) as {
          success?: boolean | string;
          message?: string;
        };

        const isSuccess =
          response.ok && (result.success === true || result.success === 'true');

        if (!isSuccess) {
          setSubmitSuccess(false);
          const rawMsg = (result.message || '').trim();
          setErrorMessage(
            rawMsg ||
              (lang === 'pt'
                ? `Erro ao enviar pelo Web3Forms (${response.status}).`
                : lang === 'es'
                ? `Error al enviar por Web3Forms (${response.status}).`
                : `Web3Forms returned an error (${response.status}).`)
          );
          return;
        }

        setSubmitSuccess(true);
      })
      .catch((error: unknown) => {
        clearTimeout(timeoutId);
        const isAbort = error instanceof Error && error.name === 'AbortError';
        setErrorMessage(
          isAbort
            ? lang === 'pt'
              ? 'Tempo limite esgotado ao conectar com o Web3Forms.'
              : lang === 'es'
              ? 'Se agotó el tiempo de espera al conectar con Web3Forms.'
              : 'Request timed out while connecting to Web3Forms.'
            : lang === 'pt'
            ? 'Erro de conexão com o Web3Forms.'
            : lang === 'es'
            ? 'Error de conexión con Web3Forms.'
            : 'Network error connecting to Web3Forms.'
        );
      });
  };

  return (
    <section id="reserve" className="py-20 bg-[#120f30]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="text-xs font-semibold tracking-widest uppercase text-[#FF7A00] mb-2 flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FF7A00]" />
            <span>
              {lang === 'pt'
                ? 'Disponibilidade de Lote Prioritário'
                : lang === 'es'
                ? 'Disponibilidad Inmediata'
                : 'Priority First-Run Batch'}
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white mb-4">
            {lang === 'pt'
              ? 'Reserve seu Kit RetroStay'
              : lang === 'es'
              ? 'Reserva tu Kit RetroStay'
              : 'Reserve a Kit'}
          </h2>
          <p className="text-[#b9b3e0] text-base sm:text-lg">
            {lang === 'pt'
              ? 'Envie seus dados abaixo. Responderemos em até 2 dias úteis com a confirmação de estoque e estimativa de envio para o seu endereço.'
              : lang === 'es'
              ? 'Te responderemos en un plazo máximo de 2 días hábiles con la confirmación de inventario y plazos de entrega.'
              : 'Submit your reservation details below. We reply within 2 business days with inventory availability and shipping times.'}
          </p>
        </div>

        {/* Form */}
        <div className="bg-[#15113d] border-2 border-[#3a3480] rounded-2xl p-6 sm:p-10 shadow-2xl">
          {errorMessage && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-xl bg-[#3a1226] border border-[#ff4d6d] text-sm text-[#ffd6de] flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 text-[#ff6b81] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-white">
                  {lang === 'pt'
                    ? 'Não foi possível enviar o e-mail'
                    : lang === 'es'
                    ? 'No se pudo enviar el correo'
                    : 'Could not send email'}
                </div>
                <p className="text-xs mt-1">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
              {/* Web3Forms Honeypot */}
              <input
                type="text"
                name="botcheck"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
              />

              {/* Kit Selection Segmented Control */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#b9b3e0] mb-2.5">
                  {lang === 'pt'
                    ? '1. Selecione o Kit Desejado'
                    : lang === 'es'
                    ? '1. Selecciona el Kit'
                    : '1. Select Your Kit Tier'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: 'deluxe', label: 'Deluxe ($169)' },
                    { id: 'premium', label: 'Premium ($189)' },
                    { id: 'ultimate', label: 'Ultimate ($229)' },
                    {
                      id: 'custom',
                      label:
                        lang === 'pt'
                          ? 'Personalizado'
                          : lang === 'es'
                          ? 'Personalizada'
                          : 'Custom',
                    },
                  ].map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => {
                        playSound('blip');
                        onKitChange(k.id as 'deluxe' | 'premium' | 'ultimate' | 'custom');
                      }}
                      className={`py-3 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                        selectedKitId === k.id
                          ? 'bg-gradient-to-r from-[#FF7A00] to-[#ff4d94] text-white border-transparent shadow-[0_0_15px_rgba(255,122,0,0.4)]'
                          : 'bg-[#0b0920] text-[#b9b3e0] border-[#3a3480] hover:border-[#524a9e]'
                      }`}
                    >
                      {k.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Two columns: Quantity & Custom Neon Text */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#b9b3e0] mb-2 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[#35e6d8]" />
                    <span>
                      {lang === 'pt'
                        ? '2. Quantidade de kits'
                        : lang === 'es'
                        ? '2. Cantidad de kits'
                        : '2. Number of Kits'}
                    </span>
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        playSound('blip');
                        setQty(Math.max(1, qty - 1));
                      }}
                      className="w-11 h-11 rounded-lg bg-[#0b0920] border-2 border-[#3a3480] text-white font-bold text-lg hover:border-[#35e6d8] transition-colors flex items-center justify-center"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      name="quantity"
                      min="1"
                      max="50"
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-24 h-11 text-center bg-[#0b0920] border-2 border-[#3a3480] rounded-lg text-white font-mono font-bold text-base focus:border-[#35e6d8] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        playSound('blip');
                        setQty(qty + 1);
                      }}
                      className="w-11 h-11 rounded-lg bg-[#0b0920] border-2 border-[#3a3480] text-white font-bold text-lg hover:border-[#35e6d8] transition-colors flex items-center justify-center"
                    >
                      +
                    </button>

                    {!isCustomKit && qty >= 3 && (
                      <span className="text-xs font-mono text-[#ffc93c] bg-[#ffc93c]/15 px-2.5 py-1 rounded border border-[#ffc93c]/30">
                        {lang === 'es'
                          ? `${Math.round(discountRate * 100)}% DTO. Volumen`
                          : `${Math.round(discountRate * 100)}% OFF Volume`}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#b9b3e0] mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#FF7A00]" />
                    <span>
                      {lang === 'pt'
                        ? 'Frase no letreiro neon'
                        : lang === 'es'
                        ? 'Texto preferido del neón'
                        : 'Neon Sign Text Preference'}
                    </span>
                  </label>
                  <div className="relative">
                    <select
                      name="neon_text"
                      value={neonText}
                      onChange={(e) => {
                        playSound('blip');
                        setNeonText(e.target.value);
                      }}
                      className="w-full h-11 appearance-none bg-[#0b0920] border-2 border-[#3a3480] focus:border-[#35e6d8] rounded-lg px-3.5 pr-10 text-white font-display text-xs tracking-wider uppercase outline-none transition-colors cursor-pointer"
                    >
                      {isCustomKit && <option value="" className="bg-[#0b0920] text-white" />}
                      <option value="GAME ROOM" className="bg-[#0b0920] text-white">
                        Game Room
                      </option>
                      <option value="GAME ZONE" className="bg-[#0b0920] text-white">
                        Game Zone
                      </option>
                      <option value="GAME ON" className="bg-[#0b0920] text-white">
                        Game On
                      </option>
                      <option value="GAME DEN" className="bg-[#0b0920] text-white">
                        Game Den
                      </option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#b9b3e0] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              {/* Host contact details: 2x2 grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#b9b3e0] mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#35e6d8]" />
                    <span>
                      {lang === 'pt'
                        ? 'Nome completo *'
                        : lang === 'es'
                        ? 'Nombre completo *'
                        : 'Full Name *'}
                    </span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      lang === 'pt'
                        ? 'Joao Sousa'
                        : lang === 'es'
                        ? 'Pedro Perez'
                        : 'John Doe'
                    }
                    className="w-full bg-[#0b0920] border-2 border-[#3a3480] focus:border-[#35e6d8] rounded-lg p-3 text-white text-sm outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#b9b3e0] mb-1.5 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-[#35e6d8]" />
                    <span>
                      {lang === 'pt'
                        ? 'Empresa ou link do Airbnb / Booking'
                        : lang === 'es'
                        ? 'Empresa o enlace Airbnb / VRBO'
                        : 'Company or Listing Link'}
                    </span>
                  </label>
                  <input
                    type="text"
                    name="company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={
                      lang === 'pt'
                        ? 'Chalés da Serra / airbnb.com/h/...'
                        : lang === 'es'
                        ? 'Cabañas del Lago / airbnb.com/h/...'
                        : 'Mountain Cabin Co. / airbnb.com/h/...'
                    }
                    className="w-full bg-[#0b0920] border-2 border-[#3a3480] focus:border-[#35e6d8] rounded-lg p-3 text-white text-sm outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#b9b3e0] mb-1.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#35e6d8]" />
                    <span>
                      {lang === 'pt'
                        ? 'E-mail para contato *'
                        : lang === 'es'
                        ? 'Correo electrónico *'
                        : 'Email Address *'}
                    </span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      lang === 'pt'
                        ? 'joao.sousa@example.com'
                        : lang === 'es'
                        ? 'pedro.perez@example.com'
                        : 'john.doe@example.com'
                    }
                    className="w-full bg-[#0b0920] border-2 border-[#3a3480] focus:border-[#35e6d8] rounded-lg p-3 text-white text-sm outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#b9b3e0] mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#35e6d8]" />
                    <span>
                      {lang === 'pt'
                        ? 'Telefone / WhatsApp (opcional)'
                        : lang === 'es'
                        ? 'Teléfono (opcional)'
                        : 'Phone Number (optional)'}
                    </span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={lang === 'pt' ? '+55 (11) 99999-9999' : '+1 (555) 234-5678'}
                    className="w-full bg-[#0b0920] border-2 border-[#3a3480] focus:border-[#35e6d8] rounded-lg p-3 text-white text-sm outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#b9b3e0] mb-1.5 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#35e6d8]" />
                  <span>
                    {lang === 'pt'
                      ? 'Mensagem ou observações de envio (opcional)'
                      : lang === 'es'
                      ? 'Mensaje o preguntas adicionales (opcional)'
                      : 'Message or layout requests (optional)'}
                  </span>
                </label>
                <textarea
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    lang === 'pt'
                      ? 'Informe se precisa de envio para o Brasil, nota fiscal ou adaptações especiais de voltagem/TV...'
                      : lang === 'es'
                      ? 'Especifica si necesitas factura para empresa, tiempos de envío o consultas sobre televisores...'
                      : 'Let us know if you need international shipping, commercial tax invoices, or custom setups...'
                  }
                  className="w-full bg-[#0b0920] border-2 border-[#3a3480] focus:border-[#35e6d8] rounded-lg p-3 text-white text-sm outline-none transition-colors"
                />
              </div>

              {/* Live Order Estimate Strip */}
              <div className="p-4 rounded-xl bg-[#0b0920] border border-[#3a3480] flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
                <div>
                  <span className="text-[#b9b3e0]">
                    {lang === 'pt'
                      ? 'Total estimado:'
                      : lang === 'es'
                      ? 'Total estimado:'
                      : 'Estimated Total:'}{' '}
                  </span>
                  {!isCustomKit && (
                    <span className="font-display text-xl text-[#ffc93c] tabular-nums">
                      ${total.toFixed(0)}{' '}
                      <span className="font-mono text-xs text-[#e2ddff] font-normal">
                        {getTaxAndShippingSuffix()}
                      </span>
                    </span>
                  )}
                  {!isCustomKit && discountAmount > 0 && (
                    <span className="text-[#10b981] ml-2">
                      (-${discountAmount.toFixed(0)}{' '}
                      {lang === 'pt'
                        ? 'desconto por volume'
                        : lang === 'es'
                        ? 'ahorro volumen'
                        : 'volume discount'}
                      )
                    </span>
                  )}
                </div>
                <div className="text-[#7d77b0]">
                  {lang === 'pt'
                    ? 'Faturamento e pagamento seguro após verificação de estoque'
                    : lang === 'es'
                    ? 'Facturación y pago seguro tras confirmación'
                    : 'Invoice & payment sent upon inventory verification'}
                </div>
              </div>

              {/* Submit CTA */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={isSending}
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#FF7A00] to-[#ff4d94] hover:from-[#ff8c1a] hover:to-[#ff6aa7] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-base rounded-lg shadow-[0_0_25px_rgba(255,122,0,0.5)] transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>
                    {lang === 'pt'
                      ? 'Enviar pedido de reserva'
                      : lang === 'es'
                      ? 'Enviar solicitud de reserva'
                      : 'Send reservation request'}
                  </span>
                </button>

                <p className="text-xs text-[#b9b3e0] text-center sm:text-right">
                  {lang === 'pt'
                    ? 'Destino de atendimento:'
                    : lang === 'es'
                    ? 'Atención directa:'
                    : 'Direct support inbox:'}{' '}
                  <span className="text-[#35e6d8] font-mono font-semibold">
                    info@retrostay.net
                  </span>
                </p>
              </div>

              {submitSuccess && !errorMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-4 rounded-xl bg-[#0d2e26] border border-[#10b981] text-sm text-[#d1fae5] flex items-start gap-3 animate-in fade-in"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#10b981] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white">
                      {lang === 'pt'
                        ? 'E-mail enviado com sucesso!'
                        : lang === 'es'
                        ? '¡Correo enviado correctamente!'
                        : 'Email sent successfully!'}
                    </div>
                    <p className="text-xs mt-1 text-[#a7f3d0]">
                      {lang === 'pt'
                        ? 'Sua solicitação de reserva foi enviada para info@retrostay.net. Responderemos em breve.'
                        : lang === 'es'
                        ? 'Tu solicitud de reserva fue enviada a info@retrostay.net. Te responderemos pronto.'
                        : 'Your reservation request was sent to info@retrostay.net. We will reply shortly.'}
                    </p>
                  </div>
                </div>
              )}
            </form>
          </div>
      </div>
    </section>
  );
};
