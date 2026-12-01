"use client";

import React, { useState, useEffect } from "react";
import { RaffleModalityId, RAFFLE_MODALITIES } from "@/types/simulator";
import { formatBs } from "@/lib/cryptoUtils";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  Landmark,
  MessageCircle,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Ticket,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

interface Module2RifasCalculatorViewProps {
  onGoToPOS?: () => void;
}

type RifasTabId = "rifero_ocasional" | "operador_permanente" | "canal_digital";

export const Module2RifasCalculatorView: React.FC<
  Module2RifasCalculatorViewProps
> = () => {
  const [activeTab, setActiveTab] = useState<RifasTabId>("rifero_ocasional");
  const [activeRaffleId, setActiveRaffleId] =
    useState<RaffleModalityId>("rifa_triples_1000");
  const [operadorDrawOrigin, setOperadorDrawOrigin] = useState<
    "tachira" | "propio"
  >("propio");
  const [prizeKind, setPrizeKind] = useState<"especie" | "monetario_usd">(
    "especie"
  );
  const [showAdvancedParams, setShowAdvancedParams] = useState<boolean>(false);

  // Tasa BCV en vivo
  const [bcvRate, setBcvRate] = useState<number>(928.55);

  useEffect(() => {
    const fetchBcv = async () => {
      try {
        const res = await fetch("/api/bcv");
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.rate === "number" && data.rate > 0) {
            setBcvRate(data.rate);
          }
        }
      } catch {
        // Fallback silencioso
      }
    };
    fetchBcv();
  }, []);

  // Parámetros editables (colapsables por defecto para cero carga visual)
  const [soldPercentage, setSoldPercentage] = useState<number>(100);
  const [runlotAnualUsd, setRunlotAnualUsd] = useState<number>(1000);
  const [rifasAnualesOperador, setRifasAnualesOperador] = useState<number>(12);
  const [pagoPorRifaFijoUsd, setPagoPorRifaFijoUsd] = useState<number>(500);
  const [runlotOcasionalUsd, setRunlotOcasionalUsd] = useState<number>(1000);
  const [digitalMarketingCallCenterPct, setDigitalMarketingCallCenterPct] =
    useState<number>(8);

  // Precios de boleto editables por modalidad
  const [unitPriceByModality, setUnitPriceByModality] = useState<
    Record<RaffleModalityId, number>
  >({
    rifa_triples_1000: 30,
    rifa_supergana_10000: 5,
  });

  const config = RAFFLE_MODALITIES[activeRaffleId];
  const ticketPriceUsd = unitPriceByModality[activeRaffleId];

  // Emisión, Premios y Venta Efectiva
  const totalEmissionUsd = config.totalNumbers * ticketPriceUsd;
  const vehiclePrizeUsd =
    totalEmissionUsd * (config.vehiclePrizePercentage / 100);
  const cashPrizeUsd = config.defaultCashPrizeUsd;
  const totalPrizesUsd = vehiclePrizeUsd + cashPrizeUsd;

  const soldCount = Math.round((config.totalNumbers * soldPercentage) / 100);
  const actualSalesUsd = soldCount * ticketPriceUsd;
  const ggrRealUsd = Math.max(0, actualSalesUsd - totalPrizesUsd);

  // 16% IGF (Art. 18 SENIAT)
  const igf16TotalUsd = totalPrizesUsd * 0.16;
  const igf16TotalBs = igf16TotalUsd * bcvRate;

  // Costos Operativos Canal Digital (IG/WhatsApp + Call Center)
  const digitalOpexUsd = actualSalesUsd * (digitalMarketingCallCenterPct / 100);
  const runlotAnualProrrateadoUsd =
    rifasAnualesOperador > 0 ? runlotAnualUsd / rifasAnualesOperador : 0;

  // Vigente (CONALOT 2025-001 + Base Facial)
  const conalotAdvance7Usd = totalEmissionUsd * 0.07;
  const unsoldEmissionUsd = Math.max(0, totalEmissionUsd - actualSalesUsd);
  const conalot7OnUnsoldUsd = unsoldEmissionUsd * 0.07;
  const softwareFee15Usd = actualSalesUsd * 0.015;
  const seniatFacial10Usd = actualSalesUsd * 0.1;

  const balanceVigentePermanenteUsd =
    actualSalesUsd -
    totalPrizesUsd -
    runlotAnualProrrateadoUsd -
    pagoPorRifaFijoUsd -
    conalotAdvance7Usd -
    softwareFee15Usd -
    seniatFacial10Usd -
    digitalOpexUsd;

  const balanceVigenteOcasionalUsd =
    actualSalesUsd -
    totalPrizesUsd -
    runlotOcasionalUsd -
    conalotAdvance7Usd -
    softwareFee15Usd -
    seniatFacial10Usd -
    digitalOpexUsd;

  // Reforma (GGR Real + SCFD Digital)
  const seniatGgr10Usd = ggrRealUsd * 0.1;
  const conalotGgr5Usd = ggrRealUsd * 0.05;
  const scfdApiFeeUsd = 50;

  const balanceReformaPermanenteUsd =
    actualSalesUsd -
    totalPrizesUsd -
    runlotAnualProrrateadoUsd -
    conalotGgr5Usd -
    seniatGgr10Usd -
    scfdApiFeeUsd -
    digitalOpexUsd;

  const balanceReformaOcasionalUsd =
    actualSalesUsd -
    totalPrizesUsd -
    runlotOcasionalUsd -
    conalotGgr5Usd -
    seniatGgr10Usd -
    scfdApiFeeUsd -
    digitalOpexUsd;

  const isPermanente = activeTab === "operador_permanente";
  const activeVigenteBalance = isPermanente
    ? balanceVigentePermanenteUsd
    : balanceVigenteOcasionalUsd;
  const activeReformaBalance = isPermanente
    ? balanceReformaPermanenteUsd
    : balanceReformaOcasionalUsd;

  const formatSignedUsd = (v: number) =>
    `${v < 0 ? "-" : "+"}$${Math.abs(v).toLocaleString("es-VE", {
      maximumFractionDigits: 0,
    })} USD`;

  return (
    <div className="space-y-5">
      {/* ====================================================================
          BARRA COMPACTA DE CONTROL (1 SOLO BLOQUE LIMPIO + AJUSTES COLAPSABLES)
      ==================================================================== */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-100 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-zinc-100 leading-tight">
                Calculadora Financiera de Rifas Digitales (Vigente vs. Reforma GGR)
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Emisión ${totalEmissionUsd.toLocaleString()} • GGR Real ${ggrRealUsd.toLocaleString()} • 0 taquillas • 0 licencias externas
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            {/* Modalidad $30 vs $5 */}
            <div className="inline-flex bg-slate-100 dark:bg-zinc-950 p-1 rounded-lg border border-slate-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setActiveRaffleId("rifa_triples_1000")}
                className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                  activeRaffleId === "rifa_triples_1000"
                    ? "bg-purple-600 text-white"
                    : "text-slate-600 dark:text-zinc-400"
                }`}
              >
                Triples (${unitPriceByModality.rifa_triples_1000})
              </button>
              <button
                type="button"
                onClick={() => setActiveRaffleId("rifa_supergana_10000")}
                className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                  activeRaffleId === "rifa_supergana_10000"
                    ? "bg-purple-600 text-white"
                    : "text-slate-600 dark:text-zinc-400"
                }`}
              >
                4 Cifras (${unitPriceByModality.rifa_supergana_10000})
              </button>
            </div>

            {/* Precio editable del ticket activo */}
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs font-mono">
              <span className="text-slate-500 dark:text-zinc-400 font-semibold">Ticket $</span>
              <input
                type="number"
                min={1}
                max={500}
                value={ticketPriceUsd}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  setUnitPriceByModality((prev) => ({
                    ...prev,
                    [activeRaffleId]: val,
                  }));
                }}
                className="w-14 px-1.5 py-0.5 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-bold text-right tabular-nums"
              />
            </label>

            {/* Premio Especie vs Monetario USD */}
            <div className="inline-flex bg-slate-100 dark:bg-zinc-950 p-1 rounded-lg border border-slate-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setPrizeKind("especie")}
                className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                  prizeKind === "especie"
                    ? "bg-white dark:bg-zinc-800 text-amber-700 dark:text-amber-300 border border-slate-200 dark:border-zinc-700"
                    : "text-slate-600 dark:text-zinc-400"
                }`}
              >
                Vehículo
              </button>
              <button
                type="button"
                onClick={() => setPrizeKind("monetario_usd")}
                className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                  prizeKind === "monetario_usd"
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 dark:text-zinc-400"
                }`}
              >
                Monetario USD
              </button>
            </div>

            {/* Desplegable de tarifas avanzadas */}
            <button
              type="button"
              onClick={() => setShowAdvancedParams(!showAdvancedParams)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-950 hover:bg-slate-200 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Tarifas</span>
              {showAdvancedParams ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Slider de Venta Efectiva + Resumen de 1 línea */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-zinc-800 text-xs font-mono">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <span className="text-slate-600 dark:text-zinc-400 whitespace-nowrap">
              Venta Efectiva:
            </span>
            <input
              type="range"
              min={50}
              max={100}
              value={soldPercentage}
              onChange={(e) => setSoldPercentage(Number(e.target.value))}
              className="flex-1 accent-purple-600 cursor-pointer"
            />
            <span
              className={`font-extrabold tabular-nums w-10 text-right ${
                soldPercentage < 70
                  ? "text-rose-700 dark:text-rose-400"
                  : "text-emerald-700 dark:text-emerald-400"
              }`}
            >
              {soldPercentage}%
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-zinc-400 tabular-nums">
            <span>
              Captado:{" "}
              <strong className="text-slate-900 dark:text-zinc-100">
                ${actualSalesUsd.toLocaleString()}
              </strong>
            </span>
            <span>•</span>
            <span>
              Premio ({prizeKind === "monetario_usd" ? "USD" : "Veh."}):{" "}
              <strong className="text-slate-900 dark:text-zinc-100">
                ${totalPrizesUsd.toLocaleString()}
              </strong>
            </span>
            <span>•</span>
            <span>
              RUNLOT:{" "}
              <strong className="text-slate-900 dark:text-zinc-100">
                ${runlotOcasionalUsd.toLocaleString()}
              </strong>{" "}
              | Opex:{" "}
              <strong className="text-slate-900 dark:text-zinc-100">
                {digitalMarketingCallCenterPct}%
              </strong>
            </span>
          </div>
        </div>

        {/* Inputs Avanzados Colapsables (solo visibles cuando el presentador los abre) */}
        {showAdvancedParams && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-[11px] font-mono">
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-zinc-400">
                RUNLOT Anual ($)
              </span>
              <input
                type="number"
                min={0}
                step={100}
                value={runlotAnualUsd}
                onChange={(e) =>
                  setRunlotAnualUsd(Math.max(0, Number(e.target.value) || 0))
                }
                className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-zinc-400">
                Rifas/Año Op.
              </span>
              <input
                type="number"
                min={1}
                max={60}
                value={rifasAnualesOperador}
                onChange={(e) =>
                  setRifasAnualesOperador(
                    Math.max(1, Number(e.target.value) || 1)
                  )
                }
                className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-zinc-400">
                Pago Fijo c/ Rifa ($)
              </span>
              <input
                type="number"
                min={0}
                step={50}
                value={pagoPorRifaFijoUsd}
                onChange={(e) =>
                  setPagoPorRifaFijoUsd(
                    Math.max(0, Number(e.target.value) || 0)
                  )
                }
                className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-zinc-400">
                RUNLOT Ocasional ($)
              </span>
              <input
                type="number"
                min={0}
                step={50}
                value={runlotOcasionalUsd}
                onChange={(e) =>
                  setRunlotOcasionalUsd(
                    Math.max(0, Number(e.target.value) || 0)
                  )
                }
                className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1 col-span-2 lg:col-span-1">
              <span className="text-slate-600 dark:text-zinc-400">
                IG/WA + Call Center (%)
              </span>
              <input
                type="number"
                min={0}
                max={30}
                value={digitalMarketingCallCenterPct}
                onChange={(e) =>
                  setDigitalMarketingCallCenterPct(
                    Math.max(0, Math.min(30, Number(e.target.value) || 0))
                  )
                }
                className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
              />
            </label>
          </div>
        )}
      </div>

      {/* ====================================================================
          3 PESTAÑAS + VEREDICTO ARRIBA + 1 TABLA COMPARATIVA HORIZONTAL
      ==================================================================== */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-1.5 gap-1.5">
          {(
            [
              [
                "rifero_ocasional",
                "Rifero Ocasional (Mayoría)",
                "RUNLOT $1k/evento • Solo Lot. Táchira",
              ],
              [
                "operador_permanente",
                "Operador Permanente",
                "Anual $1k + c/ rifa • Propio o Táchira",
              ],
              [
                "canal_digital",
                "Canal Digital Real",
                "Instagram + WhatsApp → Call Center",
              ],
            ] as const
          ).map(([id, title, sub]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-4 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                activeTab === id
                  ? "bg-white dark:bg-zinc-900 border border-purple-300 dark:border-purple-700 shadow-xs"
                  : "border border-transparent hover:bg-slate-100 dark:hover:bg-zinc-900/60"
              }`}
            >
              <div
                className={`text-xs font-bold ${
                  activeTab === id
                    ? "text-purple-800 dark:text-purple-300"
                    : "text-slate-700 dark:text-zinc-300"
                }`}
              >
                {title}
              </div>
              <div className="text-[10.5px] text-slate-500 dark:text-zinc-400 font-mono truncate">
                {sub}
              </div>
            </button>
          ))}
        </div>

        {(activeTab === "rifero_ocasional" ||
          activeTab === "operador_permanente") && (
          <div className="p-5 space-y-5">
            {/* CHIPS DE CONTEXTO + SELECTOR SORTEO (CERO PÁRRAFOS MURO) */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                <span className="px-2.5 py-1 rounded-md bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-bold">
                  {isPermanente ? "Actor Independiente • Continuo" : "Actor Independiente • Mayoría"}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                  0 Taquillas • 0 Licencias Externas
                </span>
                <span className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  +16% IGF SENIAT: ${igf16TotalUsd.toLocaleString()} (Bs. {formatBs(igf16TotalBs, 0)})
                </span>
              </div>

              {isPermanente ? (
                <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-[11px] font-mono">
                  <button
                    type="button"
                    onClick={() => setOperadorDrawOrigin("propio")}
                    className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                      operadorDrawOrigin === "propio"
                        ? "bg-purple-600 text-white"
                        : "text-slate-600 dark:text-zinc-400"
                    }`}
                  >
                    Sorteo Propio
                  </button>
                  <button
                    type="button"
                    onClick={() => setOperadorDrawOrigin("tachira")}
                    className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                      operadorDrawOrigin === "tachira"
                        ? "bg-purple-600 text-white"
                        : "text-slate-600 dark:text-zinc-400"
                    }`}
                  >
                    Lot. Táchira
                  </button>
                </div>
              ) : (
                <span className="px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-mono font-bold text-amber-800 dark:text-amber-300">
                  Sorteo fijo: Solo Lotería del Táchira
                </span>
              )}
            </div>

            {/* VEREDICTO VISUAL INSTANTÁNEO ARRIBA (ABOVE THE FOLD) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 flex items-center justify-between">
                <div>
                  <span className="text-[10.5px] font-mono font-bold uppercase text-rose-700 dark:text-rose-400">
                    1. Esquema Vigente (CONALOT 2025-001 + Facial)
                  </span>
                  <div className="text-2xl font-black font-mono text-rose-700 dark:text-rose-400 tabular-nums mt-0.5">
                    {formatSignedUsd(activeVigenteBalance)}
                  </div>
                  <div className="text-[11px] font-mono text-rose-800 dark:text-rose-300 tabular-nums">
                    Bs. {formatBs(activeVigenteBalance * bcvRate, 0)} • Déficit / Asfixia
                  </div>
                </div>
                <TrendingDown className="w-8 h-8 text-rose-600 dark:text-rose-400 shrink-0" />
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900/50 flex items-center justify-between">
                <div>
                  <span className="text-[10.5px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    2. Reforma Propuesta (GGR CIAT + SCFD Digital)
                  </span>
                  <div className="text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                    {formatSignedUsd(activeReformaBalance)}
                  </div>
                  <div className="text-[11px] font-mono text-emerald-800 dark:text-emerald-300 tabular-nums">
                    Bs. {formatBs(activeReformaBalance * bcvRate, 0)} • Margen Sostenible
                  </div>
                </div>
                <TrendingUp className="w-8 h-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
              </div>
            </div>

            {/* 1 TABLA COMPARATIVA HORIZONTAL DE LECTURA INSTANTÁNEA */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 text-[11px] uppercase tracking-wider border-b border-slate-200 dark:border-zinc-800">
                    <th className="py-3 px-4 font-bold w-5/12">Concepto Económico / Fiscal</th>
                    <th className="py-3 px-4 font-bold w-3.5/12 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border-x border-slate-200 dark:border-zinc-800">
                      Esquema Vigente (Facial)
                    </th>
                    <th className="py-3 px-4 font-bold w-3.5/12 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                      Reforma GGR + SCFD
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-zinc-800 font-mono">
                  <tr>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-800 dark:text-zinc-200">
                      Venta Digital Directa (IG/WhatsApp → Call Center)
                    </td>
                    <td className="py-2.5 px-4 bg-rose-50/30 dark:bg-rose-950/10 border-x border-slate-200 dark:border-zinc-800 font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      ${actualSalesUsd.toLocaleString()} USD
                    </td>
                    <td className="py-2.5 px-4 bg-emerald-50/30 dark:bg-emerald-950/10 font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      ${actualSalesUsd.toLocaleString()} USD
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-800 dark:text-zinc-200">
                      (−) Premios ({prizeKind === "monetario_usd" ? "Monetario $ USD 70%" : "Vehículo 70%"} + $1.000)
                    </td>
                    <td className="py-2.5 px-4 bg-rose-50/30 dark:bg-rose-950/10 border-x border-slate-200 dark:border-zinc-800 font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      -${totalPrizesUsd.toLocaleString()} USD
                    </td>
                    <td className="py-2.5 px-4 bg-emerald-50/30 dark:bg-emerald-950/10 font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      -${totalPrizesUsd.toLocaleString()} USD{" "}
                      <span className="text-emerald-700 dark:text-emerald-400 text-[10.5px]">
                        (GGR: ${ggrRealUsd.toLocaleString()})
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-800 dark:text-zinc-200">
                      {isPermanente
                        ? `(−) RUNLOT Permanente Anual (1/${rifasAnualesOperador}) + Tasa c/ Rifa`
                        : "(−) RUNLOT Ocasional por Evento (CONALOT)"}
                    </td>
                    <td className="py-2.5 px-4 bg-rose-50/30 dark:bg-rose-950/10 border-x border-slate-200 dark:border-zinc-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                      {isPermanente
                        ? `-$${formatBs(runlotAnualProrrateadoUsd + pagoPorRifaFijoUsd, 0)} USD (Doble cobro)`
                        : `-$${runlotOcasionalUsd.toLocaleString()} USD`}
                    </td>
                    <td className="py-2.5 px-4 bg-emerald-50/30 dark:bg-emerald-950/10 font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      {isPermanente
                        ? `-$${formatBs(runlotAnualProrrateadoUsd, 0)} USD (Sin duplicidad)`
                        : `-$${runlotOcasionalUsd.toLocaleString()} USD`}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-800 dark:text-zinc-200">
                      (−) Aporte Sectorial (7% s/ 100% Tiraje Facial vs. 5% s/ GGR vía IOBPAS)
                    </td>
                    <td className="py-2.5 px-4 bg-rose-50/30 dark:bg-rose-950/10 border-x border-slate-200 dark:border-zinc-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                      -${conalotAdvance7Usd.toLocaleString()} USD
                      {conalot7OnUnsoldUsd > 0 && (
                        <span className="block text-[10px] font-normal text-rose-700/90 dark:text-rose-300">
                          (Incluye ${formatBs(conalot7OnUnsoldUsd, 0)} sobre boletos NO vendidos)
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 bg-emerald-50/30 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      -${formatBs(conalotGgr5Usd, 0)} USD
                      <span className="block text-[10px] font-normal text-emerald-700/90 dark:text-emerald-300">
                        (Coparticipado: IOBPAS 60% • Alc. 25% • CONALOT 15%)
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-800 dark:text-zinc-200">
                      (−) Impuesto SENIAT (10% s/ Facial vs. 10% s/ GGR)
                    </td>
                    <td className="py-2.5 px-4 bg-rose-50/30 dark:bg-rose-950/10 border-x border-slate-200 dark:border-zinc-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                      -${seniatFacial10Usd.toLocaleString()} USD{" "}
                      <span className="text-[10px] font-normal">(Incobrable)</span>
                    </td>
                    <td className="py-2.5 px-4 bg-emerald-50/30 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      -${formatBs(seniatGgr10Usd, 0)} USD{" "}
                      <span className="text-[10px] font-normal">(Cobrable SCFD)</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-800 dark:text-zinc-200">
                      (−) Plataforma Tecnológica (Software 1,5% vs. API SCFD)
                    </td>
                    <td className="py-2.5 px-4 bg-rose-50/30 dark:bg-rose-950/10 border-x border-slate-200 dark:border-zinc-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                      -${formatBs(softwareFee15Usd, 0)} USD
                    </td>
                    <td className="py-2.5 px-4 bg-emerald-50/30 dark:bg-emerald-950/10 font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      -${scfdApiFeeUsd} USD
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-800 dark:text-zinc-200">
                      (−) Operación Comercial ({digitalMarketingCallCenterPct}% IG/WA + Taquillas Híbridas)
                    </td>
                    <td className="py-2.5 px-4 bg-rose-50/30 dark:bg-rose-950/10 border-x border-slate-200 dark:border-zinc-800 font-bold text-slate-700 dark:text-zinc-300 tabular-nums">
                      -${formatBs(digitalOpexUsd, 0)} USD (100% Meta / Call Center)
                    </td>
                    <td className="py-2.5 px-4 bg-emerald-50/30 dark:bg-emerald-950/10 font-bold text-slate-700 dark:text-zinc-300 tabular-nums">
                      -${formatBs(digitalOpexUsd, 0)} USD (Incluye comisión Taquillas sin extra)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-600 dark:text-zinc-400">
                      IOBPAS (Aporte Social) • Alcaldías (IAE) • Red de Taquillas
                    </td>
                    <td className="py-2.5 px-4 bg-rose-50/30 dark:bg-rose-950/10 border-x border-slate-200 dark:border-zinc-800 font-bold text-rose-700 dark:text-rose-400">
                      $0 USD (CONALOT concentra 100%)
                    </td>
                    <td className="py-2.5 px-4 bg-emerald-50/30 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400">
                      Split SCFD (60% IOBPAS • 25% Alcaldías • Taquillas híbridas)
                    </td>
                  </tr>
                  <tr className="bg-slate-50 dark:bg-zinc-950 font-bold border-t-2 border-slate-200 dark:border-zinc-700">
                    <td className="py-3 px-4 font-sans text-slate-900 dark:text-white">
                      RESULTADO NETO OPERATIVO
                    </td>
                    <td className="py-3 px-4 bg-rose-100/70 dark:bg-rose-950/40 border-x border-slate-200 dark:border-zinc-800 text-rose-700 dark:text-rose-400 text-sm tabular-nums">
                      {formatSignedUsd(activeVigenteBalance)}
                    </td>
                    <td className="py-3 px-4 bg-emerald-100/70 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-sm tabular-nums">
                      {formatSignedUsd(activeReformaBalance)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "canal_digital" && (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1.5">
                <div className="flex items-center gap-2 text-purple-800 dark:text-purple-400 font-bold text-xs uppercase font-mono">
                  <Smartphone className="w-4 h-4" />
                  1. Captación Instagram
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400">
                  Publicidad y perfiles digitales atraen compradores sin taquillas físicas ni agencias.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase font-mono">
                  <MessageCircle className="w-4 h-4" />
                  2. Intermediación WhatsApp
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400">
                  Canal directo con el comprador; no existe Comercializadora Máster ni licencias municipales.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-1.5">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-bold text-xs uppercase font-mono">
                  <Headphones className="w-4 h-4" />
                  3. Call Center + API SCFD
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400">
                  Oficina interna valida pagos, asigna números y certifica cada boleto digital vía API SCFD.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2.5">
                <Landmark className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="text-slate-600 dark:text-zinc-400">
                  <strong className="text-rose-900 dark:text-rose-300 block mb-0.5">
                    Hoy: Control Exclusivo CONALOT (0 IOBPAS • 0 Alcaldías • 0 Taquillas)
                  </strong>
                  CONALOT cobra 7% anticipado sobre el tiraje facial completo + RUNLOT, dejando fuera del aporte social a las IOBPAS (Arts. 2 y 3 LNL) y fugando el 8% de captación a publicidad exterior (Meta/Instagram).
                </div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-slate-700 dark:text-zinc-300">
                  <strong className="text-emerald-900 dark:text-emerald-300 block mb-0.5">
                    Propuesta: Restitución IOBPAS + Canal Híbrido Taquillas SCFD
                  </strong>
                  Autorización vía IOBPAS (RIF Art. 30 Prov. 093), reparto equitativo SCFD (60% IOBPAS • 25% Alcaldías • 15% CONALOT), destrabe de 10% GGR + 16% IGF para SENIAT, e incorporación de Taquillas físicas sin sobrecosto para acelerar el cuórum del 70%.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
