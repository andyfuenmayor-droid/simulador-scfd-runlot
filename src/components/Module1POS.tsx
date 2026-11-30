"use client";

import React, { useState } from "react";
import {
  BetPlay,
  GameModalityConfig,
  GameModalityId,
} from "@/types/simulator";
import { ThermalTickets } from "./ThermalTickets";
import { PrizeWithholdingModal } from "./PrizeWithholdingModal";
import {
  buildFullTirajePlays,
  buildSCFDPayload,
  formatBs,
  formatIntBs,
  getTotalCombinationsCount,
  isPlaysFullTiraje,
} from "@/lib/cryptoUtils";
import {
  Award,
  Coins,
  Dices,
  Layers,
  Printer,
  RefreshCw,
  Scissors,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";

interface Module1POSProps {
  modalities: Record<GameModalityId, GameModalityConfig>;
  activeModalityId: GameModalityId;
  onSelectModality: (id: GameModalityId) => void;
  plays: BetPlay[];
  playsByModality?: Record<GameModalityId, BetPlay[]>;
  onUpdatePlaysByModality?: (
    modalityId: GameModalityId,
    plays: BetPlay[]
  ) => void;
  timestampMs?: number;
  onUpdatePlays: (plays: BetPlay[]) => void;
  ticketNumber: string;
  drawNumber: string;
  dateTimeStr: string;
  sha256Hash: string;
  onEmitNewTicket: () => void;
  emittedTicketsCount: number;
  totalEmittedBs: number;
  onEmitWithholdingToSCFD?: (data: {
    winnerId: string;
    winningPlay: BetPlay;
    grossPrize: number;
    igfWithheld: number;
    netPaid: number;
    certificateHash: string;
  }) => void;
}

export const Module1POS: React.FC<Module1POSProps> = ({
  modalities,
  activeModalityId,
  onSelectModality,
  plays,
  playsByModality,
  onUpdatePlaysByModality,
  timestampMs,
  onUpdatePlays,
  ticketNumber,
  drawNumber,
  dateTimeStr,
  sha256Hash,
  onEmitNewTicket,
  emittedTicketsCount,
  totalEmittedBs,
  onEmitWithholdingToSCFD,
}) => {
  const modality = modalities[activeModalityId];
  const [tirajeUnitBet, setTirajeUnitBet] = useState<number>(1000);
  const [forceShowBoth, setForceShowBoth] = useState<boolean>(false);
  const [isPrizeModalOpen, setIsPrizeModalOpen] = useState<boolean>(false);

  // Jugadas activas por modalidad para permitir visualizar ambos tickets separados si existen jugadas en ambos
  const animalitosPlays =
    playsByModality?.animalitos && playsByModality.animalitos.length > 0
      ? playsByModality.animalitos
      : activeModalityId === "animalitos"
      ? plays
      : [];

  const triplesPlays =
    playsByModality?.triples && playsByModality.triples.length > 0
      ? playsByModality.triples
      : activeModalityId === "triples"
      ? plays
      : [];

  const hasAnimalitosPlays = animalitosPlays.length > 0;
  const hasTriplesPlays = triplesPlays.length > 0;
  const showBoth = (hasAnimalitosPlays && hasTriplesPlays) || forceShowBoth;

  // Secuencia e identificación SCFD para tickets separados e independientes
  const triplesTicketNumber =
    activeModalityId === "triples" ? ticketNumber : "00012345";
  const animalitosTicketNumber =
    activeModalityId === "animalitos" ? ticketNumber : "00012346";

  const animalitosPayload = buildSCFDPayload({
    ticketNumber: animalitosTicketNumber,
    drawNumber,
    modality: "animalitos",
    modalityName: modalities.animalitos.name,
    multiplier: modalities.animalitos.multiplier,
    plays: animalitosPlays,
    timestampMs: timestampMs || Date.now(),
  });
  const animalitosHash = String(
    animalitosPayload.hmac_sha256_signature || sha256Hash
  );

  const triplesPayload = buildSCFDPayload({
    ticketNumber: triplesTicketNumber,
    drawNumber,
    modality: "triples",
    modalityName: modalities.triples.name,
    multiplier: modalities.triples.multiplier,
    plays: triplesPlays,
    timestampMs: (timestampMs || Date.now()) + 1500,
  });
  const triplesHash = String(
    triplesPayload.hmac_sha256_signature || sha256Hash
  );

  // Cálculos matemáticos rigurosos para Animalitos (38 figuras)
  const animalitosFacial = animalitosPlays.reduce(
    (acc, p) => acc + (Number(p.amount) || 0),
    0
  );
  const animalitosFullTiraje = isPlaysFullTiraje("animalitos", animalitosPlays);
  const animalitosComb = getTotalCombinationsCount(animalitosPlays);
  const animalitosUnitBet =
    animalitosComb > 0
      ? animalitosFacial / animalitosComb
      : Number(animalitosPlays[0]?.amount) || 0;
  const animalitosGrossPrize = animalitosFullTiraje
    ? animalitosUnitBet * modalities.animalitos.multiplier
    : animalitosPlays.reduce(
        (acc, p) =>
          acc + (Number(p.amount) || 0) * modalities.animalitos.multiplier,
        0
      );
  const animalitosIgf16 = animalitosGrossPrize * 0.16;
  const animalitosNetPrize = animalitosGrossPrize - animalitosIgf16;

  // Cálculos matemáticos rigurosos para Triples (1.000 comb.)
  const triplesFacial = triplesPlays.reduce(
    (acc, p) => acc + (Number(p.amount) || 0),
    0
  );
  const triplesFullTiraje = isPlaysFullTiraje("triples", triplesPlays);
  const triplesComb = getTotalCombinationsCount(triplesPlays);
  const triplesUnitBet =
    triplesComb > 0
      ? triplesFacial / triplesComb
      : Number(triplesPlays[0]?.amount) || 0;
  const triplesGrossPrize = triplesFullTiraje
    ? triplesUnitBet * modalities.triples.multiplier
    : triplesPlays.reduce(
        (acc, p) =>
          acc + (Number(p.amount) || 0) * modalities.triples.multiplier,
        0
      );
  const triplesIgf16 = triplesGrossPrize * 0.16;
  const triplesNetPrize = triplesGrossPrize - triplesIgf16;

  // TOTALES COMBINADOS (AMBAS COMPRAS POR DEFECTO EN TAQUILLA):
  const combinedTotalFacial = animalitosFacial + triplesFacial;
  const combinedGrossPrize = animalitosGrossPrize + triplesGrossPrize;
  const combinedIgf16 = animalitosIgf16 + triplesIgf16;
  const combinedNetPrize = animalitosNetPrize + triplesNetPrize;

  const fullTirajeActive =
    activeModalityId === "triples" ? triplesFullTiraje : animalitosFullTiraje;

  const handleModalitySwitch = (id: GameModalityId) => {
    onSelectModality(id);
  };

  const handleAmountChange = (id: string, value: number) => {
    const safeVal = Math.max(1, Math.min(100000000, value || 0));
    const updated = plays.map((p) =>
      p.id === id ? { ...p, amount: safeVal } : p
    );
    if (onUpdatePlaysByModality) {
      onUpdatePlaysByModality(activeModalityId, updated);
    }
    onUpdatePlays(updated);
  };

  const handleOptionChange = (id: string, optionText: string) => {
    const updated = plays.map((p) =>
      p.id === id ? { ...p, option: optionText } : p
    );
    if (onUpdatePlaysByModality) {
      onUpdatePlaysByModality(activeModalityId, updated);
    }
    onUpdatePlays(updated);
  };

  const handleRemovePlay = (id: string) => {
    const updated = plays.filter((p) => p.id !== id);
    if (onUpdatePlaysByModality) {
      onUpdatePlaysByModality(activeModalityId, updated);
    }
    onUpdatePlays(updated);
  };

  const handleClearAllPlays = () => {
    if (onUpdatePlaysByModality) {
      onUpdatePlaysByModality(activeModalityId, []);
    }
    onUpdatePlays([]);
  };

  const handleResetDefaults = () => {
    const resetPlays = modality.defaultPlays.map((p) => ({
      ...p,
      id: `${p.id}-${Date.now()}`,
    }));
    if (onUpdatePlaysByModality) {
      onUpdatePlaysByModality(activeModalityId, resetPlays);
    }
    onUpdatePlays(resetPlays);
  };

  const handleLoadFullTiraje = (customUnitBet?: number) => {
    const unitAmt = Math.max(1, customUnitBet ?? tirajeUnitBet);
    if (customUnitBet !== undefined) {
      setTirajeUnitBet(customUnitBet);
    }
    const fullPlays = buildFullTirajePlays(activeModalityId, unitAmt);
    if (onUpdatePlaysByModality) {
      onUpdatePlaysByModality(activeModalityId, fullPlays);
    }
    onUpdatePlays(fullPlays);
  };

  const totalFacial = plays.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
  const totalComb = getTotalCombinationsCount(plays);
  const effectiveUnitBet =
    totalComb > 0 ? totalFacial / totalComb : Number(plays[0]?.amount) || 0;

  const displayGrossPrize = fullTirajeActive
    ? effectiveUnitBet * modality.multiplier
    : plays.reduce(
        (acc, p) => acc + (Number(p.amount) || 0) * modality.multiplier,
        0
      );
  const totalIgf16 = displayGrossPrize * 0.16;
  const totalNetPrize = displayGrossPrize - totalIgf16;

  return (
    <div className="space-y-8">
      {/* ====================================================================
          BARRA SUPERIOR: SELECTOR DE MODALIDAD + TERMINAL POS INTERACTIVO
      ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Selector de Modalidad de Juego (Sincronización Dinámica Total) */}
        <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col justify-between shadow-xs transition-colors">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 font-mono">
                <Sparkles className="w-4 h-4 text-blue-900 dark:text-blue-400" strokeWidth={1.75} />
                1. Selector de Modalidad de Juego
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 font-medium">
                  Sincronización Total
                </span>
              </div>
            </div>

            <div id="tour-pos-modalities" className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {/* Opción A: Animalitos */}
              <button
                type="button"
                onClick={() => handleModalitySwitch("animalitos")}
                className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden cursor-pointer ${
                  activeModalityId === "animalitos"
                    ? "bg-blue-50/70 border-blue-900 text-slate-900 dark:bg-blue-950/30 dark:border-blue-500 dark:text-zinc-100 shadow-xs ring-1 ring-blue-900 dark:ring-blue-500"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Opción A
                  </span>
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-zinc-700 font-mono">
                    30x
                  </span>
                </div>
                <div className="font-bold text-sm leading-snug mb-1">
                  Sorteos de Figuras &ldquo;Animalitos&rdquo;
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400 space-y-0.5">
                  <div>• Tiraje: <strong>38 figuras (01 al 38)</strong></div>
                  <div>• Premio: <strong>30x</strong> la apuesta</div>
                  <div>• Payout matemático: <strong>78,95%</strong></div>
                </div>
              </button>

              {/* Opción B: Triples y Terminales */}
              <button
                type="button"
                onClick={() => handleModalitySwitch("triples")}
                className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden cursor-pointer ${
                  activeModalityId === "triples"
                    ? "bg-blue-50/70 border-blue-900 text-slate-900 dark:bg-blue-950/30 dark:border-blue-500 dark:text-zinc-100 shadow-xs ring-1 ring-blue-900 dark:ring-blue-500"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-zinc-950 dark:border-zinc-800 dark:text-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Opción B
                  </span>
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-zinc-700 font-mono">
                    600x
                  </span>
                </div>
                <div className="font-bold text-sm leading-snug mb-1">
                  Triples y Terminales Tradicionales
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400 space-y-0.5">
                  <div>• Tiraje: <strong>1.000 comb. (000 al 999)</strong></div>
                  <div>• Premio: <strong>600x</strong> la apuesta</div>
                  <div>• Payout estándar: <strong>60%</strong></div>
                </div>
              </button>
            </div>

            {/* Resumen de Parámetros Activos: Barra unificada con divisores finos */}
            <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-zinc-800 p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-center">
              <div>
                <div className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-semibold tracking-wider">
                  Multiplicador
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-zinc-50 font-mono tabular-nums">
                  {modality.multiplier}x
                </div>
              </div>
              <div className="px-1">
                <div className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-semibold tracking-wider">
                  Payout / Tiraje
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-zinc-50 font-mono tabular-nums">
                  {modality.standardPayoutPct}% ({modality.tirajeTotalOptions})
                </div>
              </div>
              <div className="px-1">
                <div className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-semibold tracking-wider">
                  Retención IGF
                </div>
                <div className="text-base font-extrabold text-rose-700 dark:text-rose-400 font-mono tabular-nums">
                  16% (Art. 18)
                </div>
              </div>
            </div>

            {/* ==============================================================
                GENERADOR DE TIRAJE COMPLETO DEL SORTEO (01-38 / 000-999)
            ============================================================== */}
            <div id="tour-pos-tiraje" className="mt-4 p-3.5 rounded-xl bg-slate-50/70 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-900 dark:text-blue-400" strokeWidth={1.75} />
                  Simular Tiraje Completo ({modality.tirajeRangeLabel})
                </span>
                {fullTirajeActive && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60">
                    TIRAJE ACTIVO
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 flex-1 min-w-[140px]">
                  <span className="text-[11px] text-slate-600 dark:text-zinc-400 font-mono font-semibold">
                    Apuesta c/u Bs.:
                  </span>
                  <input
                    type="number"
                    min={1}
                    step={100}
                    value={tirajeUnitBet}
                    onChange={(e) =>
                      setTirajeUnitBet(
                        Math.max(1, parseFloat(e.target.value) || 0)
                      )
                    }
                    className="w-24 px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-50 font-mono text-xs font-bold shadow-xs tabular-nums focus:outline-none focus:border-blue-900"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleLoadFullTiraje()}
                  className="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer font-mono"
                >
                  Cargar {modality.tirajeTotalOptions} Opciones
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] font-mono text-slate-600 dark:text-zinc-400">
                <span>
                  Venta Tiraje: Bs.{" "}
                  <strong className="text-slate-900 dark:text-zinc-100 font-bold tabular-nums">
                    {formatBs(
                      tirajeUnitBet * modality.tirajeTotalOptions,
                      0
                    )}
                  </strong>
                </span>
                <span>
                  1 Ganador ({modality.multiplier}x): Bs.{" "}
                  <strong className="text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
                    {formatBs(tirajeUnitBet * modality.multiplier, 0)}
                  </strong>
                </span>
              </div>
            </div>

            {/* MÓDULO DE LIQUIDACIÓN Y RETENCIÓN DE PREMIOS EN TAQUILLA (ART. 18 — MODELO 3) */}
            <div className="mt-4 p-4 rounded-xl bg-slate-50/70 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-700 dark:text-emerald-400" strokeWidth={1.75} />
                  Módulo de Liquidación y Retención IGF (Art. 18)
                </span>
                <span className="text-[11px] font-mono font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 shadow-xs">
                  Modelo 3 • 16% IGF
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                  <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400">
                    Premios Acertados (2 Sorteos):
                  </div>
                  <div className="font-bold text-slate-900 dark:text-zinc-50 text-sm mt-0.5 tabular-nums">
                    Bs. {formatIntBs(combinedGrossPrize)}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium mt-0.5">
                    600k (Trip) + 30k (Anim)
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-rose-50/60 dark:bg-zinc-900 border border-rose-200 dark:border-zinc-800">
                  <div className="text-[10px] uppercase font-extrabold text-rose-800 dark:text-rose-400">
                    Retención 16% IGF (Art. 18):
                  </div>
                  <div className="font-bold text-rose-700 dark:text-rose-400 text-sm mt-0.5 tabular-nums">
                    -Bs. {formatIntBs(combinedIgf16)}
                  </div>
                  <div className="text-[10px] text-rose-800 dark:text-rose-400/80 font-medium mt-0.5">
                    -96k (Trip) • -4.8k (Anim)
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPrizeModalOpen(true)}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer font-mono"
              >
                <Award className="w-4 h-4 text-emerald-100" strokeWidth={1.75} />
                <span>Pagar Premio / Liquidar Retención IGF (Art. 18)</span>
              </button>
            </div>
          </div>

          {/* Acciones Ejecutivas: Emitir Ticket a SCFD */}
          <div className="pt-4 mt-4 border-t border-slate-200 dark:border-zinc-800 space-y-2.5">
            <button
              id="tour-pos-emit-btn"
              type="button"
              onClick={onEmitNewTicket}
              className="w-full py-3 px-4 rounded-xl bg-blue-900 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer font-mono"
            >
              <Printer className="w-4 h-4" strokeWidth={1.75} />
              {fullTirajeActive
                ? `Emitir Tiraje #${ticketNumber} a SCFD`
                : `Emitir Ticket #${ticketNumber} a SCFD`}
            </button>
            <div className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-500 dark:text-zinc-400">
                Tickets / Tirajes Emitidos en Caja:
              </span>
              <span className="font-bold text-slate-900 dark:text-zinc-50 tabular-nums">
                {emittedTicketsCount}{" "}
                {emittedTicketsCount === 1 ? "Emitido" : "Emitidos"} (Bs.{" "}
                {formatBs(totalEmittedBs, 2)})
              </span>
            </div>
          </div>
        </div>

        {/* Panel Derecho: Editor en Vivo de Jugadas de la Taquilla POS */}
        <div
          id="tour-pos-capture"
          className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-slate-700 dark:text-zinc-300" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                  2. Captura de Jugadas en Taquilla POS ({totalComb}{" "}
                  {totalComb === 1 ? "Opción" : "Opciones"} Activas)
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="text-xs font-medium text-slate-700 dark:text-zinc-200 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700 transition-colors shadow-sm cursor-pointer"
                  title="Cargar las 2 jugadas de ejemplo por defecto de esta modalidad"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
                  Jugadas Ejemplo
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadFullTiraje()}
                  className="text-xs font-medium text-blue-900 dark:text-blue-300 hover:text-blue-950 dark:hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800 transition-colors shadow-sm cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                  Tiraje Completo ({modality.tirajeTotalOptions})
                </button>
                {plays.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllPlays}
                    className="text-xs text-slate-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-slate-200 dark:border-zinc-700 transition-colors cursor-pointer"
                    title="Vaciar jugadas en pantalla"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Vaciar
                  </button>
                )}
              </div>
            </div>

            {/* Lista de Jugadas Activas */}
            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1 mb-4">
              {plays.length === 0 ? (
                <div className="p-6 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-dashed border-slate-200 dark:border-zinc-800 text-center space-y-2">
                  <div className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                    Sin jugadas por defecto en taquilla (Bs. 0,00)
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Pulse el botón <strong className="text-blue-900 dark:text-blue-400">Tiraje Completo ({modality.tirajeTotalOptions})</strong> o <strong className="text-slate-800 dark:text-zinc-200">Jugadas Ejemplo</strong> arriba para cargar las opciones del sorteo.
                  </p>
                </div>
              ) : (
                plays.map((play, idx) => {
                  const combCount = play.combinationsCount || 1;
                  const unitBet =
                    combCount > 0
                      ? (Number(play.amount) || 0) / combCount
                      : Number(play.amount) || 0;
                  const gross = unitBet * modality.multiplier;
                  const igf = gross * 0.16;
                  const net = gross - igf;
                  return (
                    <div
                      key={play.id}
                      className={`grid grid-cols-12 gap-2 items-center p-2.5 rounded-lg border ${
                        play.isFullTirajeSummary
                          ? "bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50"
                          : "bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800"
                      }`}
                    >
                      <div className="col-span-1 text-center font-mono text-xs text-slate-500 dark:text-zinc-400 font-bold">
                        #{idx + 1}
                      </div>
                      <div className="col-span-4 sm:col-span-3">
                        <input
                          type="text"
                          value={play.option}
                          readOnly={Boolean(play.isFullTirajeSummary)}
                          onChange={(e) =>
                            handleOptionChange(play.id, e.target.value)
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-mono text-xs font-bold focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <div className="col-span-3 sm:col-span-3 flex items-center gap-1">
                        <span className="text-xs text-slate-500 dark:text-zinc-400 font-mono">Bs.</span>
                        <input
                          type="number"
                          min={1}
                          step={10}
                          value={play.amount}
                          onChange={(e) =>
                            handleAmountChange(
                              play.id,
                              parseFloat(e.target.value)
                            )
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-mono text-xs font-bold focus:outline-none focus:border-slate-500"
                        />
                      </div>
                      <div className="hidden sm:block sm:col-span-4 text-right font-mono text-[11px]">
                        <div className="text-slate-600 dark:text-zinc-400">
                          Premio 1 Ganador: <strong className="text-slate-900 dark:text-zinc-100">{formatIntBs(gross)}</strong> |{" "}
                          <span className="text-rose-700 dark:text-rose-400 font-bold">-{formatIntBs(igf)}</span>
                        </div>
                        <div className="text-emerald-700 dark:text-emerald-400 font-bold">
                          Neto: Bs. {formatIntBs(net)}
                        </div>
                      </div>
                      <div className="col-span-4 sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemovePlay(play.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          title="Eliminar jugada"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* ==============================================================
                SUB-TOTAL DE LA MODALIDAD ACTIVA EN PANTALLA (AQUÍ SUB TOTAL)
            ============================================================== */}
            <div className="mt-3 p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs flex items-center justify-center">
                  {activeModalityId === "triples" ? (
                    <Dices className="w-4 h-4 text-blue-900 dark:text-blue-400" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-blue-900 dark:text-blue-400" />
                  )}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-zinc-100 uppercase tracking-wider text-xs">
                      Sub-Total {modality.shortName}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-medium">
                      {totalComb} {totalComb === 1 ? "Opción" : "Opciones"} en Pantalla
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-zinc-400 font-normal mt-0.5">
                    1 Ganador ({modality.multiplier}x):{" "}
                    <strong className="text-slate-900 dark:text-zinc-100 font-bold tabular-nums">
                      Bs. {formatIntBs(displayGrossPrize)}
                    </strong>{" "}
                    • Retención IGF:{" "}
                    <strong className="text-rose-700 dark:text-rose-400 font-bold tabular-nums">
                      -{formatIntBs(totalIgf16)}
                    </strong>{" "}
                    • Neto:{" "}
                    <strong className="text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
                      Bs. {formatIntBs(totalNetPrize)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200 dark:border-zinc-800">
                <div className="text-[10px] uppercase text-slate-500 dark:text-zinc-400 font-bold tracking-wider">
                  Sub-Total Captado:
                </div>
                <div className="font-mono font-bold text-lg text-slate-900 dark:text-zinc-100 tabular-nums">
                  Bs. {formatBs(totalFacial, 2)}
                </div>
              </div>
            </div>
          </div>

          {/* Barra Resumen de Liquidación en Tiempo Real (Total Captado de Ambas Compras) */}
          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-zinc-800">
            <div className="text-[10.5px] font-mono text-slate-500 dark:text-zinc-400 uppercase font-bold tracking-wider mb-2 flex flex-wrap items-center justify-between gap-1">
              <span>Total Consolidado en Caja (Ambas Compras • 1.038 Opciones)</span>
              <span className="text-slate-700 dark:text-zinc-300 font-medium">
                Triples: Bs. 1.000.000 + Animalitos: Bs. 38.000
              </span>
            </div>
            <div
              id="tour-pos-summary"
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs"
            >
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 uppercase font-bold tracking-wider">
                  Total Captado (Ambas)
                </div>
                <div className="font-mono font-bold text-base text-slate-900 dark:text-zinc-100 mt-0.5 tabular-nums">
                  Bs. {formatBs(combinedTotalFacial, 2)}
                </div>
                <div className="text-[9.5px] text-slate-500 dark:text-zinc-400 font-mono mt-0.5">
                  Triples: 1M + Anim: 38k
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 uppercase font-bold tracking-wider">
                  Premios Ganadores (600x + 30x)
                </div>
                <div className="font-mono font-bold text-base text-slate-900 dark:text-zinc-100 mt-0.5 tabular-nums">
                  Bs. {formatIntBs(combinedGrossPrize)}
                </div>
                <div className="text-[9.5px] text-slate-500 dark:text-zinc-400 font-mono mt-0.5">
                  Bs. 600.000 + Bs. 30.000
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 uppercase font-bold tracking-wider">
                  Retención IGF (16% Art. 18)
                </div>
                <div className="font-mono font-bold text-base text-rose-700 dark:text-rose-400 mt-0.5 tabular-nums">
                  -Bs. {formatIntBs(combinedIgf16)}
                </div>
                <div className="text-[9.5px] text-rose-700/80 dark:text-rose-400/80 font-mono mt-0.5">
                  -Bs. 96.000 + -Bs. 4.800
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 uppercase font-bold tracking-wider">
                  Neto a Pagar Ganadores
                </div>
                <div className="font-mono font-bold text-base text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                  Bs. {formatIntBs(combinedNetPrize)}
                </div>
                <div className="text-[9.5px] text-emerald-700/80 dark:text-emerald-400/80 font-mono mt-0.5">
                  Bs. 504.000 + Bs. 25.200
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          VISTA COMPARATIVA LADO A LADO DE TICKETS DE 80 MM (MODELO 1 vs MODELO 2)
      ==================================================================== */}
      <div id="tour-pos-tickets" className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-1">
              <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
              Contraste Técnico Físico en Papel Térmico de 80 mm (Ancho 48 Columnas)
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
              Comparativa en Vivo: Factura Rígida (Art. 30.2) vs. Ticket Simplificado Cuenta de Terceros (Arts. 32-33)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setForceShowBoth(!forceShowBoth)}
              className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                showBoth
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-300 border-blue-200 dark:border-blue-800"
                  : "bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-zinc-700 hover:bg-slate-200 dark:hover:bg-zinc-700"
              }`}
              title="Alternar entre ver ambos tickets (Triples y Animalitos) o solo el activo"
            >
              <Layers className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
              {showBoth ? "Mostrando Ambos Tickets (Separados)" : "Ver Ambos Tickets (Triples + Animalitos)"}
            </button>
            <button
              type="button"
              onClick={() => setIsPrizeModalOpen(true)}
              className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer font-mono"
            >
              <Award className="w-4 h-4 text-slate-600 dark:text-zinc-400" />
              <span>Abrir Modelo 3: Comprobante (Art. 18)</span>
            </button>
          </div>
        </div>

        {showBoth ? (
          <div className="space-y-12">
            {/* TICKET 1: TRIPLES Y TERMINALES TRADICIONALES */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs flex items-center justify-center">
                    <Dices className="w-4 h-4 text-slate-700 dark:text-zinc-300" />
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                      Ticket de Triples y Terminales Tradicionales
                      {activeModalityId === "triples" ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-800">
                          En Edición Activa
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 font-medium border border-slate-300 dark:border-zinc-700">
                          Cargado en Taquilla
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Sorteo #{drawNumber} • Modalidad: 3 Cifras (Multiplicador {modalities.triples.multiplier}x / Payout {modalities.triples.standardPayoutPct}%)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 dark:text-zinc-400 uppercase block font-medium">Total Facial Apostado:</span>
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-zinc-100 tabular-nums">
                      Bs. {formatBs(triplesPlays.reduce((a, b) => a + (Number(b.amount) || 0), 0), 2)}
                    </span>
                  </div>
                  {activeModalityId !== "triples" && (
                    <button
                      type="button"
                      onClick={() => onSelectModality("triples")}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-medium transition-colors border border-slate-200 dark:border-zinc-700 cursor-pointer"
                    >
                      Editar en Taquilla
                    </button>
                  )}
                </div>
              </div>

              <ThermalTickets
                modality={modalities.triples}
                plays={triplesPlays}
                ticketNumber={triplesTicketNumber}
                drawNumber={drawNumber}
                dateTimeStr={dateTimeStr}
                sha256Hash={triplesHash}
              />
            </div>

            {/* SEPARADOR VISUAL DE CORTE DE ROLLO TÉRMICO */}
            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t-2 border-dashed border-slate-300 dark:border-zinc-800"></div>
              <span className="flex-shrink mx-4 font-mono text-xs text-slate-600 dark:text-zinc-400 bg-white dark:bg-zinc-900 px-4 py-1.5 rounded-full border border-slate-200 dark:border-zinc-800 flex items-center gap-2 shadow-xs">
                <Scissors className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
                <span className="font-semibold text-slate-700 dark:text-zinc-300">Línea de Separación e Impresión Térmica Independiente (80 mm)</span>
                <Scissors className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
              </span>
              <div className="flex-grow border-t-2 border-dashed border-slate-300 dark:border-zinc-800"></div>
            </div>

            {/* TICKET 2: SORTEOS DE FIGURAS ANIMALITOS */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-slate-700 dark:text-zinc-300" />
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                      Ticket de Sorteos de Figuras &ldquo;Animalitos&rdquo;
                      {activeModalityId === "animalitos" ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-800">
                          En Edición Activa
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 font-medium border border-slate-300 dark:border-zinc-700">
                          Cargado en Taquilla
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Sorteo #{drawNumber} • Modalidad: 38 Figuras (Multiplicador {modalities.animalitos.multiplier}x / Payout {modalities.animalitos.standardPayoutPct}%)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 dark:text-zinc-400 uppercase block font-medium">Total Facial Apostado:</span>
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-zinc-100 tabular-nums">
                      Bs. {formatBs(animalitosPlays.reduce((a, b) => a + (Number(b.amount) || 0), 0), 2)}
                    </span>
                  </div>
                  {activeModalityId !== "animalitos" && (
                    <button
                      type="button"
                      onClick={() => onSelectModality("animalitos")}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-medium transition-colors border border-slate-200 dark:border-zinc-700 cursor-pointer"
                    >
                      Editar en Taquilla
                    </button>
                  )}
                </div>
              </div>

              <ThermalTickets
                modality={modalities.animalitos}
                plays={animalitosPlays}
                ticketNumber={animalitosTicketNumber}
                drawNumber={drawNumber}
                dateTimeStr={dateTimeStr}
                sha256Hash={animalitosHash}
              />
            </div>
          </div>
        ) : (
          <ThermalTickets
            modality={modality}
            plays={plays}
            ticketNumber={ticketNumber}
            drawNumber={drawNumber}
            dateTimeStr={dateTimeStr}
            sha256Hash={sha256Hash}
          />
        )}
      </div>

      {/* Motor Oficial de Liquidación y Retención de Premios (Art. 18 — Modelo 3) Copiado en Taquilla */}
      <PrizeWithholdingModal
        isOpen={isPrizeModalOpen}
        onClose={() => setIsPrizeModalOpen(false)}
        triplesModality={modalities.triples}
        triplesPlays={triplesPlays.length > 0 ? triplesPlays : buildFullTirajePlays("triples", 1000)}
        triplesTicketNumber={triplesTicketNumber}
        triplesDrawNumber={drawNumber}
        animalitosModality={modalities.animalitos}
        animalitosPlays={animalitosPlays.length > 0 ? animalitosPlays : buildFullTirajePlays("animalitos", 1000)}
        animalitosTicketNumber={animalitosTicketNumber}
        animalitosDrawNumber={drawNumber}
        initialTab="both"
        dateTimeStr={dateTimeStr}
        onEmitWithholdingToSCFD={onEmitWithholdingToSCFD}
      />
    </div>
  );
};
