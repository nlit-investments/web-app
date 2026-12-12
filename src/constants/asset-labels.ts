import { ASSET_OPTIONS, getAssetNames } from '@/constants/asset-options';

import type { Locale } from '@/i18n';

const translations: Partial<Record<Locale, Record<string, string>>> = {
  es: {
    METAL: 'Metal', 'PRECIOUS METAL': 'Metal precioso', ENERGY: 'Energía',
    'AGRICULTURAL COMMODITY': 'Producto agrícola', 'COMMON STOCK': 'Acciones ordinarias',
    'PREFERRED STOCK': 'Acciones preferentes', ETF: 'ETF',
    FUND: 'Fondo', BOND: 'Bono', 'BANK DEPOSIT': 'Depósito bancario', CASH: 'Efectivo',
    CURRENCY: 'Moneda', CRYPTOCURRENCY: 'Criptomoneda', 'REAL ESTATE': 'Bienes raíces',
    LAND: 'Terreno', VEHICLE: 'Vehículo', COLLECTIBLE: 'Coleccionable',
    'PRIVATE INVESTMENT': 'Inversión privada', DERIVATIVE: 'Derivado', INSURANCE: 'Seguro',
    OTHER: 'Otro', Other: 'Otro', Gold: 'Oro', Silver: 'Plata', Platinum: 'Platino', Palladium: 'Paladio',
    Rhodium: 'Rodio', 'Crude Oil': 'Petróleo crudo', 'Natural Gas': 'Gas natural',
    Coal: 'Carbón', Uranium: 'Uranio', Gasoline: 'Gasolina', Diesel: 'Diésel',
    Cash: 'Efectivo', 'Other Crypto': 'Otra criptomoneda',
  },
  fr: {
    METAL: 'Métal', 'PRECIOUS METAL': 'Métal précieux', ENERGY: 'Énergie',
    'AGRICULTURAL COMMODITY': 'Produit agricole', 'COMMON STOCK': 'Actions ordinaires',
    'PREFERRED STOCK': 'Actions privilégiées', ETF: 'ETF',
    FUND: 'Fonds', BOND: 'Obligation', 'BANK DEPOSIT': 'Dépôt bancaire', CASH: 'Espèces',
    CURRENCY: 'Devise', CRYPTOCURRENCY: 'Cryptomonnaie', 'REAL ESTATE': 'Immobilier',
    LAND: 'Terrain', VEHICLE: 'Véhicule', COLLECTIBLE: 'Objet de collection',
    'PRIVATE INVESTMENT': 'Investissement privé', DERIVATIVE: 'Produit dérivé',
    INSURANCE: 'Assurance', OTHER: 'Autre', Other: 'Autre', Gold: 'Or', Silver: 'Argent',
    Platinum: 'Platine', Palladium: 'Palladium', Rhodium: 'Rhodium',
    'Crude Oil': 'Pétrole brut', 'Natural Gas': 'Gaz naturel', Coal: 'Charbon',
    Uranium: 'Uranium', Gasoline: 'Essence', Diesel: 'Diesel', Cash: 'Espèces',
    'Other Crypto': 'Autre cryptomonnaie',
  },
  de: {
    METAL: 'Metall', 'PRECIOUS METAL': 'Edelmetall', ENERGY: 'Energie',
    'AGRICULTURAL COMMODITY': 'Agrarrohstoff', 'COMMON STOCK': 'Stammaktien',
    'PREFERRED STOCK': 'Vorzugsaktien', ETF: 'ETF',
    FUND: 'Fonds', BOND: 'Anleihe', 'BANK DEPOSIT': 'Bankeinlage', CASH: 'Bargeld',
    CURRENCY: 'Währung', CRYPTOCURRENCY: 'Kryptowährung', 'REAL ESTATE': 'Immobilie',
    LAND: 'Grundstück', VEHICLE: 'Fahrzeug', COLLECTIBLE: 'Sammlerstück',
    'PRIVATE INVESTMENT': 'Privatinvestition', DERIVATIVE: 'Derivat',
    INSURANCE: 'Versicherung', OTHER: 'Sonstiges', Other: 'Sonstiges', Gold: 'Gold', Silver: 'Silber',
    Platinum: 'Platin', Palladium: 'Palladium', Rhodium: 'Rhodium',
    'Crude Oil': 'Rohöl', 'Natural Gas': 'Erdgas', Coal: 'Kohle', Uranium: 'Uran',
    Gasoline: 'Benzin', Diesel: 'Diesel', Cash: 'Bargeld', 'Other Crypto': 'Andere Kryptowährung',
  },
  ko: {
    METAL: '금속', 'PRECIOUS METAL': '귀금속', ENERGY: '에너지', 'AGRICULTURAL COMMODITY': '농산물',
    'COMMON STOCK': '보통주', 'PREFERRED STOCK': '우선주', ETF: 'ETF', FUND: '펀드',
    BOND: '채권', 'BANK DEPOSIT': '은행 예금',
    CASH: '현금', CURRENCY: '통화', CRYPTOCURRENCY: '암호화폐', 'REAL ESTATE': '부동산',
    LAND: '토지', VEHICLE: '차량', COLLECTIBLE: '수집품', 'PRIVATE INVESTMENT': '사모 투자',
    DERIVATIVE: '파생상품', INSURANCE: '보험', OTHER: '기타', Other: '기타', Gold: '금', Silver: '은',
    Platinum: '백금', Palladium: '팔라듐', Rhodium: '로듐', 'Crude Oil': '원유',
    'Natural Gas': '천연가스', Coal: '석탄', Uranium: '우라늄', Gasoline: '휘발유',
    Diesel: '디젤', Cash: '현금', 'Other Crypto': '기타 암호화폐',
  },
  ja: {
    METAL: '金属', 'PRECIOUS METAL': '貴金属', ENERGY: 'エネルギー', 'AGRICULTURAL COMMODITY': '農産物',
    'COMMON STOCK': '普通株', 'PREFERRED STOCK': '優先株', ETF: 'ETF', FUND: 'ファンド',
    BOND: '債券', 'BANK DEPOSIT': '銀行預金',
    CASH: '現金', CURRENCY: '通貨', CRYPTOCURRENCY: '暗号資産', 'REAL ESTATE': '不動産',
    LAND: '土地', VEHICLE: '車両', COLLECTIBLE: '収集品', 'PRIVATE INVESTMENT': 'プライベート投資',
    DERIVATIVE: 'デリバティブ', INSURANCE: '保険', OTHER: 'その他', Other: 'その他', Gold: '金', Silver: '銀',
    Platinum: 'プラチナ', Palladium: 'パラジウム', Rhodium: 'ロジウム', 'Crude Oil': '原油',
    'Natural Gas': '天然ガス', Coal: '石炭', Uranium: 'ウラン', Gasoline: 'ガソリン',
    Diesel: 'ディーゼル', Cash: '現金', 'Other Crypto': 'その他の暗号資産',
  },
  zh: {
    METAL: '金属', 'PRECIOUS METAL': '贵金属', ENERGY: '能源', 'AGRICULTURAL COMMODITY': '农产品',
    'COMMON STOCK': '普通股', 'PREFERRED STOCK': '优先股', ETF: '交易型开放式指数基金',
    FUND: '基金', BOND: '债券', 'BANK DEPOSIT': '银行存款',
    CASH: '现金', CURRENCY: '货币', CRYPTOCURRENCY: '加密货币', 'REAL ESTATE': '房地产',
    LAND: '土地', VEHICLE: '车辆', COLLECTIBLE: '收藏品', 'PRIVATE INVESTMENT': '私人投资',
    DERIVATIVE: '衍生品', INSURANCE: '保险', OTHER: '其他', Other: '其他', Gold: '黄金', Silver: '白银',
    Platinum: '铂金', Palladium: '钯', Rhodium: '铑', 'Crude Oil': '原油',
    'Natural Gas': '天然气', Coal: '煤炭', Uranium: '铀', Gasoline: '汽油',
    Diesel: '柴油', Cash: '现金', 'Other Crypto': '其他加密货币',
  },
  vi: {
    METAL: 'Kim loại', 'PRECIOUS METAL': 'Kim loại quý', ENERGY: 'Năng lượng',
    'AGRICULTURAL COMMODITY': 'Hàng hóa nông sản', 'COMMON STOCK': 'Cổ phiếu phổ thông',
    'PREFERRED STOCK': 'Cổ phiếu ưu đãi', ETF: 'Quỹ ETF',
    FUND: 'Quỹ', BOND: 'Trái phiếu', 'BANK DEPOSIT': 'Tiền gửi ngân hàng', CASH: 'Tiền mặt',
    CURRENCY: 'Tiền tệ', CRYPTOCURRENCY: 'Tiền mã hóa', 'REAL ESTATE': 'Bất động sản',
    LAND: 'Đất đai', VEHICLE: 'Phương tiện', COLLECTIBLE: 'Đồ sưu tầm',
    'PRIVATE INVESTMENT': 'Đầu tư tư nhân', DERIVATIVE: 'Phái sinh', INSURANCE: 'Bảo hiểm',
    OTHER: 'Khác', Other: 'Khác', Gold: 'Vàng', Silver: 'Bạc', Platinum: 'Bạch kim', Palladium: 'Palađi',
    Rhodium: 'Rôđi', 'Crude Oil': 'Dầu thô', 'Natural Gas': 'Khí tự nhiên', Coal: 'Than đá',
    Uranium: 'Urani', Gasoline: 'Xăng', Diesel: 'Dầu diesel', Cash: 'Tiền mặt',
    'Other Crypto': 'Tiền mã hóa khác',
  },
  pt: {
    METAL: 'Metal', 'PRECIOUS METAL': 'Metal precioso', ENERGY: 'Energia',
    'AGRICULTURAL COMMODITY': 'Produto agrícola', 'COMMON STOCK': 'Ações ordinárias',
    'PREFERRED STOCK': 'Ações preferenciais', ETF: 'ETF',
    FUND: 'Fundo', BOND: 'Título', 'BANK DEPOSIT': 'Depósito bancário', CASH: 'Dinheiro',
    CURRENCY: 'Moeda', CRYPTOCURRENCY: 'Criptomoeda', 'REAL ESTATE': 'Imóveis',
    LAND: 'Terreno', VEHICLE: 'Veículo', COLLECTIBLE: 'Item colecionável',
    'PRIVATE INVESTMENT': 'Investimento privado', DERIVATIVE: 'Derivativo',
    INSURANCE: 'Seguro', OTHER: 'Outro', Other: 'Outro', Gold: 'Ouro', Silver: 'Prata',
    Platinum: 'Platina', Palladium: 'Paládio', Rhodium: 'Ródio', 'Crude Oil': 'Petróleo bruto',
    'Natural Gas': 'Gás natural', Coal: 'Carvão', Uranium: 'Urânio', Gasoline: 'Gasolina',
    Diesel: 'Diesel', Cash: 'Dinheiro', 'Other Crypto': 'Outra criptomoeda',
  },
  it: {
    METAL: 'Metallo', 'PRECIOUS METAL': 'Metallo prezioso', ENERGY: 'Energia',
    'AGRICULTURAL COMMODITY': 'Prodotto agricolo', 'COMMON STOCK': 'Azioni ordinarie',
    'PREFERRED STOCK': 'Azioni privilegiate', ETF: 'ETF',
    FUND: 'Fondo', BOND: 'Obbligazione', 'BANK DEPOSIT': 'Deposito bancario', CASH: 'Contanti',
    CURRENCY: 'Valuta', CRYPTOCURRENCY: 'Criptovaluta', 'REAL ESTATE': 'Immobili',
    LAND: 'Terreno', VEHICLE: 'Veicolo', COLLECTIBLE: 'Oggetto da collezione',
    'PRIVATE INVESTMENT': 'Investimento privato', DERIVATIVE: 'Derivato',
    INSURANCE: 'Assicurazione', OTHER: 'Altro', Other: 'Altro', Gold: 'Oro', Silver: 'Argento',
    Platinum: 'Platino', Palladium: 'Palladio', Rhodium: 'Rodio', 'Crude Oil': 'Petrolio greggio',
    'Natural Gas': 'Gas naturale', Coal: 'Carbone', Uranium: 'Uranio', Gasoline: 'Benzina',
    Diesel: 'Diesel', Cash: 'Contanti', 'Other Crypto': 'Altra criptovaluta',
  },
  ru: {
    METAL: 'Металл', 'PRECIOUS METAL': 'Драгоценный металл', ENERGY: 'Энергетика',
    'AGRICULTURAL COMMODITY': 'Сельскохозяйственный товар',
    'COMMON STOCK': 'Обыкновенные акции', 'PREFERRED STOCK': 'Привилегированные акции',
    ETF: 'Биржевой фонд',
    FUND: 'Фонд', BOND: 'Облигация', 'BANK DEPOSIT': 'Банковский вклад', CASH: 'Наличные',
    CURRENCY: 'Валюта', CRYPTOCURRENCY: 'Криптовалюта', 'REAL ESTATE': 'Недвижимость',
    LAND: 'Земельный участок', VEHICLE: 'Транспортное средство', COLLECTIBLE: 'Предмет коллекционирования',
    'PRIVATE INVESTMENT': 'Частная инвестиция', DERIVATIVE: 'Производный инструмент',
    INSURANCE: 'Страхование', OTHER: 'Другое', Other: 'Другое', Gold: 'Золото', Silver: 'Серебро',
    Platinum: 'Платина', Palladium: 'Палладий', Rhodium: 'Родий', 'Crude Oil': 'Сырая нефть',
    'Natural Gas': 'Природный газ', Coal: 'Уголь', Uranium: 'Уран', Gasoline: 'Бензин',
    Diesel: 'Дизельное топливо', Cash: 'Наличные', 'Other Crypto': 'Другая криптовалюта',
  },
  hi: {
    METAL: 'धातु', 'PRECIOUS METAL': 'कीमती धातु', ENERGY: 'ऊर्जा', 'AGRICULTURAL COMMODITY': 'कृषि वस्तु',
    'COMMON STOCK': 'साधारण शेयर', 'PREFERRED STOCK': 'वरीयता शेयर', ETF: 'ईटीएफ',
    FUND: 'फंड', BOND: 'बॉन्ड', 'BANK DEPOSIT': 'बैंक जमा',
    CASH: 'नकद', CURRENCY: 'मुद्रा', CRYPTOCURRENCY: 'क्रिप्टोकरेंसी', 'REAL ESTATE': 'अचल संपत्ति',
    LAND: 'भूमि', VEHICLE: 'वाहन', COLLECTIBLE: 'संग्रहणीय वस्तु', 'PRIVATE INVESTMENT': 'निजी निवेश',
    DERIVATIVE: 'डेरिवेटिव', INSURANCE: 'बीमा', OTHER: 'अन्य', Other: 'अन्य', Gold: 'सोना', Silver: 'चांदी',
    Platinum: 'प्लैटिनम', Palladium: 'पैलेडियम', Rhodium: 'रोडियम', 'Crude Oil': 'कच्चा तेल',
    'Natural Gas': 'प्राकृतिक गैस', Coal: 'कोयला', Uranium: 'यूरेनियम', Gasoline: 'पेट्रोल',
    Diesel: 'डीजल', Cash: 'नकद', 'Other Crypto': 'अन्य क्रिप्टोकरेंसी',
  },
};

export function getAssetLabel(value: string, locale: Locale): string {
  return translations[locale]?.[value] ?? value;
}

export function getTranslatedAssetType(assetType: string, locale: Locale): string {
  const normalized = assetType.trim().toUpperCase();
  return Object.hasOwn(ASSET_OPTIONS, normalized)
    ? getAssetLabel(normalized, locale)
    : assetType;
}

export function getTranslatedAssetName(
  assetType: string,
  assetName: string,
  locale: Locale
): string {
  const normalized = assetType.trim().toUpperCase();
  return getAssetNames(normalized).includes(assetName)
    ? getAssetLabel(assetName, locale)
    : assetName;
}
