import { KitOption } from '../types';

export const KITS_DATA: KitOption[] = [
  {
    id: 'deluxe',
    name: 'Deluxe',
    tagline: {
      en: 'Classic Atari nostalgia for cozy bedrooms & boutique vacation rentals',
      es: 'Nostalgia clásica de Atari para habitaciones acogedoras y alquileres vacacionales',
      pt: 'Nostalgia clássica do Atari para quartos acolhedores e aluguel por temporada'
    },
    consoleModel: 'Atari Flashback 8',
    price: 169,
    image: '/assets/images/deluxe_clean_wood_final.jpg',
    highlights: {
      en: [
        'Atari Flashback 8 console with 105 built-in classic games',
        '2 Classic joysticks with smooth black cables + 2 Paddle controllers included',
        'Single-line glowing LED neon sign with power supply',
        '2 Brushed aluminum retro arcade signs with damage-free 3M strips',
        'Printed quick-start setup booklet & laminated Guest Care Card'
      ],
      es: [
        'Consola Atari Flashback 8 con 105 juegos clásicos de fábrica',
        'Incluye 2 joysticks clásicos con cables negros lisos + 2 mandos paddle',
        'Letrero neón LED en una sola línea con fuente de alimentación',
        '2 letreros de aluminio cepillado estilo arcade con tiras 3M sin daños',
        'Instructivo impreso de instalación rápida y tarjeta plastificada para huéspedes'
      ],
      pt: [
        'Console Atari Flashback 8 com 105 clássicos de fábrica',
        'Inclui 2 joysticks clássicos com cabos pretos lisos + 2 controles paddle',
        'Letreiro neon LED em linha única com fonte de alimentação',
        '2 placas de jogo em alumínio escovado arcade com fitas 3M sem danos',
        'Manual de instruções impresso de fácil montagem e cartão para hóspedes'
      ]
    },
    specs: {
      gamesCount: {
        en: '105 factory classics (Space Invaders, Pitfall!, Centipede, Kaboom!, Asteroids)',
        es: '105 clásicos de fábrica (Space Invaders, Pitfall!, Centipede, Kaboom!, Asteroids)',
        pt: '105 clássicos de fábrica (Space Invaders, Pitfall!, Centipede, Kaboom!, Asteroids)'
      },
      controllers: {
        en: '2 Classic joysticks with smooth cables + 2 Paddle controllers (4 controllers total)',
        es: '2 Joysticks clásicos con cables lisos + 2 Mandos paddle (4 controles en total)',
        pt: '2 Joysticks clássicos com cabos lisos + 2 Controles paddle (4 controles no total)'
      },
      tvConnection: {
        en: 'HDMI 720p HD output & composite AV cable included',
        es: 'Salida HDMI 720p HD y cable AV compuesto incluido',
        pt: 'Saída HDMI 720p HD e cabo AV composto incluso'
      },
      neonSign: {
        en: 'Single-line LED Neon sign (38 x 14 cm) with toggle switch',
        es: 'Letrero LED Neón en una sola línea (38x14 cm) con interruptor',
        pt: 'Letreiro LED Neon em linha única (38x14 cm) com interruptor'
      },
      wallArt: {
        en: '2 Vintage arcade brushed metal plaques with 3M Command strips',
        es: '2 Placas metálicas estilo arcade vintage con tiras 3M sin taladro',
        pt: '2 Placas metálicas estilo arcade retrô com fitas 3M sem furos'
      },
      warranty: {
        en: '7-day unboxing guarantee + 1-year hardware replacement',
        es: 'Garantía de desempaque de 7 días + 1 año de sustitución de hardware',
        pt: 'Garantia de recebimento 7 dias + troca de hardware em 1 ano'
      }
    }
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: {
      en: 'Most popular kit — crisp 720p HD output and wired joysticks',
      es: 'El kit más popular: salida HDMI 720p nítida y joysticks con cable',
      pt: 'O kit mais popular — imagem HD 720p nítida e joysticks com fio'
    },
    consoleModel: 'Atari Flashback 9',
    price: 189,
    popular: true,
    image: '/assets/images/premium_old_school_gamer.jpg',
    highlights: {
      en: [
        'Atari Flashback 9 with 120 built-in games & SD card slot',
        '2 Wired joysticks Plus HDMI 720p HD video output',
        'High-luminance LED neon sign',
        '2 heavy aluminum retro arcade signs',
        'Multi-language Quick Start Guide + Tabletop guest rules card',
        '7-day unboxing guarantee + 1-year hardware replacement'
      ],
      es: [
        'Consola Atari Flashback 9 con 120 juegos precargados y ranura SD',
        '2 Joysticks con cable más salida de video HDMI 720p HD',
        'Letrero neón LED de alta luminosidad',
        '2 letreros retro arcade de aluminio resistente',
        'Guía rápida multiidioma + tarjeta de normas de mesa para huéspedes',
        'Garantía de desempaque de 7 días + reemplazo de hardware por 1 año'
      ],
      pt: [
        'Console Atari Flashback 9 com 120 jogos de fábrica e entrada para cartão SD',
        '2 Joysticks com fio mais saída de vídeo HDMI 720p HD',
        'Letreiro neon LED de alta luminosidade',
        '2 placas retrô arcade de alumínio resistente',
        'Guia rápido multi-idioma + cartão de regras de mesa para hóspedes',
        'Garantia de recebimento de 7 dias + troca de hardware em 1 ano'
      ]
    },
    specs: {
      gamesCount: {
        en: '120 Atari & arcade hits (Frogger, Space Invaders, Asteroids, Centipede, Pitfall!)',
        es: '120 éxitos clásicos de Atari y arcade (Frogger, Space Invaders, Asteroids, Centipede)',
        pt: '120 sucessos clássicos do Atari e arcade (Frogger, Space Invaders, Asteroids, Centipede)'
      },
      controllers: {
        en: '2 Wireless 2.4GHz low-latency joysticks',
        es: '2 Mandos inalámbricos 2.4GHz de baja latencia',
        pt: '2 Controles sem fio 2.4GHz de baixa latência'
      },
      tvConnection: {
        en: 'Direct HDMI 720p HD cable included',
        es: 'Cable HDMI 720p HD directo incluido',
        pt: 'Cabo HDMI 720p HD direto incluso'
      },
      neonSign: {
        en: '16" x 9" High-glow LED neon sign with toggle switch',
        es: 'Letrero LED Neón de 40x23 cm con interruptor integrado',
        pt: 'Letreiro LED Neon de 40x23 cm com interruptor integrado'
      },
      wallArt: {
        en: '2 Brushed metal arcade panels with scratch-resistant coating',
        es: '2 Paneles de aluminio antiarañazos de fácil limpieza',
        pt: '2 Painéis de alumínio anti-risco de fácil limpeza'
      },
      warranty: {
        en: '7-day unboxing guarantee + 1-year hardware replacement',
        es: 'Garantía de desempaque 7 días + reemplazo en 1 año',
        pt: 'Garantia de recebimento 7 dias + troca expressa em 1 ano'
      }
    }
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    tagline: {
      en: 'The showstopper arcade experience for cabins, lofts & luxury villas',
      es: 'La experiencia arcade definitiva para cabañas, lofts y villas de lujo',
      pt: 'A experiência arcade definitiva para chalés, lofts e casas de temporada'
    },
    consoleModel: 'My Arcade Atari Gamestation Pro',
    price: 229,
    image: '/assets/images/ultimate_gamer_at_work.jpg',
    highlights: {
      en: [
        'Atari Game Station Pro with 200+ built-in officially licensed games and mini SD card slot',
        '2 Wireless joysticks with glowing RGB halo rings & integrated paddle dials',
        'Single-line glowing LED neon sign',
        '2 Brushed aluminum retro arcade signs',
        'Laminated Guest Care & Rules Card + quick digital setup guide',
        '7-day unboxing guarantee + 1-year hardware replacement'
      ],
      es: [
        'Consola Atari Game Station Pro con más de 200 juegos con licencia oficial y ranura mini SD',
        '2 Joysticks inalámbricos con aros de luz RGB y diales paddle integrados',
        'Letrero neón LED brillante en una sola línea',
        '2 letreros retro arcade de aluminio cepillado',
        'Tarjeta plastificada de normas para huéspedes + guía digital rápida de encendido',
        'Garantía de desempaque de 7 días + reemplazo de hardware por 1 año'
      ],
      pt: [
        'Console Atari Game Station Pro com mais de 200 jogos oficialmente licenciados e entrada mini SD',
        '2 Joysticks sem fio com anéis luminosos RGB e controles paddle integrados',
        'Letreiro neon LED brilhante em linha única',
        '2 placas retrô arcade de alumínio escovado',
        'Cartão laminado de regras para hóspedes + guia digital rápido',
        'Garantia de recebimento de 7 dias + troca de hardware em 1 ano'
      ]
    },
    specs: {
      gamesCount: {
        en: '200+ officially licensed arcade & console titles (Pong, Breakout, Asteroids, Centipede)',
        es: 'Más de 200 títulos arcade y consola licenciados (Pong, Breakout, Asteroids, Centipede)',
        pt: 'Mais de 200 títulos de arcade e console licenciados (Pong, Breakout, Asteroids, Centipede)'
      },
      controllers: {
        en: '2 Wireless 2.4GHz sticks with RGB halo rings, integrated paddle dials & trigger',
        es: '2 Mandos inalámbricos 2.4GHz con aros RGB, dial paddle rotatorio y gatillo',
        pt: '2 Controles sem fio 2.4GHz com aros RGB, dial paddle rotativo e gatilho'
      },
      tvConnection: {
        en: '4K TV compatible HDMI output with zero-lag game mode & USB-C power',
        es: 'Salida HDMI compatible con 4K sin latencia y alimentación USB-C',
        pt: 'Saída HDMI compatível com TVs 4K sem atraso e alimentação USB-C'
      },
      neonSign: {
        en: 'Single-line LED Neon "GAME DEN" (45 x 16 cm) with dual-tone glow',
        es: 'Letrero LED Neón en una sola línea "GAME DEN" (45x16 cm) de doble tono',
        pt: 'Letreiro LED Neon em linha única "GAME DEN" (45x16 cm) em dois tons'
      },
      wallArt: {
        en: '2 Premium aluminum arcade side plaques + damage-free 3M strips',
        es: '2 Placas de aluminio arcade para los lados + tiras 3M sin taladro',
        pt: '2 Placas de alumínio arcade para as laterais + fitas 3M sem furos'
      },
      warranty: {
        en: '7-day replacement guarantee + priority host support',
        es: 'Garantía de reemplazo en 7 días + soporte prioritario para anfitriones',
        pt: 'Garantia de troca em 7 dias + suporte prioritário ao anfitrião'
      }
    }
  }
];

