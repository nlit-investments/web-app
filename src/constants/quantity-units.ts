import type { Locale } from '@/i18n';

export const QUANTITY_UNITS = [
  'g', 'kg', 'oz', 'toz', 'share', 'BTC', 'ETH', 'SOL', 'm2', 'ha', 'unit', 'piece',
  'USD', 'EUR', 'VND', 'GBP', 'JPY', 'CNY', 'CHF', 'AUD', 'CAD',
] as const;

type QuantityUnit = (typeof QUANTITY_UNITS)[number];

const QUANTITY_UNIT_LABELS: Record<Locale, Record<QuantityUnit, string>> = {
  en: {
    g: 'Gram (g)', kg: 'Kilogram (kg)', oz: 'Ounce (oz)', toz: 'Troy ounce (toz)',
    share: 'Share', BTC: 'Bitcoin (BTC)', ETH: 'Ethereum (ETH)', SOL: 'Solana (SOL)',
    m2: 'Square meter (m²)', ha: 'Hectare (ha)', unit: 'Unit', piece: 'Piece',
    USD: 'US Dollar ($)', EUR: 'Euro (€)', VND: 'Vietnamese Dong (₫)', GBP: 'British Pound (£)',
    JPY: 'Japanese Yen (¥)', CNY: 'Chinese Yuan (¥)', CHF: 'Swiss Franc', AUD: 'Australian Dollar ($)',
    CAD: 'Canadian Dollar ($)',
  },
  es: {
    g: 'Gramo (g)', kg: 'Kilogramo (kg)', oz: 'Onza (oz)', toz: 'Onza troy (toz)',
    share: 'Acción', BTC: 'Bitcoin (BTC)', ETH: 'Ethereum (ETH)', SOL: 'Solana (SOL)',
    m2: 'Metro cuadrado (m²)', ha: 'Hectárea (ha)', unit: 'Unidad', piece: 'Pieza',
    USD: 'Dólar estadounidense ($)', EUR: 'Euro (€)', VND: 'Dong vietnamita (₫)', GBP: 'Libra esterlina (£)',
    JPY: 'Yen japonés (¥)', CNY: 'Yuan chino (¥)', CHF: 'Franco suizo', AUD: 'Dólar australiano ($)',
    CAD: 'Dólar canadiense ($)',
  },
  fr: {
    g: 'Gramme (g)', kg: 'Kilogramme (kg)', oz: 'Once (oz)', toz: 'Once troy (toz)',
    share: 'Action', BTC: 'Bitcoin (BTC)', ETH: 'Ethereum (ETH)', SOL: 'Solana (SOL)',
    m2: 'Mètre carré (m²)', ha: 'Hectare (ha)', unit: 'Unité', piece: 'Pièce',
    USD: 'Dollar américain ($)', EUR: 'Euro (€)', VND: 'Dong vietnamien (₫)', GBP: 'Livre sterling (£)',
    JPY: 'Yen japonais (¥)', CNY: 'Yuan chinois (¥)', CHF: 'Franc suisse', AUD: 'Dollar australien ($)',
    CAD: 'Dollar canadien ($)',
  },
  de: {
    g: 'Gramm (g)', kg: 'Kilogramm (kg)', oz: 'Unze (oz)', toz: 'Feinunze (toz)',
    share: 'Aktie', BTC: 'Bitcoin (BTC)', ETH: 'Ethereum (ETH)', SOL: 'Solana (SOL)',
    m2: 'Quadratmeter (m²)', ha: 'Hektar (ha)', unit: 'Einheit', piece: 'Stück',
    USD: 'US-Dollar ($)', EUR: 'Euro (€)', VND: 'Vietnamesischer Dong (₫)', GBP: 'Britisches Pfund (£)',
    JPY: 'Japanischer Yen (¥)', CNY: 'Chinesischer Yuan (¥)', CHF: 'Schweizer Franken', AUD: 'Australischer Dollar ($)',
    CAD: 'Kanadischer Dollar ($)',
  },
  ko: {
    g: '그램 (g)', kg: '킬로그램 (kg)', oz: '온스 (oz)', toz: '트로이 온스 (toz)',
    share: '주', BTC: '비트코인 (BTC)', ETH: '이더리움 (ETH)', SOL: '솔라나 (SOL)',
    m2: '제곱미터 (m²)', ha: '헥타르 (ha)', unit: '단위', piece: '개',
    USD: '미국 달러 ($)', EUR: '유로 (€)', VND: '베트남 동 (₫)', GBP: '영국 파운드 (£)',
    JPY: '일본 엔 (¥)', CNY: '중국 위안 (¥)', CHF: '스위스 프랑', AUD: '호주 달러 ($)',
    CAD: '캐나다 달러 ($)',
  },
  ja: {
    g: 'グラム (g)', kg: 'キログラム (kg)', oz: 'オンス (oz)', toz: 'トロイオンス (toz)',
    share: '株', BTC: 'ビットコイン (BTC)', ETH: 'イーサリアム (ETH)', SOL: 'ソラナ (SOL)',
    m2: '平方メートル (m²)', ha: 'ヘクタール (ha)', unit: 'ユニット', piece: '個',
    USD: '米ドル ($)', EUR: 'ユーロ (€)', VND: 'ベトナムドン (₫)', GBP: '英ポンド (£)',
    JPY: '日本円 (¥)', CNY: '中国人民元 (¥)', CHF: 'スイスフラン', AUD: '豪ドル ($)',
    CAD: 'カナダドル ($)',
  },
  zh: {
    g: '克 (g)', kg: '千克 (kg)', oz: '盎司 (oz)', toz: '金衡盎司 (toz)',
    share: '股', BTC: '比特币 (BTC)', ETH: '以太坊 (ETH)', SOL: '索拉纳 (SOL)',
    m2: '平方米 (m²)', ha: '公顷 (ha)', unit: '单位', piece: '件',
    USD: '美元 ($)', EUR: '欧元 (€)', VND: '越南盾 (₫)', GBP: '英镑 (£)',
    JPY: '日元 (¥)', CNY: '人民币 (¥)', CHF: '瑞士法郎', AUD: '澳大利亚元 ($)',
    CAD: '加拿大元 ($)',
  },
  vi: {
    g: 'Gam (g)', kg: 'Kilôgam (kg)', oz: 'Aoxơ (oz)', toz: 'Aoxơ troy (toz)',
    share: 'Cổ phiếu', BTC: 'Bitcoin (BTC)', ETH: 'Ethereum (ETH)', SOL: 'Solana (SOL)',
    m2: 'Mét vuông (m²)', ha: 'Hécta (ha)', unit: 'Đơn vị', piece: 'Cái',
    USD: 'Đô la Mỹ ($)', EUR: 'Euro (€)', VND: 'Đồng Việt Nam (₫)', GBP: 'Bảng Anh (£)',
    JPY: 'Yên Nhật (¥)', CNY: 'Nhân dân tệ (¥)', CHF: 'Franc Thụy Sĩ', AUD: 'Đô la Úc ($)',
    CAD: 'Đô la Canada ($)',
  },
  hi: {
    g: 'ग्राम (g)', kg: 'किलोग्राम (kg)', oz: 'औंस (oz)', toz: 'ट्रॉय औंस (toz)',
    share: 'शेयर', BTC: 'बिटकॉइन (BTC)', ETH: 'एथेरियम (ETH)', SOL: 'सोलाना (SOL)',
    m2: 'वर्ग मीटर (m²)', ha: 'हेक्टेयर (ha)', unit: 'इकाई', piece: 'टुकड़ा',
    USD: 'अमेरिकी डॉलर ($)', EUR: 'यूरो (€)', VND: 'वियतनामी डोंग (₫)', GBP: 'ब्रिटिश पाउंड (£)',
    JPY: 'जापानी येन (¥)', CNY: 'चीनी युआन (¥)', CHF: 'स्विस फ़्रैंक', AUD: 'ऑस्ट्रेलियाई डॉलर ($)',
    CAD: 'कनाडाई डॉलर ($)',
  },
  pt: {
    g: 'Grama (g)', kg: 'Quilograma (kg)', oz: 'Onça (oz)', toz: 'Onça troy (toz)',
    share: 'Ação', BTC: 'Bitcoin (BTC)', ETH: 'Ethereum (ETH)', SOL: 'Solana (SOL)',
    m2: 'Metro quadrado (m²)', ha: 'Hectare (ha)', unit: 'Unidade', piece: 'Peça',
    USD: 'Dólar americano ($)', EUR: 'Euro (€)', VND: 'Dong vietnamita (₫)', GBP: 'Libra esterlina (£)',
    JPY: 'Iene japonês (¥)', CNY: 'Yuan chinês (¥)', CHF: 'Franco suíço', AUD: 'Dólar australiano ($)',
    CAD: 'Dólar canadense ($)',
  },
  it: {
    g: 'Grammo (g)', kg: 'Chilogrammo (kg)', oz: 'Oncia (oz)', toz: 'Oncia troy (toz)',
    share: 'Azione', BTC: 'Bitcoin (BTC)', ETH: 'Ethereum (ETH)', SOL: 'Solana (SOL)',
    m2: 'Metro quadrato (m²)', ha: 'Ettaro (ha)', unit: 'Unità', piece: 'Pezzo',
    USD: 'Dollaro statunitense ($)', EUR: 'Euro (€)', VND: 'Dong vietnamita (₫)', GBP: 'Sterlina britannica (£)',
    JPY: 'Yen giapponese (¥)', CNY: 'Yuan cinese (¥)', CHF: 'Franco svizzero', AUD: 'Dollaro australiano ($)',
    CAD: 'Dollaro canadese ($)',
  },
  ru: {
    g: 'Грамм (г)', kg: 'Килограмм (кг)', oz: 'Унция (oz)', toz: 'Тройская унция (toz)',
    share: 'Акция', BTC: 'Биткоин (BTC)', ETH: 'Эфириум (ETH)', SOL: 'Солана (SOL)',
    m2: 'Квадратный метр (м²)', ha: 'Гектар (га)', unit: 'Единица', piece: 'Штука',
    USD: 'Доллар США ($)', EUR: 'Евро (€)', VND: 'Вьетнамский донг (₫)', GBP: 'Британский фунт (£)',
    JPY: 'Японская иена (¥)', CNY: 'Китайский юань (¥)', CHF: 'Швейцарский франк', AUD: 'Австралийский доллар ($)',
    CAD: 'Канадский доллар ($)',
  },
};

export function getQuantityUnitLabel(value: string, locale: Locale): string {
  return QUANTITY_UNIT_LABELS[locale][value as QuantityUnit] ?? value;
}
