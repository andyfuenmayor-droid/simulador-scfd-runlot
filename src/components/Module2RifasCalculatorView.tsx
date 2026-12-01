"use client";

import React, { useState, useEffect } from "react";
import { RaffleModalityId, RAFFLE_MODALITIES } from "@/types/simulator";
import { formatBs } from "@/lib/cryptoUtils";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Folder,
  FolderOpen,
  Headphones,
  Info,
  Landmark,
  MessageCircle,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Ticket,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

interface Module2RifasCalculatorViewProps {
  onGoToPOS?: () => void;
}

type RifasTabId = "operador_permanente" | "rifero_ocasional" | "canal_digital";

export const Module2RifasCalculatorView: React.FC<
  Module2RifasCalculatorViewProps
> = ({ onGoToPOS }) => {
  const [activeTab, setActiveTab] = useState<RifasTabId>("rifero_ocasional");
  const [activeRaffleId, setActiveRaffleId] =
    useState<RaffleModalityId>("rifa_triples_1000");

  // Origen del sorteo (solo el Operador Permanente puede elegir sorteo propio o Táchira)
  const [operadorDrawOrigin, setOperadorDrawOrigin] = useState<
    "tachira" | "propio"
  >("propio");
  const [prizeKind, setPrizeKind] = useState<"especie" | "monetario_usd">(
    "especie"
  );

  // Tasa BCV en vivo
  const [bcvRate, setBcvRate] = useState<number>(904.45);
  const [isFetchingBcv, setIsFetchingBcv] = useState<boolean>(false);

  // Parámetros interactivos editables en vivo
  const [soldPercentage, setSoldPercentage] = useState<number>(100);
  const [runlotAnualUsd, setRunlotAnualUsd] = useState<number>(1000);
  const [rifasAnualesOperador, setRifasAnualesOperador] = useState<number>(12);
  const [pagoPorRifaFijoUsd, setPagoPorRifaFijoUsd] = useState<number>(500);
  const [runlotOcasionalUsd, setRunlotOcasionalUsd] = useState<number>(1000);
  const [digitalMarketingCallCenterPct, setDigitalMarketingCallCenterPct] =
    useState<number>(8);

  const fetchBcvRate = async () => {
    try {
      setIsFetchingBcv(true);
      const res = await fetch("/api/bcv");
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.rate === "number" && data.rate > 0) {
          setBcvRate(data.rate);
        }
      }
    } catch (err) {
      console.warn("Error consultando API BCV:", err);
    } finally {
      setIsFetchingBcv(false);
    }
  };

  useEffect(() => {
    fetchBcvRate();
  }, []);

  const config = RAFFLE_MODALITIES[activeRaffleId];
  const ticketPriceUsd = config.defaultTicketPriceUsd;

  // Emisión Total Autorizada
  const totalEmissionUsd = config.totalNumbers * ticketPriceUsd;
  const totalEmissionBs = totalEmissionUsd * bcvRate;

  // Premios Homologados (Vehículo 70% + Metálico $1.000)
  const vehiclePrizeUsd =
    totalEmissionUsd * (config.vehiclePrizePercentage / 100);
  const vehiclePrizeBs = vehiclePrizeUsd * bcvRate;
  const cashPrizeUsd = config.defaultCashPrizeUsd;
  const cashPrizeBs = cashPrizeUsd * bcvRate;
  const totalPrizesUsd = vehiclePrizeUsd + cashPrizeUsd;
  const totalPrizesBs = vehiclePrizeBs + cashPrizeBs;

  // Venta Digital Efectiva (100% Directa — sin taquillas ni comercializadoras)
  const soldCount = Math.round((config.totalNumbers * soldPercentage) / 100);
  const actualSalesUsd = soldCount * ticketPriceUsd;
  const actualSalesBs = actualSalesUsd * bcvRate;

  // GGR Real (Venta Efectiva - Premios)
  const ggrRealUsd = Math.max(0, actualSalesUsd - totalPrizesUsd);
  const ggrRealBs = ggrRealUsd * bcvRate;

  // Retención 16% IGF (Art. 18 SENIAT sobre Premio Bruto — enterado por el ganador/operador)
  const igf16TotalUsd = totalPrizesUsd * 0.16;
  const igf16TotalBs = igf16TotalUsd * bcvRate;

  // Costos Operativos del Canal Digital (Instagram Ads + WhatsApp + Call Center propio)
  const digitalOpexUsd = actualSalesUsd * (digitalMarketingCallCenterPct / 100);
  const digitalOpexBs = digitalOpexUsd * bcvRate;

  // Costo prorrateado por rifa de la anualidad del RUNLOT Permanente
  const runlotAnualProrrateadoUsd =
    rifasAnualesOperador > 0 ? runlotAnualUsd / rifasAnualesOperador : 0;
  const runlotAnualProrrateadoBs = runlotAnualProrrateadoUsd * bcvRate;

  // --- CARGAS ESQUEMA VIGENTE (CONTROL CONALOT 2025-001 + BASE FACIAL) ---
  // Aporte especial anticipado 7% CONALOT sobre 100% emisión (Art. 28)
  const conalotAdvance7Usd = totalEmissionUsd * 0.07;
  const conalotAdvance7Bs = conalotAdvance7Usd * bcvRate;

  // Software homologado 1,5% s/ Venta
  const softwareFee15Usd = actualSalesUsd * 0.015;
  const softwareFee15Bs = softwareFee15Usd * bcvRate;

  // SENIAT 10% sobre Venta Facial Bruta (sin deducir premios)
  const seniatFacial10Usd = actualSalesUsd * 0.1;
  const seniatFacial10Bs = seniatFacial10Usd * bcvRate;

  // Balance Vigente — OPERADOR PERMANENTE (Paga RUNLOT Anual + Pago por cada Rifa)
  const balanceVigentePermanenteUsd =
    actualSalesUsd -
    totalPrizesUsd -
    runlotAnualProrrateadoUsd -
    pagoPorRifaFijoUsd -
    conalotAdvance7Usd -
    softwareFee15Usd -
    seniatFacial10Usd -
    digitalOpexUsd;
  const balanceVigentePermanenteBs = balanceVigentePermanenteUsd * bcvRate;

  // Balance Vigente — RIFERO OCASIONAL (Sin anualidad; paga RUNLOT Ocasional + aporte por evento)
  const balanceVigenteOcasionalUsd =
    actualSalesUsd -
    totalPrizesUsd -
    runlotOcasionalUsd -
    conalotAdvance7Usd -
    softwareFee15Usd -
    seniatFacial10Usd -
    digitalOpexUsd;
  const balanceVigenteOcasionalBs = balanceVigenteOcasionalUsd * bcvRate;

  // --- CARGAS REFORMA PROPUESTA (GGR REAL ESTÁNDAR CIAT + API SCFD DIGITAL) ---
  // SENIAT 10% sobre GGR Real (Venta - Premios)
  const seniatGgr10Usd = ggrRealUsd * 0.1;
  const seniatGgr10Bs = seniatGgr10Usd * bcvRate;

  // Aporte CONALOT Armonizado sobre GGR Real (5% s/ GGR en lugar de 7% confiscatorio s/ emisión)
  const conalotGgr5Usd = ggrRealUsd * 0.05;
  const conalotGgr5Bs = conalotGgr5Usd * bcvRate;

  // Trazabilidad API SCFD Digital para Call Center (sin impresora fiscal rígida)
  const scfdApiFeeUsd = 50;
  const scfdApiFeeBs = scfdApiFeeUsd * bcvRate;

  // Balance Reforma — OPERADOR PERMANENTE (RUNLOT Anual + Tributación s/ GGR Real, sin doble castigo facial)
  const balanceReformaPermanenteUsd =
    actualSalesUsd -
    totalPrizesUsd -
    runlotAnualProrrateadoUsd -
    conalotGgr5Usd -
    seniatGgr10Usd -
    scfdApiFeeUsd -
    digitalOpexUsd;
  const balanceReformaPermanenteBs = balanceReformaPermanenteUsd * bcvRate;

  // Balance Reforma — RIFERO OCASIONAL (RUNLOT Ocasional puntual + Tributación s/ GGR Real)
  const balanceReformaOcasionalUsd =
    actualSalesUsd -
    totalPrizesUsd -
    runlotOcasionalUsd -
    conalotGgr5Usd -
    seniatGgr10Usd -
    scfdApiFeeUsd -
    digitalOpexUsd;
  const balanceReformaOcasionalBs = balanceReformaOcasionalUsd * bcvRate;

  return (
    <div className="space-y-6">
      {/* ====================================================================
          HEADER DEL MÓDULO 2 (RIFAS DIGITALES REALES)
      ==================================================================== */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="text-[11px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  Calculadora Financiera Digital de Rifas
                </span>
                <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-900/40">
                  Control CONALOT Vigente vs. Reforma GGR
                </span>
                <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                  0 Taquillas • 0 Licencias Externas
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-100 tracking-tight">
                Matriz Económica Real: Operador Permanente, Rifero Ocasional y Canal Digital
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Selector de Modalidad */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800 p-1 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-mono">
              <button
                type="button"
                onClick={() => setActiveRaffleId("rifa_triples_1000")}
                className={`px-3 py-1.5 rounded font-medium transition-colors cursor-pointer ${
                  activeRaffleId === "rifa_triples_1000"
                    ? "bg-white dark:bg-zinc-900 text-purple-900 dark:text-purple-300 shadow-xs border border-slate-200 dark:border-zinc-700 font-bold"
                    : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Triples (1.000 Núm • $30)
              </button>
              <button
                type="button"
                onClick={() => setActiveRaffleId("rifa_supergana_10000")}
                className={`px-3 py-1.5 rounded font-medium transition-colors cursor-pointer ${
                  activeRaffleId === "rifa_supergana_10000"
                    ? "bg-white dark:bg-zinc-900 text-purple-900 dark:text-purple-300 shadow-xs border border-slate-200 dark:border-zinc-700 font-bold"
                    : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Menor (10.000 Núm • $5)
              </button>
            </div>

            {/* Selector Naturaleza del Premio: Especie vs Monetario USD */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800 p-1 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-mono">
              <button
                type="button"
                onClick={() => setPrizeKind("especie")}
                className={`px-2.5 py-1.5 rounded font-medium transition-colors cursor-pointer ${
                  prizeKind === "especie"
                    ? "bg-white dark:bg-zinc-900 text-amber-800 dark:text-amber-300 shadow-xs border border-slate-200 dark:border-zinc-700 font-bold"
                    : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Vehículo (Especie)
              </button>
              <button
                type="button"
                onClick={() => setPrizeKind("monetario_usd")}
                className={`px-2.5 py-1.5 rounded font-medium transition-colors cursor-pointer ${
                  prizeKind === "monetario_usd"
                    ? "bg-blue-600 text-white shadow-xs font-bold"
                    : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Monetario ($ USD)
              </button>
            </div>

            <div className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs font-mono flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span className="text-slate-500 dark:text-zinc-400">BCV:</span>{" "}
              <strong className="text-slate-900 dark:text-zinc-100 tabular-nums">
                Bs. {formatBs(bcvRate, 2)}
              </strong>
              <button
                type="button"
                onClick={fetchBcvRate}
                disabled={isFetchingBcv}
                className="p-1 hover:bg-slate-200 dark:hover:bg-zinc-800 rounded text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                title="Sincronizar tasa oficial del BCV en tiempo real"
              >
                <RotateCcw
                  className={`w-3 h-3 ${isFetchingBcv ? "animate-spin text-amber-600" : ""}`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Resumen de Emisión y Slider de Boletos Vendidos */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-5 p-4 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-xs font-mono">
          <div>
            <div className="text-slate-500 dark:text-zinc-400 text-[11px]">
              Tiraje Autorizado:
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-zinc-100 mt-0.5 tabular-nums">
              {config.totalNumbers.toLocaleString()} boletos × ${ticketPriceUsd} USD
            </div>
            <div className="text-[10.5px] text-slate-600 dark:text-zinc-400 tabular-nums">
              Total Emisión: ${totalEmissionUsd.toLocaleString()} USD (Bs.{" "}
              {formatBs(totalEmissionBs, 0)})
            </div>
          </div>

          <div>
            <div className="text-slate-500 dark:text-zinc-400 text-[11px]">
              {prizeKind === "monetario_usd"
                ? "Premio Principal Monetario ($ USD • 70%):"
                : "Premio Vehículo (70%):"}
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-zinc-100 mt-0.5 tabular-nums">
              ${vehiclePrizeUsd.toLocaleString()} USD
            </div>
            <div className="text-[10.5px] text-slate-600 dark:text-zinc-400 tabular-nums">
              Bs. {formatBs(vehiclePrizeBs, 2)}
              {prizeKind === "monetario_usd" &&
                ` • Neto 84%: $${(vehiclePrizeUsd * 0.84).toLocaleString()}`}
            </div>
          </div>

          <div>
            <div className="text-slate-500 dark:text-zinc-400 text-[11px]">
              Premios Metálico + GGR Real:
            </div>
            <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
              GGR: ${ggrRealUsd.toLocaleString()} USD
            </div>
            <div className="text-[10.5px] text-slate-600 dark:text-zinc-400 tabular-nums">
              Metálico: ${cashPrizeUsd.toLocaleString()} USD • 16% IGF: $
              {igf16TotalUsd.toLocaleString()}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-500 dark:text-zinc-400 text-[11px]">
                Venta Digital Efectiva:
              </span>
              <span
                className={`font-bold tabular-nums ${
                  soldPercentage < 70
                    ? "text-rose-700 dark:text-rose-400"
                    : "text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {soldPercentage}%
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={100}
              step={1}
              value={soldPercentage}
              onChange={(e) => setSoldPercentage(Number(e.target.value))}
              className="w-full accent-purple-700 dark:accent-purple-500 cursor-pointer"
            />
            <div className="text-[10.5px] text-slate-700 dark:text-zinc-300 mt-0.5 flex justify-between tabular-nums">
              <span>Captado: ${actualSalesUsd.toLocaleString()}</span>
              <span>Bs. {formatBs(actualSalesBs, 0)}</span>
            </div>
          </div>
        </div>

        {/* Barra Compacta de Parámetros Editables en Vivo (RUNLOT + Costo Digital) */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-3 p-3 rounded-lg bg-slate-100/70 dark:bg-zinc-950/70 border border-slate-200 dark:border-zinc-800 text-[11px] font-mono">
          <label className="flex flex-col gap-1">
            <span className="text-slate-600 dark:text-zinc-400">
              RUNLOT Permanente Anual ($)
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
              Rifas/Año (Prorrateo Op.)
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
              Tasa Fija c/ Rifa Op. ($)
            </span>
            <input
              type="number"
              min={0}
              step={50}
              value={pagoPorRifaFijoUsd}
              onChange={(e) =>
                setPagoPorRifaFijoUsd(Math.max(0, Number(e.target.value) || 0))
              }
              className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-slate-600 dark:text-zinc-400">
              RUNLOT Ocasional Evento ($)
            </span>
            <input
              type="number"
              min={0}
              step={50}
              value={runlotOcasionalUsd}
              onChange={(e) =>
                setRunlotOcasionalUsd(Math.max(0, Number(e.target.value) || 0))
              }
              className="px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1 col-span-2 lg:col-span-1">
            <span className="text-slate-600 dark:text-zinc-400">
              IG/WhatsApp + Call Center (%)
            </span>
            <input
              type="number"
              min={0}
              max={30}
              step={1}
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
      </div>

      {/* ====================================================================
          3 PESTAÑAS REALES DEL ECOSISTEMA DIGITAL DE RIFAS
      ==================================================================== */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-1.5 gap-1.5">
          {/* PESTAÑA 1: RIFERO OCASIONAL (MAYORÍA DEL MERCADO) */}
          <button
            type="button"
            onClick={() => setActiveTab("rifero_ocasional")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left cursor-pointer ${
              activeTab === "rifero_ocasional"
                ? "bg-white dark:bg-zinc-900 text-purple-900 dark:text-purple-300 shadow-xs border border-purple-300 dark:border-purple-700 font-semibold"
                : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-100/60 dark:hover:bg-zinc-900/50 border border-transparent"
            }`}
          >
            <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-400 border border-purple-200 dark:border-purple-800 shrink-0">
              {activeTab === "rifero_ocasional" ? (
                <FolderOpen className="w-4 h-4" />
              ) : (
                <Folder className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-purple-700 dark:text-purple-400">
                Actor Independiente • Mayoría
              </div>
              <div className="text-xs font-bold truncate text-slate-900 dark:text-zinc-100">
                Rifero Ocasional (RUNLOT Ocasional)
              </div>
              <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                Solo sorteos Lotería del Táchira • Pago por evento
              </div>
            </div>
          </button>

          {/* PESTAÑA 2: OPERADOR DE RIFAS (RUNLOT PERMANENTE) */}
          <button
            type="button"
            onClick={() => setActiveTab("operador_permanente")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left cursor-pointer ${
              activeTab === "operador_permanente"
                ? "bg-white dark:bg-zinc-900 text-purple-900 dark:text-purple-300 shadow-xs border border-purple-300 dark:border-purple-700 font-semibold"
                : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-100/60 dark:hover:bg-zinc-900/50 border border-transparent"
            }`}
          >
            <div className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 shrink-0">
              {activeTab === "operador_permanente" ? (
                <FolderOpen className="w-4 h-4" />
              ) : (
                <Folder className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-600 dark:text-zinc-400">
                Actor Independiente • Continuo
              </div>
              <div className="text-xs font-bold truncate text-slate-900 dark:text-zinc-100">
                Operador de Rifas (RUNLOT Permanente)
              </div>
              <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                Anual + pago c/ rifa • Sorteo propio o Táchira
              </div>
            </div>
          </button>

          {/* PESTAÑA 3: EMBUDO DIGITAL (INSTAGRAM + WHATSAPP + CALL CENTER) */}
          <button
            type="button"
            onClick={() => setActiveTab("canal_digital")}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left cursor-pointer ${
              activeTab === "canal_digital"
                ? "bg-white dark:bg-zinc-900 text-purple-900 dark:text-purple-300 shadow-xs border border-purple-300 dark:border-purple-700 font-semibold"
                : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-100/60 dark:hover:bg-zinc-900/50 border border-transparent"
            }`}
          >
            <div className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 shrink-0">
              <Headphones className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-600 dark:text-zinc-400">
                Modelo Comercial Real
              </div>
              <div className="text-xs font-bold truncate text-slate-900 dark:text-zinc-100">
                Canal Digital: IG + WhatsApp + Call Center
              </div>
              <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                Sin taquillas POS ni licencias externas
              </div>
            </div>
          </button>
        </div>

        {/* ================================================================
            CONTENIDO DE PESTAÑA 1 Y 2 (COMPARATIVA VIGENTE VS. REFORMA GGR)
        ================================================================ */}
        {(activeTab === "rifero_ocasional" ||
          activeTab === "operador_permanente") && (
          <div className="p-6 space-y-5">
            {/* Banner Contextual del Actor Seleccionado */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                    {activeTab === "operador_permanente"
                      ? "Operador de Rifas — RUNLOT Permanente (Independiente)"
                      : "Rifero Ocasional — RUNLOT Ocasional (Independiente • Mayoría del Mercado)"}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-bold">
                    {activeTab === "operador_permanente"
                      ? "Paga Anualidad + Cada Rifa"
                      : "Pago Puntual por Evento"}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400">
                  {activeTab === "operador_permanente"
                    ? "Habilitado anualmente por CONALOT como Operador de Rifas, pero obligado igualmente a pagar por cada rifa realizada. Puede crear su propio sorteo homologado o tomar los sorteos de la Lotería del Táchira. Vende 100% digital (Instagram + WhatsApp → Call Center) y no paga licencias externas."
                    : "Representa el mayor volumen del mercado venezolano de rifas. Opera de forma independiente con RUNLOT Ocasional por evento, sin taquillas físicas ni licencias externas. No puede crear sorteos propios: toma obligatoriamente los resultados de la Lotería del Táchira (Triple Táchira / Súper Gana)."}
                </p>
              </div>

              {activeTab === "operador_permanente" ? (
                <div className="inline-flex p-1 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-[11px] font-mono shrink-0 self-start">
                  <button
                    type="button"
                    onClick={() => setOperadorDrawOrigin("propio")}
                    className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                      operadorDrawOrigin === "propio"
                        ? "bg-purple-600 text-white"
                        : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Sorteo Propio
                  </button>
                  <button
                    type="button"
                    onClick={() => setOperadorDrawOrigin("tachira")}
                    className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                      operadorDrawOrigin === "tachira"
                        ? "bg-purple-600 text-white"
                        : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Lot. Táchira
                  </button>
                </div>
              ) : (
                <span className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-mono font-bold text-amber-800 dark:text-amber-300 shrink-0 self-start">
                  Sorteo: Solo Lotería del Táchira
                </span>
              )}
            </div>

            {/* COMPARATIVA 2 COLUMNAS: VIGENTE VS. REFORMA GGR */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* COLUMNA 1: ESQUEMA VIGENTE (CONTROL CONALOT + CARGA FACIAL) */}
              <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/15 p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-rose-200 dark:border-rose-900/40">
                  <div>
                    <span className="text-[10.5px] font-mono font-bold uppercase text-rose-700 dark:text-rose-400">
                      Columna 1: Esquema Vigente (CONALOT 2025-001)
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 mt-0.5">
                      Carga sobre Emisión Bruta y Doble Cobro
                    </h3>
                  </div>
                  <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                    <span className="text-slate-700 dark:text-zinc-300 font-sans">
                      Venta Digital Directa (IG/WhatsApp → Call Center):
                    </span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      ${actualSalesUsd.toLocaleString()} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                    <span className="text-slate-700 dark:text-zinc-300 font-sans">
                      (−) Plan de Premios (
                      {prizeKind === "monetario_usd"
                        ? "Monetario $ USD 70% + Metálico"
                        : "Vehículo 70% + Metálico"}
                      ):
                    </span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      -${totalPrizesUsd.toLocaleString()} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800 bg-slate-100/70 dark:bg-zinc-900/60 px-2 rounded">
                    <span className="text-slate-600 dark:text-zinc-400 font-sans">
                      Licencias Externas / Taquillas / IOBPAS:
                    </span>
                    <span className="font-bold text-slate-700 dark:text-zinc-300 tabular-nums">
                      $0 USD (Control CONALOT)
                    </span>
                  </div>

                  {activeTab === "operador_permanente" ? (
                    <>
                      <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800 text-rose-700 dark:text-rose-400">
                        <span className="font-sans">
                          (−) RUNLOT Permanente Anual (prorrateo 1/{rifasAnualesOperador}):
                        </span>
                        <span className="font-bold tabular-nums">
                          -${formatBs(runlotAnualProrrateadoUsd, 0)} USD
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800 text-rose-700 dark:text-rose-400">
                        <span className="font-sans">
                          (−) Pago Obligatorio por cada Rifa (CONALOT):
                        </span>
                        <span className="font-bold tabular-nums">
                          -${pagoPorRifaFijoUsd.toLocaleString()} USD
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800 text-rose-700 dark:text-rose-400">
                      <span className="font-sans">
                        (−) RUNLOT Ocasional por Evento Único (CONALOT):
                      </span>
                      <span className="font-bold tabular-nums">
                        -${runlotOcasionalUsd.toLocaleString()} USD
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800 text-rose-700 dark:text-rose-400">
                    <span className="font-sans">
                      (−) Aporte Anticipado 7% CONALOT s/ 100% Emisión:
                    </span>
                    <span className="font-bold tabular-nums">
                      -${conalotAdvance7Usd.toLocaleString()} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800 text-rose-700 dark:text-rose-400">
                    <span className="font-sans">
                      (−) Software Homologado (1,5% s/ Venta):
                    </span>
                    <span className="font-bold tabular-nums">
                      -${formatBs(softwareFee15Usd, 0)} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800 text-rose-700 dark:text-rose-400">
                    <span className="font-sans">
                      (−) Impuesto SENIAT sobre Valor Facial Bruto (10%):
                    </span>
                    <span className="font-bold tabular-nums">
                      -${seniatFacial10Usd.toLocaleString()} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800 text-slate-700 dark:text-zinc-300">
                    <span className="font-sans">
                      (−) Operación Digital: IG/WhatsApp + Call Center (
                      {digitalMarketingCallCenterPct}%):
                    </span>
                    <span className="font-bold tabular-nums">
                      -${formatBs(digitalOpexUsd, 0)} USD
                    </span>
                  </div>

                  {/* Balance Final Vigente */}
                  <div className="p-3.5 rounded-lg bg-rose-100/80 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-sans font-bold text-rose-900 dark:text-rose-200">
                        RESULTADO NETO VIGENTE:
                      </span>
                      <span className="text-base font-extrabold text-rose-700 dark:text-rose-400 tabular-nums">
                        {activeTab === "operador_permanente"
                          ? `${balanceVigentePermanenteUsd < 0 ? "-" : "+"}$${Math.abs(
                              balanceVigentePermanenteUsd
                            ).toLocaleString("es-VE", {
                              maximumFractionDigits: 2,
                            })} USD`
                          : `${balanceVigenteOcasionalUsd < 0 ? "-" : "+"}$${Math.abs(
                              balanceVigenteOcasionalUsd
                            ).toLocaleString("es-VE", {
                              maximumFractionDigits: 2,
                            })} USD`}
                      </span>
                    </div>
                    <div className="text-[11px] text-rose-800 dark:text-rose-300 mt-1 flex justify-between font-mono tabular-nums">
                      <span>Equivalente BCV:</span>
                      <span>
                        Bs.{" "}
                        {formatBs(
                          activeTab === "operador_permanente"
                            ? balanceVigentePermanenteBs
                            : balanceVigenteOcasionalBs,
                          2
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Alerta específica de sorteo */}
                <div className="p-3 rounded-lg bg-white/80 dark:bg-zinc-900/80 border border-rose-200 dark:border-rose-900/50 text-[11px] text-slate-700 dark:text-zinc-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    {activeTab === "operador_permanente"
                      ? `El Operador Permanente paga RUNLOT anual ($${runlotAnualUsd.toLocaleString()}/año) y vuelve a pagar por cada rifa realizada. Al gravar la emisión bruta en vez del GGR real, el negocio entra en asfixia financiera.`
                      : "El Rifero Ocasional (mayoría del mercado) asume el 7% anticipado + 10% sobre venta facial y depende obligatoriamente del sorteo único diario de la Lotería del Táchira (riesgo Art. 25 si el número ganador queda sin vender)."}
                  </span>
                </div>
              </div>

              {/* COLUMNA 2: REFORMA PROPUESTA (GGR REAL + API SCFD DIGITAL) */}
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/15 p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-200 dark:border-emerald-900/40">
                  <div>
                    <span className="text-[10.5px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
                      Columna 2: Reforma Propuesta (GGR CIAT + SCFD Digital)
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 mt-0.5">
                      Sostenibilidad sobre Margen Real y Trazabilidad API
                    </h3>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                    <span className="text-slate-700 dark:text-zinc-300 font-sans">
                      Venta Digital Directa (Call Center / WhatsApp):
                    </span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      ${actualSalesUsd.toLocaleString()} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                    <span className="text-slate-700 dark:text-zinc-300 font-sans">
                      (−) Plan de Premios (
                      {prizeKind === "monetario_usd"
                        ? "Monetario $ USD 70% + Metálico"
                        : "Vehículo 70% + Metálico"}
                      ):
                    </span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      -${totalPrizesUsd.toLocaleString()} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-emerald-200 dark:border-emerald-900/50 bg-emerald-100/60 dark:bg-emerald-950/40 px-2 rounded">
                    <span className="font-sans font-bold text-emerald-900 dark:text-emerald-300">
                      (=) GGR Real (Única Base Imponible CIAT):
                    </span>
                    <span className="font-extrabold text-emerald-800 dark:text-emerald-300 tabular-nums">
                      ${ggrRealUsd.toLocaleString()} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                    <span className="text-slate-600 dark:text-zinc-400 font-sans">
                      Licencias Externas / Taquillas / IOBPAS:
                    </span>
                    <span className="font-bold text-slate-700 dark:text-zinc-300 tabular-nums">
                      $0 USD (Control CONALOT)
                    </span>
                  </div>

                  {activeTab === "operador_permanente" ? (
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                      <span className="text-slate-700 dark:text-zinc-300 font-sans">
                        (−) RUNLOT Permanente Anual (sin tasa fija duplicada):
                      </span>
                      <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                        -${formatBs(runlotAnualProrrateadoUsd, 0)} USD
                      </span>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                      <span className="text-slate-700 dark:text-zinc-300 font-sans">
                        (−) RUNLOT Ocasional Puntual por Evento:
                      </span>
                      <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                        -${runlotOcasionalUsd.toLocaleString()} USD
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                    <span className="text-slate-700 dark:text-zinc-300 font-sans">
                      (−) Aporte CONALOT Armonizado (5% s/ GGR Real):
                    </span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      -${formatBs(conalotGgr5Usd, 0)} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                    <span className="text-slate-700 dark:text-zinc-300 font-sans">
                      (−) Impuesto SENIAT sobre GGR Real (10% s/ GGR):
                    </span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      -${formatBs(seniatGgr10Usd, 0)} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                    <span className="text-slate-700 dark:text-zinc-300 font-sans">
                      (−) Trazabilidad API SCFD Digital (Call Center):
                    </span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      -${scfdApiFeeUsd} USD
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80 dark:border-zinc-800">
                    <span className="text-slate-700 dark:text-zinc-300 font-sans">
                      (−) Operación Digital: IG/WhatsApp + Call Center (
                      {digitalMarketingCallCenterPct}%):
                    </span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      -${formatBs(digitalOpexUsd, 0)} USD
                    </span>
                  </div>

                  {/* Balance Final Reforma */}
                  <div className="p-3.5 rounded-lg bg-emerald-100/80 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-sans font-bold text-emerald-900 dark:text-emerald-200">
                        SUPERÁVIT OPERATIVO SOSTENIBLE:
                      </span>
                      <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {activeTab === "operador_permanente"
                          ? `${balanceReformaPermanenteUsd < 0 ? "-" : "+"}$${Math.abs(
                              balanceReformaPermanenteUsd
                            ).toLocaleString("es-VE", {
                              maximumFractionDigits: 2,
                            })} USD`
                          : `${balanceReformaOcasionalUsd < 0 ? "-" : "+"}$${Math.abs(
                              balanceReformaOcasionalUsd
                            ).toLocaleString("es-VE", {
                              maximumFractionDigits: 2,
                            })} USD`}
                      </span>
                    </div>
                    <div className="text-[11px] text-emerald-800 dark:text-emerald-300 mt-1 flex justify-between font-mono tabular-nums">
                      <span>Equivalente BCV:</span>
                      <span>
                        Bs.{" "}
                        {formatBs(
                          activeTab === "operador_permanente"
                            ? balanceReformaPermanenteBs
                            : balanceReformaOcasionalBs,
                          2
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Nota Positiva Reforma + 16% IGF */}
                <div className="p-3 rounded-lg bg-white/80 dark:bg-zinc-900/80 border border-emerald-200 dark:border-emerald-900/50 text-[11px] text-slate-700 dark:text-zinc-300 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Adicionalmente, el SENIAT recauda{" "}
                    <strong className="text-emerald-700 dark:text-emerald-400 font-mono">
                      ${igf16TotalUsd.toLocaleString()} USD (Bs.{" "}
                      {formatBs(igf16TotalBs, 0)})
                    </strong>{" "}
                    por <strong>16% IGF (Art. 18)</strong> sobre los premios
                    entregados, trazados automáticamente vía API SCFD desde el
                    Call Center.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            CONTENIDO DE PESTAÑA 3: CANAL DIGITAL REAL (IG + WHATSAPP + CALL CENTER)
        ================================================================ */}
        {activeTab === "canal_digital" && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center gap-2 text-purple-800 dark:text-purple-400 font-bold text-xs uppercase font-mono">
                  <Smartphone className="w-4 h-4" />
                  1. Captación en Instagram
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Las rifas no operan en taquillas físicas ni agencias de lotería. La captación de compradores ocurre mediante campañas de <strong>Instagram Ads</strong>, perfiles propios y creadores digitales que dirigen el tráfico directamente a WhatsApp.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase font-mono">
                  <MessageCircle className="w-4 h-4" />
                  2. Intermediación WhatsApp
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  <strong>WhatsApp</strong> funciona como canal intermediario captador de clientes. No existe una Comercializadora Máster física cobrando spread ni taquillas locales sometidas a licencias municipales de agencias.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-bold text-xs uppercase font-mono">
                  <Headphones className="w-4 h-4" />
                  3. Oficina / Call Center de Cierre
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  En sus oficinas mantienen una operación tipo <strong>Call Center</strong> que atiende los mensajes, valida Pago Móvil / transferencias / Zelle, asigna los números y entrega el boleto digital. Con SCFD, cada cierre genera un hash criptográfico en tiempo real.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-zinc-100">
                  <Landmark className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                  <span>Estructura Real de Control y Licencias</span>
                </div>
                <ul className="space-y-1.5 text-slate-600 dark:text-zinc-400 list-disc pl-4">
                  <li>
                    <strong>Control Exclusivo CONALOT:</strong> Al asumir CONALOT el control del sector, ni el Operador de Rifas Permanente ni el Rifero Ocasional pagan licencias municipales de agencias ni licencias externas a IOBPAS.
                  </li>
                  <li>
                    <strong>Independencia de Actores:</strong> El Operador Permanente (RUNLOT anual + pago por cada rifa) y el Rifero Ocasional (RUNLOT por evento) son totalmente independientes, siendo los riferos ocasionales la <strong>mayoría del mercado</strong>.
                  </li>
                  <li>
                    <strong>Origen de los Sorteos:</strong> El Operador Permanente puede crear su <strong>propio sorteo</strong> o usar la <strong>Lotería del Táchira</strong>; el Rifero Ocasional solo toma sorteos de la <strong>Lotería del Táchira</strong>.
                  </li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-2.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>Por qué SCFD + GGR es la Solución Ideal para Rifas Digitales</span>
                </div>
                <ul className="space-y-1.5 text-slate-700 dark:text-zinc-300 list-disc pl-4">
                  <li>
                    <strong>Cero Máquinas Fiscales Rígidas:</strong> Un Call Center que vende por WhatsApp no puede operar con impresoras fiscales físicas; el <strong>SCFD vía API</strong> certifica cada boleto digital con sello SHA-256 al instante.
                  </li>
                  <li>
                    <strong>Formalización Masiva de Riferos Ocasionales:</strong> Al migrar del cobro anticipado sobre emisión bruta al <strong>GGR real (Venta − Premios)</strong>, la mayoría ocasional puede formalizarse sin quebrar antes del sorteo.
                  </li>
                  <li>
                    <strong>Blindaje del 16% IGF (Art. 18 SENIAT):</strong> Trazabilidad total del vehículo 0 Km y premios en metálico, garantizando el entero real del impuesto al fisco nacional.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
