export interface Asset {
  symbol: string;
  name: string;
  category: "forex" | "crypto" | "stocks" | "commodities" | "indices";
  price: number;
  change: number;
  spread: number;
  leverage: string;
  sparkline: number[];
  logo: string;
}

export interface Position {
  id: string;
  symbol: string;
  type: "BUY" | "SELL";
  entryPrice: number;
  currentPrice: number;
  lotSize: number;
  leverage: number;
  profit: number;
}

export interface Transaction {
  id: string;
  type: "Deposit" | "Withdrawal" | "Trade" | "Transfer" | "Conversion";
  method?: string;
  amount: number;
  currency: string;
  amountKES?: number;
  status: "Pending" | "Processing" | "Completed" | "Failed";
  date: string;
  time: string;
}

export interface Trader {
  id: string;
  name: string;
  avatar: string;
  roi: number;
  winRate: number;
  followers: number;
  aum: string;
  risk: number;
  chartData: number[];
  isCopied?: boolean;
}

export interface Challenge {
  id: string;
  size: string;
  fee: string;
  target: string;
  maxDailyDrawdown: string;
  maxTotalDrawdown: string;
  minDays: string;
}