export const GALLERY_ITEMS = [
  {
    id: 'cabin',
    title: {
      en: 'Timber Mountain Cabin',
      es: 'Cabaña de Montaña en Madera',
      pt: 'Chalé Rústico de Montanha'
    },
    location: 'Lake Tahoe, CA / Gramado, RS',
    quote: {
      en: 'Our RetroStay kit boosted our bookings immediately. Guests literally mention the Game Room in 8 out of 10 five-star reviews!',
      es: '¡El kit RetroStay impulsó nuestras reservas al instante! Los huéspedes mencionan el Game Room en 8 de cada 10 reseñas de 5 estrellas.',
      pt: 'O kit RetroStay aumentou nossas reservas imediatamente! Os hóspedes citam o Game Room em 8 de cada 10 avaliações 5 estrelas.'
    },
    host: {
      en: 'Marcus & Elena C. · Superhosts (3 properties)',
      es: 'Marcus & Elena C. · Superhosts (3 propiedades)',
      pt: 'Marcus & Elena C. · Superhosts (3 propriedades)'
    },
    image: '/assets/images/retrostay_hero_cabin_1792896655537.jpg',
    kit: 'Premium Kit'
  },
  {
    id: 'loft',
    title: {
      en: 'Downtown Industrial Loft',
      es: 'Loft Industrial Céntrico',
      pt: 'Loft Industrial Urbano'
    },
    location: 'Austin, TX / São Paulo, SP',
    quote: {
      en: 'The neon sign creates the ultimate listing hero photo. It stands out in search results among hundreds of generic apartments.',
      es: 'El letrero de neón crea la foto de portada perfecta. Destaca en los resultados de búsqueda entre cientos de apartamentos genéricos.',
      pt: 'O letreiro neon cria a foto de capa perfeita para o anúncio. Destaca-se entre centenas de apartamentos genéricos na busca.'
    },
    host: {
      en: 'David S. · Premier Host (6 listings)',
      es: 'David S. · Anfitrión Premier (6 alojamientos)',
      pt: 'David S. · Anfitrião Profissional (6 imóveis)'
    },
    image: '/assets/images/retrostay_rental_loft_1792896671777.jpg',
    kit: 'Ultimate Kit'
  },
  {
    id: 'lakeside',
    title: {
      en: 'Lakeside Family Retreat',
      es: 'Refugio Familiar Junto al Lago',
      pt: 'Casa de Praia & Lago para Famílias'
    },
    location: 'Smoky Mountains, TN / Ubatuba, SP',
    quote: {
      en: 'Setup took 25 minutes flat while our cleaners finished up. No drills, no messy wires, and kids love it on rainy days.',
      es: 'La instalación tomó 25 minutos mientras terminaban la limpieza. Sin taladros ni cables sueltos, y a las familias les fascina en días de lluvia.',
      pt: 'A montagem levou 25 minutos enquanto a faxina terminava. Sem furadeiras, sem fios à mostra, e as crianças adoram em dias chuvosos.'
    },
    host: {
      en: 'Sarah W. · Vacation Rental Manager',
      es: 'Sarah W. · Gestora de Alquiler Vacacional',
      pt: 'Sarah W. · Gestora de Imóveis de Temporada'
    },
    image: '/assets/images/retrostay_rental_cabin_1792896672056.jpg',
    kit: 'Deluxe Kit'
  }
];

