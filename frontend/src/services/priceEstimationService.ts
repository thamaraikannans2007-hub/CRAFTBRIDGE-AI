import axios from "axios";
import { apiClient } from "./apiClient";
import { aiRequestHeaders } from "./idempotency";

export type ProductComplexity = "simple" | "medium" | "complex";

export interface PriceEstimateRequest {
  category: string;
  material: string;
  material_cost: number;
  labour_cost: number;
  additional_expenses: number;
  production_hours: number;
  complexity: ProductComplexity;
  profit_margin?: number;
  comparable_market_prices?: number[];
}

export interface PriceEstimate {
  success: true;
  currency: "INR";
  minimum_price: number;
  maximum_price: number;
  recommended_price: number;
  pricing_method: "cost_based";
  confidence: "indicative";
  explanation: string[];
}

export async function estimateProductPrice(payload: PriceEstimateRequest) {
  try {
    const { data } = await apiClient.post<PriceEstimate>("/ai/estimate-price/", payload, {
      timeout: 10_000,
      headers: aiRequestHeaders(),
    });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && !error.response) {
      if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
        throw new Error("The price estimate took too long. Check your connection and try again.");
      }
      throw new Error("Could not reach CraftBridge to estimate the price. Check your connection and try again.");
    }
    throw error;
  }
}
