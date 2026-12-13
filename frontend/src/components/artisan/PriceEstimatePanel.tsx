import { useState, type ChangeEvent } from "react";
import { getApiErrorMessage } from "../../context/AuthContext";
import { estimateProductPrice, type PriceEstimate, type ProductComplexity } from "../../services/priceEstimationService";
import { MaterialIcon } from "../MaterialIcon";

interface PriceEstimatePanelProps {
  category: string;
  onUseRecommendedPrice: (price: string) => void;
}

const numberPattern = /^\d+(?:\.\d{1,2})?$/;

function readNonNegative(label: string, value: string, required: boolean) {
  const trimmed = value.trim();
  if (!trimmed && !required) return 0;
  if (!trimmed || !numberPattern.test(trimmed)) throw new Error(`${label} must be a non-negative amount with up to two decimal places.`);
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) throw new Error(`${label} must be a non-negative number.`);
  return parsed;
}

function currency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value);
}

export function PriceEstimatePanel({ category, onUseRecommendedPrice }: PriceEstimatePanelProps) {
  const [material, setMaterial] = useState("");
  const [materialCost, setMaterialCost] = useState("");
  const [labourCost, setLabourCost] = useState("");
  const [additionalExpenses, setAdditionalExpenses] = useState("0");
  const [productionHours, setProductionHours] = useState("");
  const [complexity, setComplexity] = useState<ProductComplexity>("medium");
  const [profitMargin, setProfitMargin] = useState("");
  const [comparablePrices, setComparablePrices] = useState("");
  const [estimate, setEstimate] = useState<PriceEstimate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const updateNumber = (setter: (value: string) => void) => (event: ChangeEvent<HTMLInputElement>) => {
    setter(event.target.value);
    setError("");
  };

  const handleEstimate = async () => {
    if (loading) return;
    setError("");
    setNotice("");
    if (!material.trim()) {
      setError("Enter the primary material used to make this product.");
      return;
    }

    let payload;
    try {
      const materialCostValue = readNonNegative("Material cost", materialCost, true);
      const labourCostValue = readNonNegative("Labour cost", labourCost, true);
      const expensesValue = readNonNegative("Additional expenses", additionalExpenses, false);
      const hoursValue = readNonNegative("Production time", productionHours, true);
      if (materialCostValue > 10_000_000 || labourCostValue > 10_000_000 || expensesValue > 10_000_000) {
        throw new Error("Each cost must be no more than ₹10,000,000.");
      }
      if (materialCostValue + labourCostValue + expensesValue > 10_000_000) {
        throw new Error("Combined costs must be no more than ₹10,000,000.");
      }
      if (hoursValue > 1000) throw new Error("Production time cannot exceed 1,000 hours for one product.");

      const marginValue = profitMargin.trim() ? readNonNegative("Desired profit margin", profitMargin, true) : undefined;
      if (marginValue !== undefined && marginValue > 300) throw new Error("Profit margin must be between 0% and 300%.");

      const comparableValues = comparablePrices.trim()
        ? comparablePrices.split(",").map((item) => readNonNegative("Comparable market price", item, true))
        : undefined;
      if (comparableValues?.some((value) => value <= 0 || value > 10_000_000)) {
        throw new Error("Comparable prices must be greater than ₹0 and no more than ₹10,000,000.");
      }
      if ((comparableValues?.length ?? 0) > 10) throw new Error("Enter no more than 10 comparable prices.");

      payload = {
        category: category.trim() || "Handmade product",
        material: material.trim(),
        material_cost: materialCostValue,
        labour_cost: labourCostValue,
        additional_expenses: expensesValue,
        production_hours: hoursValue,
        complexity,
        ...(marginValue !== undefined ? { profit_margin: marginValue } : {}),
        ...(comparableValues ? { comparable_market_prices: comparableValues } : {}),
      };
    } catch (validationError) {
      setError(validationError instanceof Error ? validationError.message : "Check the entered costs and production details.");
      return;
    }

    setLoading(true);
    try {
      const result = await estimateProductPrice(payload);
      setEstimate(result);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const handleUseRecommended = () => {
    if (!estimate) return;
    onUseRecommendedPrice(estimate.recommended_price.toFixed(2));
    setNotice("Recommended price copied to your editable selling price. Review or change it before saving.");
  };

  return (
    <section aria-labelledby="price-estimate-heading" className="space-y-4 rounded-xl border border-outline-variant/60 bg-surface-container-low p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-tertiary/10 text-tertiary" aria-hidden="true">
          <MaterialIcon className="text-[20px]">calculate</MaterialIcon>
        </span>
        <div>
          <h4 id="price-estimate-heading" className="font-semibold text-on-surface">Estimate a selling price</h4>
          <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">Cost-based guidance in INR. The estimate uses the costs you enter and is not a guaranteed market price.</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-on-surface-variant">Material</span>
          <input value={material} onChange={(event) => { setMaterial(event.target.value); setError(""); }} maxLength={120} placeholder="e.g. Teak wood" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-on-surface-variant">Material cost (INR)</span>
          <input type="number" min="0" max="10000000" step="0.01" inputMode="decimal" value={materialCost} onChange={updateNumber(setMaterialCost)} placeholder="0.00" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-on-surface-variant">Labour cost (INR)</span>
          <input type="number" min="0" max="10000000" step="0.01" inputMode="decimal" value={labourCost} onChange={updateNumber(setLabourCost)} placeholder="0.00" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-on-surface-variant">Additional expenses (INR)</span>
          <input type="number" min="0" max="10000000" step="0.01" inputMode="decimal" value={additionalExpenses} onChange={updateNumber(setAdditionalExpenses)} placeholder="0.00" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-on-surface-variant">Production time (hours)</span>
          <input type="number" min="0" max="1000" step="0.25" inputMode="decimal" value={productionHours} onChange={updateNumber(setProductionHours)} placeholder="e.g. 5" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-on-surface-variant">Product complexity</span>
          <select value={complexity} onChange={(event) => setComplexity(event.target.value as ProductComplexity)} className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
            <option value="simple">Simple</option>
            <option value="medium">Medium</option>
            <option value="complex">Complex</option>
          </select>
        </label>
        <label className="space-y-1.5">
          <span className="block text-xs font-semibold text-on-surface-variant">Desired profit margin (%)</span>
          <input type="number" min="0" max="300" step="0.01" inputMode="decimal" value={profitMargin} onChange={updateNumber(setProfitMargin)} placeholder="Use configured default" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
          <span className="block text-[11px] text-on-surface-variant">Leave blank to use the server's configured default.</span>
        </label>
        <label className="space-y-1.5 sm:col-span-2">
          <span className="block text-xs font-semibold text-on-surface-variant">Comparable prices, if you have them (INR)</span>
          <input value={comparablePrices} onChange={(event) => { setComparablePrices(event.target.value); setError(""); }} placeholder="Optional, comma separated: 900, 1200" className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
          <span className="block text-[11px] text-on-surface-variant">Only prices you provide are shown. They are treated as unverified context and do not alter the calculation.</span>
        </label>
      </div>

      {!category.trim() && <p className="text-xs text-on-surface-variant">No suggested category was available, so this estimate will use “Handmade product”. Choose a catalog category above before saving the listing.</p>}
      {error && <p role="alert" className="rounded-lg border border-error/20 bg-error-container px-3 py-2.5 text-sm text-on-error-container">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-tertiary/20 bg-tertiary/10 px-3 py-2.5 text-sm text-on-surface">{notice}</p>}

      <button type="button" onClick={() => { void handleEstimate(); }} disabled={loading} aria-busy={loading} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary transition hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/20 border-t-on-primary" aria-hidden="true" /> : <MaterialIcon className="text-[18px]">calculate</MaterialIcon>}
        {loading ? "Estimating..." : "Estimate Price"}
      </button>

      {estimate && <div aria-live="polite" className="space-y-3 rounded-xl border border-tertiary/20 bg-tertiary/5 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-tertiary">Indicative cost-based estimate</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            <div><p className="text-xs text-on-surface-variant">Minimum</p><p className="mt-1 text-lg font-semibold text-on-surface">{currency(estimate.minimum_price)}</p></div>
            <div><p className="text-xs text-on-surface-variant">Recommended</p><p className="mt-1 text-lg font-bold text-primary">{currency(estimate.recommended_price)}</p></div>
            <div><p className="text-xs text-on-surface-variant">Maximum</p><p className="mt-1 text-lg font-semibold text-on-surface">{currency(estimate.maximum_price)}</p></div>
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-on-surface">How this was calculated</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs leading-relaxed text-on-surface-variant">
            {estimate.explanation.map((line, index) => <li key={`${index}-${line}`}>{line}</li>)}
          </ul>
        </div>
        <button type="button" onClick={handleUseRecommended} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-primary/30 bg-surface px-3 text-sm font-semibold text-primary transition hover:bg-primary/5">
          <MaterialIcon className="text-[18px]">price_check</MaterialIcon>
          Use recommended price
        </button>
        <p className="text-[11px] text-on-surface-variant">This only fills the editable price field. You must review and save or publish the product yourself.</p>
      </div>}
    </section>
  );
}
