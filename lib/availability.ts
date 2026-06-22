export type StockStatus = {
  available: boolean;
  label: string;
};

// stato di disponibilità derivato dallo stock
export function getStockStatus(stock: number): StockStatus {
  if (stock > 0) {
    return { available: true, label: "Disponibile" };
  }
  return { available: false, label: "Esaurito" };
}
