"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  RaffleModalityId,
  RAFFLE_MODALITIES,
  RecordedRaffleTicket,
} from "@/types/simulator";
import {
  formatBs,
  formatIntBs,
  generateDeterministicSha256,
} from "@/lib/cryptoUtils";
import {
  ThermalTicketsRifas,
  RafflePlayItem,
} from "./ThermalTicketsRifas";
import {
  ArrowRight,
  Award,
  FileText,
  Headphones,
  Layers,
  MessageCircle,
  Printer,
  Scissors,
  Smartphone,
  Ticket,
  X,
} from "lucide-react";

interface Module1RifasPOSProps {
  onEmitRaffleTicket?: (ticket: RecordedRaffleTicket) => void;
  onClearRaffleTickets?: () => void;
  emittedRaffleTickets?: RecordedRaffleTicket[];
  onGoToCalculator?: () => void;
  onGoToIGF?: () => void;
}

const buildFullTirajePlaysList = (
  modalityId: RaffleModalityId,
  unitUsd: number,
  rate: number
): RafflePlayItem[] => {
  const is3 = modalityId === "rifa_triples_1000";
  const tag = is3 ? "Triple Táchira" : "Súper Gana";
  const unitBs = unitUsd * rate;

  if (is3) {
    return [
      { id: "ft-000", number: "000", option: `000 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
      { id: "ft-001", number: "001", option: `001 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
      { id: "ft-002", number: "002", option: `002 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
      { id: "ft-middle", number: "003-997", option: "SERIE 003 AL 997 (995 BOLETOS)", amountUsd: unitUsd * 995, amountBs: unitBs * 995, combinationsCount: 995, isFullTirajeSummary: true },
      { id: "ft-998", number: "998", option: `998 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
      { id: "ft-999", number: "999", option: `999 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
    ];
  }
  return [
    { id: "ft-0000", number: "0000", option: `0000 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
    { id: "ft-0001", number: "0001", option: `0001 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
    { id: "ft-0002", number: "0002", option: `0002 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
    { id: "ft-middle4", number: "0003-9997", option: "SERIE 0003 AL 9997 (9995 BOLETOS)", amountUsd: unitUsd * 9995, amountBs: unitBs * 9995, combinationsCount: 9995, isFullTirajeSummary: true },
    { id: "ft-9998", number: "9998", option: `9998 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
    { id: "ft-9999", number: "9999", option: `9999 ${tag}`, amountUsd: unitUsd, amountBs: unitBs, combinationsCount: 1 },
  ];
};

export const Module1RifasPOS: React.FC<Module1RifasPOSProps> = () => {
  const [activeRaffleId, setActiveRaffleId] =
    useState<RaffleModalityId>("rifa_triples_1000");

  // Perfil del Emisor Digital (Independientes) + Origen Sorteo + Tipo de Premio
  const [runlotActorType, setRunlotActorType] = useState<
    "ocasional" | "permanente"
  >("ocasional");
  const [drawOrigin, setDrawOrigin] = useState<"tachira" | "propio">("tachira");
  const [prizeKind, setPrizeKind] = useState<"especie" | "monetario_usd">(
    "especie"
  );
  const [showBothTickets, setShowBothTickets] = useState<boolean>(true);
  const [isPrizeModalOpen, setIsPrizeModalOpen] = useState<boolean>(false);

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

  // 1 solo tiraje por defecto para cada modalidad ($30 y $5 editables)
  const [unitPriceByModality, setUnitPriceByModality] = useState<
    Record<RaffleModalityId, number>
  >({
    rifa_triples_1000: 30,
    rifa_supergana_10000: 5,
  });

  const effectiveDrawOrigin: "tachira" | "propio" =
    runlotActorType === "permanente" ? drawOrigin : "tachira";

  const config = RAFFLE_MODALITIES[activeRaffleId];
  const is3Digits = activeRaffleId === "rifa_triples_1000";
  const currentUnitUsd = unitPriceByModality[activeRaffleId];

  const tripPlays = useMemo(
    () =>
      buildFullTirajePlaysList(
        "rifa_triples_1000",
        unitPriceByModality.rifa_triples_1000,
        bcvRate
      ),
    [unitPriceByModality.rifa_triples_1000, bcvRate]
  );

  const superPlays = useMemo(
    () =>
      buildFullTirajePlaysList(
        "rifa_supergana_10000",
        unitPriceByModality.rifa_supergana_10000,
        bcvRate
      ),
    [unitPriceByModality.rifa_supergana_10000, bcvRate]
  );

  const currentPlays = is3Digits ? tripPlays : superPlays;

  // Cálculos del tiraje activo
  const totalEmissionUsd = config.totalNumbers * currentUnitUsd;
  const totalEmissionBs = totalEmissionUsd * bcvRate;
  const mainPrizeUsd = totalEmissionUsd * (config.vehiclePrizePercentage / 100);
  const mainPrizeBs = mainPrizeUsd * bcvRate;
  const cashPrizeUsd = config.defaultCashPrizeUsd;
  const cashPrizeBs = cashPrizeUsd * bcvRate;
  const totalPrizesUsd = mainPrizeUsd + cashPrizeUsd;
  const totalPrizesBs = mainPrizeBs + cashPrizeBs;
  const totalIgf16Usd = totalPrizesUsd * 0.16;
  const totalIgf16Bs = totalPrizesBs * 0.16;

  const tripHash = useMemo(
    () =>
      generateDeterministicSha256(
        `RIFA-TRIPLES-1000-${unitPriceByModality.rifa_triples_1000}-${bcvRate}`
      ),
    [unitPriceByModality.rifa_triples_1000, bcvRate]
  );

  const superHash = useMemo(
    () =>
      generateDeterministicSha256(
        `RIFA-SUPERGANA-10000-${unitPriceByModality.rifa_supergana_10000}-${bcvRate}`
      ),
    [unitPriceByModality.rifa_supergana_10000, bcvRate]
  );

  return (
    <div className="space-y-5">
      {/* ====================================================================
          BARRA DE CONTEXTO EN 1 RENGLÓN (CERO PÁRRAFOS)
      ==================================================================== */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {/* Actor Independiente */}
          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => {
                setRunlotActorType("ocasional");
                setDrawOrigin("tachira");
              }}
              className={`px-3 py-1.5 rounded-md font-bold cursor-pointer transition-colors ${
                runlotActorType === "ocasional"
                  ? "bg-purple-600 text-white"
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Rifero Ocasional (Mayoría)
            </button>
            <button
              type="button"
              onClick={() => setRunlotActorType("permanente")}
              className={`px-3 py-1.5 rounded-md font-bold cursor-pointer transition-colors ${
                runlotActorType === "permanente"
                  ? "bg-purple-600 text-white"
                  : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Operador Permanente
            </button>
          </div>

          {/* Origen Sorteo */}
          {runlotActorType === "permanente" ? (
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-[11px]">
              <button
                type="button"
                onClick={() => setDrawOrigin("tachira")}
                className={`px-2.5 py-1.5 rounded-md font-bold cursor-pointer ${
                  drawOrigin === "tachira"
                    ? "bg-white dark:bg-zinc-800 text-purple-800 dark:text-purple-300 border border-slate-200 dark:border-zinc-700"
                    : "text-slate-600 dark:text-zinc-400"
                }`}
              >
                Lot. Táchira
              </button>
              <button
                type="button"
                onClick={() => setDrawOrigin("propio")}
                className={`px-2.5 py-1.5 rounded-md font-bold cursor-pointer ${
                  drawOrigin === "propio"
                    ? "bg-white dark:bg-zinc-800 text-purple-800 dark:text-purple-300 border border-slate-200 dark:border-zinc-700"
                    : "text-slate-600 dark:text-zinc-400"
                }`}
              >
                Sorteo Propio
              </button>
            </div>
          ) : (
            <span className="px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-[11px] font-bold text-amber-800 dark:text-amber-300">
              Sorteo fijo: Lot. Táchira
            </span>
          )}

          {/* Tipo Premio */}
          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-[11px]">
            <button
              type="button"
              onClick={() => setPrizeKind("especie")}
              className={`px-2.5 py-1.5 rounded-md font-bold cursor-pointer ${
                prizeKind === "especie"
                  ? "bg-white dark:bg-zinc-800 text-amber-800 dark:text-amber-300 border border-slate-200 dark:border-zinc-700"
                  : "text-slate-600 dark:text-zinc-400"
              }`}
            >
              Premio: Vehículo
            </button>
            <button
              type="button"
              onClick={() => setPrizeKind("monetario_usd")}
              className={`px-2.5 py-1.5 rounded-md font-bold cursor-pointer ${
                prizeKind === "monetario_usd"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 dark:text-zinc-400"
              }`}
            >
              Premio: Monetario $ USD
            </button>
          </div>
        </div>

        <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
          Hoy: Control CONALOT (0 IOBPAS / 0 Taquillas) → Reforma: Vía IOBPAS + SCFD
        </span>
      </div>

      {/* ====================================================================
          PANEL SUPERIOR LIMPIO DE 2 TARJETAS (MODALIDAD + FLUJO DIGITAL)
      ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Izquierda: Selector de Tiraje Precargado (1 por tipo) */}
        <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-bold uppercase text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-purple-700 dark:text-purple-400" />
              1. Tiraje Precargado Activo
            </span>
            <span className="text-[10.5px] text-slate-500 dark:text-zinc-400">
              1 tiraje por modalidad
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setActiveRaffleId("rifa_triples_1000")}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                activeRaffleId === "rifa_triples_1000"
                  ? "bg-purple-50/70 dark:bg-purple-950/30 border-purple-600 dark:border-purple-500"
                  : "bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 hover:border-slate-300"
              }`}
            >
              <div className="flex justify-between items-center font-mono text-[10.5px] mb-1">
                <span className="font-bold text-purple-800 dark:text-purple-400">3 CIFRAS</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  ${unitPriceByModality.rifa_triples_1000} USD
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Rifa Triples
              </div>
              <div className="text-[11px] font-mono text-slate-600 dark:text-zinc-400 mt-1">
                1.000 núm • Emisión ${(1000 * unitPriceByModality.rifa_triples_1000).toLocaleString()}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveRaffleId("rifa_supergana_10000")}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                activeRaffleId === "rifa_supergana_10000"
                  ? "bg-purple-50/70 dark:bg-purple-950/30 border-purple-600 dark:border-purple-500"
                  : "bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 hover:border-slate-300"
              }`}
            >
              <div className="flex justify-between items-center font-mono text-[10.5px] mb-1">
                <span className="font-bold text-purple-800 dark:text-purple-400">4 CIFRAS</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  ${unitPriceByModality.rifa_supergana_10000} USD
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Rifas 4 Cifras
              </div>
              <div className="text-[11px] font-mono text-slate-600 dark:text-zinc-400 mt-1">
                10.000 núm • Emisión ${(10000 * unitPriceByModality.rifa_supergana_10000).toLocaleString()}
              </div>
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-zinc-800 text-xs font-mono">
            <span className="text-slate-600 dark:text-zinc-400">
              Precio boleto ({is3Digits ? "1.000 núm" : "10.000 núm"}):
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-500">$</span>
              <input
                type="number"
                min={1}
                value={currentUnitUsd}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  setUnitPriceByModality((prev) => ({
                    ...prev,
                    [activeRaffleId]: val,
                  }));
                }}
                className="w-20 px-2 py-1 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-bold text-right tabular-nums"
              />
              <span className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">
                = Bs. {formatIntBs(currentUnitUsd * bcvRate)}
              </span>
            </div>
          </div>
        </div>

        {/* Derecha: Embudo Digital Real (IG -> WhatsApp -> Call Center / SCFD) + KPIs */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold uppercase text-slate-800 dark:text-zinc-200">
                2. Canal Digital Real de Emisión (Sin Taquillas Físicas)
              </span>
              <button
                type="button"
                onClick={() => setIsPrizeModalOpen(true)}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Ver Modelo 3 (16% IGF)</span>
              </button>
            </div>

            {/* 3 Estaciones Visuales del Embudo Digital */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 font-bold text-purple-800 dark:text-purple-400 text-[11px] font-mono">
                  <Smartphone className="w-3.5 h-3.5" />
                  1. Instagram
                </div>
                <div className="text-[10.5px] text-slate-600 dark:text-zinc-400 mt-0.5">
                  Captación digital del comprador
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400 text-[11px] font-mono">
                  <MessageCircle className="w-3.5 h-3.5" />
                  2. WhatsApp
                </div>
                <div className="text-[10.5px] text-slate-600 dark:text-zinc-400 mt-0.5">
                  Atención y pago directo
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-400 text-[11px] font-mono">
                  <Headphones className="w-3.5 h-3.5" />
                  3. Call Center / SCFD
                </div>
                <div className="text-[10.5px] text-slate-600 dark:text-zinc-400 mt-0.5">
                  Cierre y sello SHA-256
                </div>
              </div>
            </div>
          </div>

          {/* Barra Unificada de 4 KPIs con divisores finos */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-zinc-800 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs font-mono">
            <div className="p-2.5">
              <span className="text-[10px] text-slate-500 dark:text-zinc-400 block">Emisión Total</span>
              <strong className="text-slate-900 dark:text-zinc-100 tabular-nums">
                ${totalEmissionUsd.toLocaleString()}
              </strong>
              <span className="block text-[10px] text-slate-500 dark:text-zinc-400 tabular-nums">
                Bs. {formatIntBs(totalEmissionBs)}
              </span>
            </div>
            <div className="p-2.5">
              <span className="text-[10px] text-slate-500 dark:text-zinc-400 block">
                {prizeKind === "monetario_usd" ? "Premio USD (70%)" : "Vehículo (70%)"}
              </span>
              <strong className="text-slate-900 dark:text-zinc-100 tabular-nums">
                ${mainPrizeUsd.toLocaleString()}
              </strong>
              <span className="block text-[10px] text-slate-500 dark:text-zinc-400 tabular-nums">
                + ${cashPrizeUsd.toLocaleString()} metálico
              </span>
            </div>
            <div className="p-2.5">
              <span className="text-[10px] text-rose-700 dark:text-rose-400 font-bold block">16% IGF (Art. 18)</span>
              <strong className="text-rose-700 dark:text-rose-400 tabular-nums">
                -${totalIgf16Usd.toLocaleString()}
              </strong>
              <span className="block text-[10px] text-rose-700/80 dark:text-rose-400/80 tabular-nums">
                -Bs. {formatIntBs(totalIgf16Bs)}
              </span>
            </div>
            <div className="p-2.5">
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold block">GGR Real (100%)</span>
              <strong className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                ${(totalEmissionUsd - totalPrizesUsd).toLocaleString()}
              </strong>
              <span className="block text-[10px] text-slate-500 dark:text-zinc-400">
                Base CIAT
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          CONTRASTE LADO A LADO DE COMPROBANTES 80 MM (1 PAR ACTIVO POR DEFECTO)
      ==================================================================== */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-zinc-800">
          <div>
            <div className="text-[11px] font-mono font-bold uppercase text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5" />
              {showBothTickets
                ? "Contraste Comprobante 80 mm — Rifa de Triples (1.000 Números • 000 al 999)"
                : `Contraste Comprobante 80 mm — ${
                    is3Digits
                      ? "Rifa de Triples (1.000 Números • 000 al 999)"
                      : "Rifas 4 Cifras (10.000 Números • 0000 al 9999)"
                  }`}
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
              Esquema Rígido Vigente vs. Comprobante Digital Homologado SCFD
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowBothTickets(!showBothTickets)}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700 text-xs font-mono font-semibold text-slate-700 dark:text-zinc-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>
              {showBothTickets
                ? "Ver solo rifa activa (2 tickets)"
                : "Mostrar ambas rifas (4 tickets)"}
            </span>
          </button>
        </div>

        {showBothTickets ? (
          <div className="space-y-10">
            <ThermalTicketsRifas
              modality={RAFFLE_MODALITIES.rifa_triples_1000}
              plays={tripPlays}
              ticketNumber="TIRAJE-000001"
              series="A"
              dateTimeStr="15/12/2026 14:30:00"
              bcvRate={bcvRate}
              ticketPriceUsd={unitPriceByModality.rifa_triples_1000}
              sha256Hash={tripHash}
              runlotActorType={runlotActorType}
              drawOrigin={effectiveDrawOrigin}
              prizeKind={prizeKind}
            />
            <div className="pt-4 border-t-2 border-dashed border-slate-300 dark:border-zinc-800 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-zinc-800">
                <div>
                  <div className="text-[11px] font-mono font-bold uppercase text-purple-700 dark:text-purple-400 flex items-center gap-1.5">
                    <Scissors className="w-3.5 h-3.5" />
                    Contraste Comprobante 80 mm — Rifas 4 Cifras (10.000 Números • 0000 al 9999)
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                    Esquema Rígido Vigente vs. Comprobante Digital Homologado SCFD (4 Cifras)
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  10.000 boletos × ${unitPriceByModality.rifa_supergana_10000} USD
                </span>
              </div>
              <ThermalTicketsRifas
                modality={RAFFLE_MODALITIES.rifa_supergana_10000}
                plays={superPlays}
                ticketNumber="TIRAJE-000002"
                series="A"
                dateTimeStr="15/12/2026 14:30:00"
                bcvRate={bcvRate}
                ticketPriceUsd={unitPriceByModality.rifa_supergana_10000}
                sha256Hash={superHash}
                runlotActorType={runlotActorType}
                drawOrigin={effectiveDrawOrigin}
                prizeKind={prizeKind}
              />
            </div>
          </div>
        ) : (
          <ThermalTicketsRifas
            modality={config}
            plays={currentPlays}
            ticketNumber={is3Digits ? "TIRAJE-000001" : "TIRAJE-000002"}
            series="A"
            dateTimeStr="15/12/2026 14:30:00"
            bcvRate={bcvRate}
            ticketPriceUsd={currentUnitUsd}
            sha256Hash={is3Digits ? tripHash : superHash}
            runlotActorType={runlotActorType}
            drawOrigin={effectiveDrawOrigin}
            prizeKind={prizeKind}
          />
        )}
      </div>

      {/* ====================================================================
          MODAL COMPROBANTE MODELO 3 SENIAT (16% IGF)
      ==================================================================== */}
      {isPrizeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl max-w-lg w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-slate-900 dark:text-zinc-100 font-bold text-sm font-mono">
                <FileText className="w-4 h-4 text-purple-800 dark:text-purple-400" />
                <span>Comprobante Modelo 3 SENIAT (16% IGF)</span>
              </div>
              <button
                type="button"
                onClick={() => setIsPrizeModalOpen(false)}
                className="text-slate-500 hover:text-slate-900 dark:hover:text-zinc-200 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white text-slate-950 font-mono p-4 rounded-lg text-[11px] leading-relaxed space-y-2 border border-slate-200">
              <div className="text-center font-bold text-xs border-b border-slate-200 pb-1">
                SENIAT • COMPROBANTE DE RETENCIÓN MODELO 3
                <div className="text-[9.5px] font-bold text-purple-900">
                  ART. 18 PROVIDENCIA SNAT/2026/00093 • CONCEPTO 077
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] border-b border-slate-200 pb-2">
                <div>
                  <strong>Agente de Retención:</strong>
                  <div>
                    {runlotActorType === "permanente"
                      ? "OPERADOR DE RIFAS PERMANENTE"
                      : "RIFERO OCASIONAL"}
                  </div>
                </div>
                <div>
                  <strong>Canal Digital:</strong>
                  <div>Call Center (IG + WhatsApp)</div>
                </div>
              </div>
              <div className="space-y-1 text-[10.5px]">
                <div className="flex justify-between">
                  <span>Sorteo:</span>
                  <span>
                    {effectiveDrawOrigin === "propio"
                      ? "Sorteo Propio Homologado"
                      : config.lotteryDrawReference}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>
                    {prizeKind === "monetario_usd"
                      ? "Premio Principal Monetario ($ USD):"
                      : `Premio Especie (${config.vehicleName}):`}
                  </span>
                  <strong>${mainPrizeUsd.toLocaleString()} USD</strong>
                </div>
                <div className="flex justify-between">
                  <span>Premio Secundario Metálico:</span>
                  <strong>${cashPrizeUsd.toLocaleString()} USD</strong>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1 text-rose-700 font-bold">
                  <span>Retención 16% IGF (Tasa BCV Bs. {formatBs(bcvRate, 2)}):</span>
                  <span>
                    -${totalIgf16Usd.toLocaleString()} USD (-Bs. {formatIntBs(totalIgf16Bs)})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsPrizeModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 font-mono text-xs font-bold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