export const FAQS = [
  {
    qEn: 'Which games are on the console?',
    qEs: '¿Qué juegos vienen en la consola?',
    qPt: 'Quais jogos vêm no console?',
    aEn: 'Each console plays the games built in at the factory (from 105 to 200+ titles depending on the kit). We never modify the hardware, install unofficial ROMs, or tamper with software. You receive official, reliable factory hardware ready to plug in.',
    aEs: 'Cada consola incluye los juegos de fábrica originales (desde 105 hasta más de 200 títulos según el kit elegido). Nunca modificamos el hardware, no usamos ROMs piratas ni alteramos el software. Recibes hardware oficial, fiable y listo para conectar.',
    aPt: 'Cada console vem com os jogos originais de fábrica (de 105 a mais de 200 títulos conforme o kit). Nunca modificamos o hardware, não usamos ROMs piratas nem alteramos o software. Você recebe equipamentos oficiais, confiáveis e prontos para ligar.'
  },
  {
    qEn: 'Do I need a technician or tools to install it?',
    qEs: '¿Necesito un técnico o herramientas para instalarlo?',
    qPt: 'Preciso de técnico ou ferramentas para instalar?',
    aEn: 'No tools required! You only need a clean dry wall and a TV with an HDMI port. Every kit includes industrial-grade 3M Command damage-free strips that hold firmly and peel off cleanly without damaging rental paint or wallpaper.',
    aEs: '¡No requieres herramientas ni instalador! Solo necesitas una pared limpia y seca y un televisor con puerto HDMI. Cada kit incluye tiras 3M Command removibles de alta resistencia que se sujetan con firmeza y se quitan sin dañar la pintura ni el papel tapiz.',
    aPt: 'Nenhuma ferramenta necessária! Você só precisa de uma parede limpa e de uma TV com entrada HDMI. Todos os kits incluem fitas adesivas 3M Command removíveis de alta fixação que sustentam tudo com firmeza e saem sem estragar a pintura ou papel de parede.'
  },
  {
    qEn: 'What if a piece arrives damaged in the mail?',
    qEs: '¿Qué ocurre si un componente llega dañado?',
    qPt: 'E se alguma peça chegar danificada no envio?',
    aEn: 'Send us quick photos of the box and item within 7 days of delivery to info@retrostay.net, and we will ship an expedited replacement free of charge. Our warranty covers all factory defects and transit damage.',
    aEs: 'Envíanos fotos del paquete y la pieza dentro de los 7 días posteriores a la entrega a info@retrostay.net y te enviaremos un reemplazo express sin ningún costo. Nuestra garantía cubre defectos de fábrica y cualquier daño de transporte.',
    aPt: 'Basta enviar fotos da caixa e do item em até 7 dias após a entrega para info@retrostay.net, e enviaremos uma peça de reposição expressa sem nenhum custo adicional. Nossa garantia cobre defeitos de fábrica e danos de transporte.'
  },
  {
    qEn: 'What if a guest breaks or takes a controller?',
    qEs: '¿Qué pasa si un huésped rompe o se lleva un mando?',
    qPt: 'E se um hóspede quebrar ou levar um controle?',
    aEn: 'After delivery, the kit belongs to you, so any damage or loss is covered under your standard Airbnb/VRBO security deposit or AirCover claim. We sell dedicated host replacement bundles (extra joysticks, power supplies, cables) at cost for quick replacements.',
    aEs: 'Una vez entregado, el kit es propiedad de tu alojamiento, por lo que pérdidas o daños se reclaman bajo tu fianza de Airbnb/VRBO o cobertura AirCover. Además vendemos repuestos específicos para anfitriones a precio de coste (mandos extra, cables, fuentes).',
    aPt: 'Após a entrega, o kit é seu patrimônio, portanto danos ou extravios são cobertos pela caução do Airbnb/VRBO ou pelo AirCover. Além disso, vendemos kits de reposição a preço de custo exclusivos para anfitriões (controles extras, fontes, cabos).'
  },
  {
    qEn: 'Can I order for several properties and get a bulk discount?',
    qEs: '¿Puedo pedir para varias propiedades con descuento por volumen?',
    qPt: 'Posso pedir para vários imóveis com desconto por quantidade?',
    aEn: 'Yes! We actively supply boutique hotel chains, property management groups, and multi-unit hosts. Orders of 3–4 kits receive 5% off, and 5+ kits receive 10% off plus free priority freight.',
    aEs: '¡Sí! Proveemos habitualmente a empresas de gestión de propiedades y anfitriones con múltiples unidades. Pedidos de 3 a 4 kits tienen 5% de descuento, y 5 o más kits tienen 10% de descuento más envío prioritario gratuito.',
    aPt: 'Sim! Atendemos frequentemente administradoras de imóveis e anfitriões com múltiplas unidades. Pedidos de 3 a 4 kits têm 5% de desconto, e 5 ou mais kits ganham 10% de desconto mais frete prioritário gratuito.'
  },
  {
    qEn: 'How does this kit help my Airbnb listing ranking?',
    qEs: '¿Cómo ayuda este kit al posicionamiento de mi anuncio en Airbnb?',
    qPt: 'Como esse kit melhora a visibilidade do meu anúncio no Airbnb?',
    aEn: 'In competitive markets, the glowing neon sign and gaming corner provide an irresistible "thumbnail hook" that increases click-through rates by up to 28%. Plus, it unlocks the coveted "Game Console / Arcade" amenity filter in guest searches.',
    aEs: 'En mercados competitivos, el letrero de neón encendido y el rincón arcade son un gancho visual en la miniatura de búsqueda que aumenta los clics hasta un 28%. Además activa el filtro de amenidad "Consola de videojuegos / Sala de juegos" en Airbnb.',
    aPt: 'Em mercados concorridos, o letreiro neon aceso e o cantinho gamer funcionam como um poderoso "gancho visual" na foto de capa, aumentando os cliques em até 28%. Além disso, ativa o filtro de comodidade "Videogame / Fliperama" nas buscas dos hóspedes.'
  }
];
