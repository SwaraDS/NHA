import React, { useState } from "react";
import {
  CheckCircle2,
  MapPin,
  PackageCheck,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { JANAUSHADHI_STORES } from "../data/mockAbdmData";
import {
  JanaushadhiStore,
  PharmacyOrder,
  Prescription,
} from "../types/health";
import { calculatePharmacySavings } from "../utils/healthEngine";

interface JanaushadhiViewProps {
  prescription: Prescription | null;
  orders: PharmacyOrder[];
  onPlaceOrder: (store: JanaushadhiStore, mode: "pickup" | "delivery") => void;
  onGoToTeleconsult: () => void;
  onProceedToCareAssistant: () => void;
}

export const JanaushadhiView: React.FC<JanaushadhiViewProps> = ({
  prescription,
  orders,
  onPlaceOrder,
  onGoToTeleconsult,
  onProceedToCareAssistant,
}) => {
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    JANAUSHADHI_STORES[0].id
  );
  const [stockFilter, setStockFilter] = useState<"all" | "in-stock">("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!prescription) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F7FA] text-[#0B2C5F]">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-xl font-bold text-[#0B2C5F]">
          No Active e-Prescription Loaded Yet
        </h1>
        <p className="mx-auto max-w-md text-sm text-slate-600">
          Complete your eSanjeevani consultation to automatically match prescribed medicines with PMBJP Janaushadhi generic equivalents.
        </p>
        <button
          type="button"
          onClick={onGoToTeleconsult}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B2C5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#08224A] transition-colors"
        >
          Go to eSanjeevani Consult
        </button>
      </section>
    );
  }

  const savings = calculatePharmacySavings(prescription.medicines);
  const filteredStores =
    stockFilter === "in-stock"
      ? JANAUSHADHI_STORES.filter((s) => s.stockStatus === "In Stock")
      : JANAUSHADHI_STORES;

  const selectedStore =
    JANAUSHADHI_STORES.find((s) => s.id === selectedStoreId) ??
    JANAUSHADHI_STORES[0];

  const handleOrderAction = (
    store: JanaushadhiStore,
    mode: "pickup" | "delivery"
  ) => {
    onPlaceOrder(store, mode);
    setToastMessage(
      mode === "pickup"
        ? `Reserved ${prescription.medicines.length} generic medicines at ${store.name} for store pickup (Total ₹${savings.totalJanaushadhiPrice}).`
        : `Online order placed with ${store.name}. Delivery arriving in ~${store.deliveryEtaMins} mins (Total ₹${savings.totalJanaushadhiPrice}).`
    );
  };

  return (
    <section
      aria-label="Automated Janaushadhi Generic Pharmacy Finder"
      className="space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#0D9488]">
            Module D · Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP)
          </p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2C5F] sm:text-3xl">
            Automated Janaushadhi Generic Pharmacy Finder
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Matched {prescription.medicines.length} medicines from Rx{" "}
            <span className="font-mono font-semibold text-slate-800">{prescription.id}</span>{" "}
            with PMBJP generic equivalents.
          </p>
        </div>

        <button
          type="button"
          onClick={onProceedToCareAssistant}
          className="rounded-lg bg-[#0B2C5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08224A] whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Proceed to AI Care Reminders
        </button>
      </div>

      {toastMessage && (
        <div
          role="status"
          data-testid="pharmacy-order-toast"
          className="flex flex-col gap-2 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-slate-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-[#0D9488] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-medium">{toastMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs font-semibold text-[#0D9488] hover:underline self-end sm:self-center shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Savings Summary */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:grid-cols-3">
        <div>
          <p className="text-xs font-medium text-slate-500">Branded MRP Total</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-400 line-through tabular-nums">
            ₹{savings.totalMarketPrice}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#0D9488]">
            Janaushadhi Generic Price
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0B2C5F] tabular-nums">
            ₹{savings.totalJanaushadhiPrice}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#F97316]">Citizen Savings</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0D9488] tabular-nums">
            ₹{savings.totalSavings}{" "}
            <span className="text-sm font-bold text-[#F97316]">
              ({savings.savingsPercent}% saved)
            </span>
          </p>
        </div>
      </div>

      {/* Price Comparison Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-bold text-[#0B2C5F]">
            Branded MRP vs. PMBJP Janaushadhi Generic Price Comparison
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F4F7FA] text-xs font-semibold text-slate-600">
                <th className="px-6 py-3">PMBJP Generic Equivalent</th>
                <th className="px-4 py-3">Branded Reference</th>
                <th className="px-4 py-3 text-right">Branded MRP</th>
                <th className="px-4 py-3 text-right">Janaushadhi Price</th>
                <th className="px-6 py-3 text-right">Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {prescription.medicines.map((med) => {
                const diff = med.marketPrice - med.janaushadhiPrice;
                const pct = Math.round((diff / med.marketPrice) * 100);
                return (
                  <tr key={med.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {med.genericName} · {med.strength}
                      </p>
                      <p className="text-xs text-slate-500 font-mono">
                        {med.bppiCode} · {med.quantity}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {med.brandEquivalent}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-500 line-through tabular-nums">
                      ₹{med.marketPrice}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-[#0D9488] tabular-nums">
                      ₹{med.janaushadhiPrice}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono text-xs font-bold text-[#F97316] tabular-nums">
                      -₹{diff} ({pct}%)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Nearby Janaushadhi Kendras */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#0B2C5F]">
                Nearby Janaushadhi Kendras
              </h2>
              <p className="text-xs text-slate-500">Shivajinagar &amp; Deccan, Pune</p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setStockFilter("all")}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md ${
                  stockFilter === "all"
                    ? "bg-white text-[#0B2C5F] shadow-sm"
                    : "text-slate-600"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStockFilter("in-stock")}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md ${
                  stockFilter === "in-stock"
                    ? "bg-white text-[#0B2C5F] shadow-sm"
                    : "text-slate-600"
                }`}
              >
                In Stock
              </button>
            </div>
          </div>

          <div className="relative h-64 w-full overflow-hidden rounded-lg border border-slate-200 bg-[#F4F7FA]">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="grid"
                  width="12.5"
                  height="12.5"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 12.5 0 L 0 0 0 12.5"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="0.4"
                  />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />
              <path
                d="M 5 46 Q 45 40 95 48"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="2.2"
              />
              <path
                d="M 48 5 L 52 95"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="1.8"
              />
              <circle
                cx="48"
                cy="45"
                r="16"
                fill="rgba(11, 44, 95, 0.07)"
                stroke="rgba(11, 44, 95, 0.25)"
                strokeWidth="0.6"
              />
            </svg>

            <div
              style={{ left: "48%", top: "45%" }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            >
              <span className="h-3.5 w-3.5 rounded-full border-2 border-white bg-[#0B2C5F] shadow" />
              <span className="mt-0.5 rounded bg-[#0B2C5F] px-1.5 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap">
                You
              </span>
            </div>

            {filteredStores.map((store) => {
              const active = store.id === selectedStore.id;
              return (
                <button
                  key={store.id}
                  type="button"
                  onClick={() => setSelectedStoreId(store.id)}
                  aria-label={`Select ${store.name} (${store.distanceKm} km away)`}
                  style={{ left: `${store.mapX}%`, top: `${store.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold shadow-sm transition-transform ${
                    active
                      ? "z-20 scale-105 border-[#0D9488] bg-[#0D9488] text-white"
                      : "z-10 border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{store.distanceKm} km</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg bg-[#F4F7FA] p-3 text-xs text-slate-700 space-y-1">
            <p className="font-semibold text-[#0B2C5F]">
              Selected: {selectedStore.name} ({selectedStore.kendraCode})
            </p>
            <p>{selectedStore.address}</p>
            <p className="font-mono text-slate-500">
              Open until {selectedStore.openUntil} · {selectedStore.phone}
            </p>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          {filteredStores.map((store) => {
            const isSelected = store.id === selectedStore.id;
            return (
              <div
                key={store.id}
                className={`rounded-xl border bg-white p-5 transition-colors ${
                  isSelected ? "border-[#0B2C5F]" : "border-slate-200"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-800 tabular-nums">
                        {store.distanceKm} km away
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{store.kendraCode}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          store.stockStatus === "In Stock"
                            ? "text-[#0D9488]"
                            : "text-amber-700"
                        }`}
                      >
                        <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{store.stockStatus}</span>
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0B2C5F]">
                      {store.name}
                    </h3>
                    <p className="text-xs text-slate-600">{store.address}</p>
                  </div>

                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    Delivery ~{store.deliveryEtaMins} mins
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => handleOrderAction(store, "pickup")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B2C5F] bg-white px-4 py-2 text-xs font-semibold text-[#0B2C5F] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Store className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                    <span>Reserve for Store Pickup</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOrderAction(store, "delivery")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Order Online (₹{savings.totalJanaushadhiPrice})</span>
                  </button>
                </div>
              </div>
            );
          })}

          {orders.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#0B2C5F]">
                Confirmed Janaushadhi Orders ({orders.length})
              </h3>
              <div className="divide-y divide-slate-100">
                {orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {ord.storeName} ·{" "}
                        {ord.mode === "pickup" ? "Store Pickup Reserved" : "Online Order"}
                      </p>
                      <p className="text-slate-500 font-mono tabular-nums">
                        Order {ord.orderId} · {ord.etaText}
                      </p>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <p className="font-semibold text-slate-900">₹{ord.totalPaid}</p>
                      <p className="text-[#0D9488]">Saved ₹{ord.totalSaved}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
