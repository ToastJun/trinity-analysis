export interface AnalysisRecord {
  id: string;
  stock_code: string;
  stock_name: string;
  analysis_date: string;
  price_at_analysis: number;
  timeframe: {
    daily: {
      state: string;
      dif: number;
      dea: number;
      macd_hist: number;
      cross_signal: string;
      state_detail: string;
    };
    "60min": {
      state: string | null;
      dif?: number;
      dea?: number;
      macd_hist?: number;
      cross_signal?: string;
      note?: string;
    };
  };
  moving_average: {
    ma55: number | null;
    ma233: number | null;
    price_vs_ma55: string;
    price_vs_ma233: string;
    ma_arrangement: string;
    breakthrough_type: string;
  };
  structure: {
    divergence: string;
    recent_crosses: Array<{
      date: string;
      type: string;
      dif: number;
      dea: number;
    }>;
  };
  conclusion: {
    operation: string;
    certainty: string;
    resonance: string;
    key_levels: { support: number; resistance: number };
    summary: string;
  };
  tags: string[];
  prediction: Prediction | null;
  verification: Verification | null;
}

export interface Prediction {
  type: "buy_point" | "sell_point";
  price: number;
  reason: string;
}

export interface Verification {
  result: "correct" | "wrong" | "partial";
  actual_price_after_5d: number;
  actual_price_after_10d: number;
  actual_price_after_20d: number;
  verified_at: string;
  note: string;
}

export type TimeSpaceState =
  | "极强"
  | "强"
  | "中偏强"
  | "中偏弱"
  | "弱"
  | "极弱";

export interface Trade {
  id: string;
  stock_code: string;
  stock_name: string;
  trade_date: string;
  direction: "buy" | "sell";
  price: number;
  quantity: number;
  amount: number;
  related_record_id?: string;
  note?: string;
}

export interface StateChange {
  id: string;
  stock_code: string;
  change_date: string;
  prev_state: TimeSpaceState;
  new_state: TimeSpaceState;
  dif: number;
  dea: number;
  price: number;
  trigger: string;
  record_id?: string;
}
