export const ASSET_OPTIONS: Record<string, string[]> = {
  METAL: ["Steel", "Iron", "Copper", "Aluminum", "Nickel", "Zinc", "Lead", "Tin", "Lithium", "Cobalt", "Titanium"],
  "PRECIOUS METAL": ["Gold", "Silver", "Platinum", "Palladium", "Rhodium"],
  ENERGY: ["Crude Oil", "Brent Oil", "Natural Gas", "Coal", "Uranium", "Gasoline", "Diesel"],
  "AGRICULTURAL COMMODITY": ["Rice", "Wheat", "Corn", "Soybean", "Barley", "Oats", "Sugar", "Coffee", "Cocoa", "Cotton", "Rubber", "PalmOil", "Pepper", "Cashew", "Tea"],
  "COMMON STOCK": ["AAPL", "AMZN", "MSFT", "GOOGL", "NVDA", "META", "TSLA", "BRK.B", "JPM"],
  "PREFERRED STOCK": ["JPM-PC", "JPM-PD", "JPM-PL", "BAC-PL", "WFC-PL", "USB-PH", "C-PN"],
  ETF: ["Equity ETF", "Index ETF", "Bond ETF", "Commodity ETF", "Gold ETF", "Crypto ETF", "Sector ETF"],
  FUND: ["Mutual Fund", "Index Fund", "Money Market Fund", "Pension Fund", "Hedge Fund"],
  BOND: ["Government Bond", "Corporate Bond", "Municipal Bond", "Treasury Bond", "Savings Bond"],
  "BANK DEPOSIT": ["Savings Account", "Term Deposit", "Fixed Deposit", "Certificate Of Deposit"],
  CASH: ["Cash"],
  CURRENCY: ["USD", "EUR", "VND", "GBP", "JPY", "CNY", "CHF", "AUD", "CAD", "SGD", "HKD", "KRW", "THB", "INR", "MYR", "IDR", "PHP", "NZD", "AED", "SAR", "TRY"],
  CRYPTOCURRENCY: ["BTC", "ETH", "BNB", "SOL", "XRP", "ADA", "DOGE", "TRX", "TON", "AVAX", "DOT", "LINK", "LTC", "BCH", "SUI", "SHIB", "USDT", "USDC", "DAI", "Other Crypto"],
  "REAL ESTATE": ["Residential Property", "Apartment", "House", "Commercial Property", "Office", "Retail Property", "Industrial Property", "Rental Property", "Warehouse", "Hotel"],
  LAND: ["Residential Land", "Agricultural Land", "Commercial Land", "Industrial Land", "Forest Land", "Development Land"],
  VEHICLE: ["Car", "Motorcycle", "Truck", "Bus", "Boat", "Aircraft"],
  COLLECTIBLE: ["Art", "Antique", "Watch", "Jewelry", "Wine", "RareCoins", "Trading Cards", "Stamp", "Furniture"],
  "PRIVATE INVESTMENT": ["Private Equity", "Venture Capital", "Startup Investment", "Business Ownership", "Partnership"],
  DERIVATIVE: ["Option", "Future", "Forward", "Warrant", "Swap"],
  INSURANCE: ["Life Insurance", "Investment Linked Insurance"],
  OTHER: ["Other"],
};

export function getAssetNames(assetType: string): string[] {
  return Object.hasOwn(ASSET_OPTIONS, assetType) ? ASSET_OPTIONS[assetType] : [];
}
