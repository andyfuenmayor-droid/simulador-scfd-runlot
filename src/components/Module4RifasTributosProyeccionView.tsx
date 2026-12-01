"use client";

import React, { useState, useEffect } from "react";
import { formatBs, formatIntBs } from "@/lib/cryptoUtils";
import {
  AlertTriangle,
  Building2,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Coins,
  Download,
  Gavel,
  Headphones,
  Info,
  Landmark,
  Layers,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Smartphone,
  Table,
  Ticket,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { RecordedRaffleTicket } from "@/types/simulator";

interface Module4RifasTributosProyeccionViewProps {
  onGoToPOS?: () => void;
  onGoToModule2?: () => void;
  emittedRaffleTickets?: RecordedRaffleTicket[];
}

type RifasSubTabId =
  | "matriz_tributaria"
  | "proyecciones_rifas"
  | "colision_legal"
  | "entes_detalle";

export const Module4RifasTributosProyeccionView: React.FC<
  Module4RifasTributosProyeccionViewProps
> = ({ onGoToPOS, onGoToModule2 }) => {
  const [activeSubTab, setActiveSubTab] =
    useState<RifasSubTabId>("proyecciones_rifas");

  // Tasa BCV Oficial en vivo
  const [bcvRate, setBcvRate] = useState<number>(904.45);
  const [isFetchingBcv, setIsFetchingBcv] = useState<boolean>(false);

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
      console.warn("No se pudo obtener la tasa BCV:", err);
    } finally {
      setIsFetchingBcv(false);
    }
  };

  useEffect(() => {
    fetchBcvRate();
  }, []);

  // Selector de modalidad para la Matriz Tributaria
  const [selectedMatrizModality, setSelectedMatrizModality] = useState<
    "triples" | "supergana" | "ambas"
  >("ambas");

  // =========================================================================
  // PARÁMETROS DEMOGRÁFICOS REALES DEL MERCADO DE RIFAS DIGITALES
  // (Independientes: Operadores Permanentes minoría vs. Riferos Ocasionales mayoría)
  // =========================================================================
  const [numOperadoresPermanentes, setNumOperadoresPermanentes] =
    useState<number>(15);
  const [rifasMesPorOperador, setRifasMesPorOperador] = useState<number>(2);
  const [rifasOcasionalesMes, setRifasOcasionalesMes] = useState<number>(120); // Mayoría del mercado
  const [pctTriplesMix, setPctTriplesMix] = useState<number>(60); // 60% Triples ($30) / 40% Menor ($5)
  const [pctPremioMonetarioUsd, setPctPremioMonetarioUsd] =
    useState<number>(40); // 40% rifas con premio principal monetario USD / 60% vehículo en especie
  const [cuorumVentaPct, setCuorumVentaPct] = useState<number>(85); // Cuórum mínimo 70% Art. 20
  const [horizonteDias, setHorizonteDias] = useState<number>(180); // 180 días (Semestre)
  const [copiedCsv, setCopiedCsv] = useState<boolean>(false);

  // Tarifas referenciales CONALOT (en USD)
  const runlotAnualUsd = 1000; // Tasa anual Operador de Rifas Permanente ($1.000)
  const pagoFijoPorRifaPermanenteUsd = 500; // Pago obligatorio por cada rifa realizada (Operador Permanente)
  const runlotOcasionalEventoUsd = 1000; // Pago RUNLOT Ocasional por rifa única ($1.000)

  // Datos base de las 2 modalidades oficiales
  const totalTriplesEmissionUsd = 30000; // 1.000 x $30
  const vehTriplesPrizeUsd = 21000; // 70%
  const cashTriplesPrizeUsd = 1000;
  const totalTriplesPrizesUsd = vehTriplesPrizeUsd + cashTriplesPrizeUsd; // $22.000
  const ggrTriplesUsd = totalTriplesEmissionUsd - totalTriplesPrizesUsd; // $8.000

  const totalSuperEmissionUsd = 50000; // 10.000 x $5
  const vehSuperPrizeUsd = 35000; // 70%
  const cashSuperPrizeUsd = 1000;
  const totalSuperPrizesUsd = vehSuperPrizeUsd + cashSuperPrizeUsd; // $36.000
  const ggrSuperUsd = totalSuperEmissionUsd - totalSuperPrizesUsd; // $14.000

  // =========================================================================
  // CÁLCULOS DEL SIMULADOR DE PROYECCIONES (MERCADO REAL DIGITAL)
  // =========================================================================
  const mesesProyeccion = horizonteDias / 30;
  const rifasPermanentesMes = numOperadoresPermanentes * rifasMesPorOperador;
  const totalRifasMes = rifasPermanentesMes + rifasOcasionalesMes;

  const totalRifasPermanentesPeriodo = Math.round(
    rifasPermanentesMes * mesesProyeccion
  );
  const totalRifasOcasionalesPeriodo = Math.round(
    rifasOcasionalesMes * mesesProyeccion
  );
  const totalRifasPeriodo =
    totalRifasPermanentesPeriodo + totalRifasOcasionalesPeriodo;

  const pctOcasionalesMercado =
    totalRifasPeriodo > 0
      ? Math.round((totalRifasOcasionalesPeriodo / totalRifasPeriodo) * 100)
      : 0;

  // Distribución por modalidad
  const sorteosTriples = Math.round((totalRifasPeriodo * pctTriplesMix) / 100);
  const sorteosSuper = Math.max(0, totalRifasPeriodo - sorteosTriples);

  // Emisión Autorizada y Venta Digital Efectiva (100% directa IG/WhatsApp -> Call Center)
  const emisionTotalPeriodoUsd =
    sorteosTriples * totalTriplesEmissionUsd +
    sorteosSuper * totalSuperEmissionUsd;
  const cuorumRatio = cuorumVentaPct / 100;
  const ventaEfectivaPeriodoUsd = emisionTotalPeriodoUsd * cuorumRatio;
  const ventaEfectivaPeriodoBs = ventaEfectivaPeriodoUsd * bcvRate;

  // Premios entregados
  const costoTotalPremiosPeriodoUsd =
    sorteosTriples * totalTriplesPrizesUsd +
    sorteosSuper * totalSuperPrizesUsd;
  const ggrRealPeriodoUsd = Math.max(
    0,
    ventaEfectivaPeriodoUsd - costoTotalPremiosPeriodoUsd
  );
  const ggrRealPeriodoBs = ggrRealPeriodoUsd * bcvRate;

  // --- RECAUDACIÓN CONALOT (CONTROL EXCLUSIVO • 0 LICENCIAS EXTERNAS) ---
  // RUNLOT Permanente Anual (prorrateado al horizonte)
  const conalotRunlotAnualPeriodoUsd =
    numOperadoresPermanentes * runlotAnualUsd * (mesesProyeccion / 12);
  // Pago por evento: RUNLOT Ocasional por cada rifa ocasional
  const conalotRunlotOcasionalPeriodoUsd =
    totalRifasOcasionalesPeriodo * runlotOcasionalEventoUsd;
  // Pago fijo por cada rifa realizada por Operadores Permanentes (Vigente)
  const conalotPagoPorRifaPermanenteVigenteUsd =
    totalRifasPermanentesPeriodo * pagoFijoPorRifaPermanenteUsd;
  // Aporte 7% anticipado s/ emisión (Vigente) vs. 5% armonizado s/ GGR Real (Reforma)
  const conalotAporte7VigenteUsd = emisionTotalPeriodoUsd * 0.07;
  const conalotAporte5GgrReformaUsd = ggrRealPeriodoUsd * 0.05;

  const totalConalotVigenteUsd =
    conalotRunlotAnualPeriodoUsd +
    conalotPagoPorRifaPermanenteVigenteUsd +
    conalotRunlotOcasionalPeriodoUsd +
    conalotAporte7VigenteUsd;

  const totalConalotReformaUsd =
    conalotRunlotAnualPeriodoUsd +
    conalotRunlotOcasionalPeriodoUsd +
    conalotAporte5GgrReformaUsd;

  // --- RECAUDACIÓN SENIAT ---
  // 16% IGF (Art. 18 SENIAT sobre premios: Especie Vehículos + Principal Monetario USD + Secundario Metálico)
  const retencionIgfMetalicoUsd = totalRifasPeriodo * (1000 * 0.16);
  const retencionIgfPrincipalTotalUsd =
    (sorteosTriples * vehTriplesPrizeUsd + sorteosSuper * vehSuperPrizeUsd) *
    0.16;
  const retencionIgfMonetarioPrincipalUsd =
    retencionIgfPrincipalTotalUsd * (pctPremioMonetarioUsd / 100);
  const retencionIgfVehiculosUsd =
    retencionIgfPrincipalTotalUsd - retencionIgfMonetarioPrincipalUsd;
  const retencionIgfTotalPeriodoUsd =
    retencionIgfMetalicoUsd + retencionIgfPrincipalTotalUsd;
  const retencionIgfTotalPeriodoBs = retencionIgfTotalPeriodoUsd * bcvRate;

  // 10% sobre GGR Real (Reforma) vs. 10% sobre Venta Facial (Vigente)
  const seniatGgrReformaUsd = ggrRealPeriodoUsd * 0.1;
  const seniatFacialVigenteUsd = ventaEfectivaPeriodoUsd * 0.1;

  const totalSeniatReformaUsd =
    seniatGgrReformaUsd + retencionIgfTotalPeriodoUsd;
  const totalSeniatReformaBs = totalSeniatReformaUsd * bcvRate;

  // Gran Total Estado (CONALOT + SENIAT • Licencias Municipales/Taquillas/IOBPAS = $0)
  const aporteTotalEstadoReformaUsd =
    totalConalotReformaUsd + totalSeniatReformaUsd;
  const aporteTotalEstadoReformaBs = aporteTotalEstadoReformaUsd * bcvRate;

  // Balance Consolidado del Sector Privado (Operadores + Riferos Ocasionales)
  const digitalOpexPeriodoUsd = ventaEfectivaPeriodoUsd * 0.08; // 8% pauta IG/WhatsApp + Call Center
  const balanceSectorVigenteUsd =
    ventaEfectivaPeriodoUsd -
    costoTotalPremiosPeriodoUsd -
    totalConalotVigenteUsd -
    seniatFacialVigenteUsd -
    ventaEfectivaPeriodoUsd * 0.015 -
    digitalOpexPeriodoUsd;

  const balanceSectorReformaUsd =
    ventaEfectivaPeriodoUsd -
    costoTotalPremiosPeriodoUsd -
    totalConalotReformaUsd -
    seniatGgrReformaUsd -
    totalRifasPeriodo * 50 -
    digitalOpexPeriodoUsd;

  // Exportar CSV
  const handleExportCsv = () => {
    const csvLines = [
      "=== PROYECCION TRIBUTARIA REAL DE RIFAS DIGITALES (SCFD / CONALOT / SENIAT) ===",
      `Horizonte: ${horizonteDias} dias (${mesesProyeccion} meses)`,
      `Tasa BCV Oficial: Bs. ${bcvRate}`,
      `Operadores Permanentes (RUNLOT Anual + c/ Rifa): ${numOperadoresPermanentes} (${totalRifasPermanentesPeriodo} rifas en periodo)`,
      `Riferos Ocasionales (RUNLOT Ocasional - Mayoria ${pctOcasionalesMercado}%): ${totalRifasOcasionalesPeriodo} rifas en periodo`,
      `Cuorum Venta Efectiva: ${cuorumVentaPct}%`,
      `Venta Digital Directa (IG + WhatsApp -> Call Center): $${ventaEfectivaPeriodoUsd.toFixed(2)} USD`,
      `GGR Real (Venta - Premios): $${ggrRealPeriodoUsd.toFixed(2)} USD`,
      `CONALOT (Reforma GGR + RUNLOT): $${totalConalotReformaUsd.toFixed(2)} USD`,
      `SENIAT (10% GGR + 16% IGF Art. 18): $${totalSeniatReformaUsd.toFixed(2)} USD`,
      `Licencias Externas / Taquillas / IOBPAS: $0.00 USD (Control exclusivo CONALOT)`,
      `Total Recaudacion Estado (Reforma): $${aporteTotalEstadoReformaUsd.toFixed(2)} USD`,
    ].join("\n");

    navigator.clipboard.writeText(csvLines);
    setCopiedCsv(true);
    setTimeout(() => setCopiedCsv(false), 2500);
  };

  // Valores para la Matriz Tributaria por unidad (Subcarpeta 1)
  const matrizEmissionUsd =
    selectedMatrizModality === "triples"
      ? totalTriplesEmissionUsd
      : selectedMatrizModality === "supergana"
      ? totalSuperEmissionUsd
      : totalTriplesEmissionUsd + totalSuperEmissionUsd;
  const matrizPrizesUsd =
    selectedMatrizModality === "triples"
      ? totalTriplesPrizesUsd
      : selectedMatrizModality === "supergana"
      ? totalSuperPrizesUsd
      : totalTriplesPrizesUsd + totalSuperPrizesUsd;
  const matrizGgrUsd = matrizEmissionUsd - matrizPrizesUsd;
  const matrizIgf16Usd = matrizPrizesUsd * 0.16;

  return (
    <div className="space-y-6">
      {/* ====================================================================
          HEADER DEL MÓDULO 4 (TRIBUTOS & PROYECCIONES RIFAS DIGITALES)
      ==================================================================== */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-purple-100 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[11px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  Módulo 4 • Tributos y Proyecciones de Rifas Digitales
                </span>
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  Operadores Permanentes vs. Riferos Ocasionales (Mayoría)
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Recaudación Real CONALOT + SENIAT • Canal Digital (Sin Taquillas ni Licencias)
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-slate-600 dark:text-slate-400">BCV:</span>
              <strong className="text-amber-700 dark:text-amber-300 tabular-nums">
                Bs. {formatBs(bcvRate, 2)}
              </strong>
              <button
                type="button"
                onClick={fetchBcvRate}
                disabled={isFetchingBcv}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 rounded text-slate-600 dark:text-slate-400 cursor-pointer"
                title="Actualizar tasa BCV"
              >
                <RotateCcw
                  className={`w-3.5 h-3.5 ${isFetchingBcv ? "animate-spin" : ""}`}
                />
              </button>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {copiedCsv ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Resumen Copiado</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Copiar Proyección CSV</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4 SUBPESTAÑAS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-4">
          <button
            type="button"
            onClick={() => setActiveSubTab("proyecciones_rifas")}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
              activeSubTab === "proyecciones_rifas"
                ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Sliders className="w-4 h-4 shrink-0" />
            <span className="truncate">1. Proyecciones Mercado Real</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("matriz_tributaria")}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
              activeSubTab === "matriz_tributaria"
                ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Table className="w-4 h-4 shrink-0" />
            <span className="truncate">2. Matriz Tributaria Digital</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("entes_detalle")}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
              activeSubTab === "entes_detalle"
                ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Landmark className="w-4 h-4 shrink-0" />
            <span className="truncate">3. Entes: CONALOT / SENIAT</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("colision_legal")}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
              activeSubTab === "colision_legal"
                ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Gavel className="w-4 h-4 shrink-0" />
            <span className="truncate">4. Colisión Prov. 093 y Legal</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          SUBPESTAÑA 1: SIMULADOR DE PROYECCIONES DEL MERCADO REAL DIGITAL
      ==================================================================== */}
      {activeSubTab === "proyecciones_rifas" && (
        <div className="space-y-6">
          {/* Panel de Controles Demográficos Reales (SIN Taquillas ni Comercializadoras) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Sliders className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                <span>
                  Parámetros Demográficos del Mercado Digital (Actores Independientes)
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono">
                {[30, 90, 180, 365].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setHorizonteDias(d)}
                    className={`px-2.5 py-1 rounded-md border font-bold cursor-pointer ${
                      horizonteDias === d
                        ? "bg-purple-600 text-white border-purple-600"
                        : "bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {d}d
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
              {/* Control 1: Operadores Permanentes (Minoría) */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400 font-sans font-semibold">
                    Operadores Permanentes:
                  </span>
                  <strong className="text-purple-700 dark:text-purple-400">
                    {numOperadoresPermanentes} ops
                  </strong>
                </div>
                <input
                  type="range"
                  min={2}
                  max={60}
                  value={numOperadoresPermanentes}
                  onChange={(e) =>
                    setNumOperadoresPermanentes(Number(e.target.value))
                  }
                  className="w-full accent-purple-600 cursor-pointer"
                />
                <div className="flex justify-between items-center text-[10.5px] text-slate-600 dark:text-slate-400">
                  <span>Rifas/mes c/u:</span>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={rifasMesPorOperador}
                    onChange={(e) =>
                      setRifasMesPorOperador(
                        Math.max(1, Number(e.target.value) || 1)
                      )
                    }
                    className="w-12 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-center font-bold"
                  />
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">
                  RUNLOT Anual + pago c/ rifa • Sorteo propio o Táchira ({rifasPermanentesMes}/mes)
                </div>
              </div>

              {/* Control 2: Riferos Ocasionales (MAYORÍA DEL MERCADO) */}
              <div className="p-3.5 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/60 space-y-2">
                <div className="flex justify-between">
                  <span className="text-purple-900 dark:text-purple-300 font-sans font-bold">
                    Riferos Ocasionales / Mes:
                  </span>
                  <strong className="text-purple-800 dark:text-purple-300">
                    {rifasOcasionalesMes} rifas
                  </strong>
                </div>
                <input
                  type="range"
                  min={20}
                  max={400}
                  step={10}
                  value={rifasOcasionalesMes}
                  onChange={(e) =>
                    setRifasOcasionalesMes(Number(e.target.value))
                  }
                  className="w-full accent-purple-600 cursor-pointer"
                />
                <div className="text-[10.5px] font-bold text-purple-800 dark:text-purple-300">
                  {pctOcasionalesMercado}% del volumen total del mercado
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 font-sans">
                  Independientes • RUNLOT Ocasional • Solo sorteos Lotería del Táchira
                </div>
              </div>

              {/* Control 3: Cuórum de Venta Efectiva (Art. 20 - 70%) */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400 font-sans font-semibold">
                    Cuórum Venta (Art. 20):
                  </span>
                  <strong
                    className={
                      cuorumVentaPct < 70
                        ? "text-rose-700 dark:text-rose-400"
                        : "text-emerald-700 dark:text-emerald-400"
                    }
                  >
                    {cuorumVentaPct}%
                  </strong>
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  value={cuorumVentaPct}
                  onChange={(e) => setCuorumVentaPct(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="text-[10px] font-sans">
                  {cuorumVentaPct < 70 ? (
                    <span className="text-rose-700 dark:text-rose-400 font-bold">
                      Bajo 70% mínimo legal (Art. 20) — Suspensión obligatoria
                    </span>
                  ) : (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      Cumple mínimo 70% (Art. 20) — Sorteos válidos
                    </span>
                  )}
                </div>
              </div>

              {/* Control 4: Mix Triples ($30) vs Menor ($5) */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400 font-sans font-semibold">
                    Mix Modalidades:
                  </span>
                  <strong className="text-slate-900 dark:text-white">
                    {pctTriplesMix}% / {100 - pctTriplesMix}%
                  </strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={pctTriplesMix}
                  onChange={(e) => setPctTriplesMix(Number(e.target.value))}
                  className="w-full accent-purple-600 cursor-pointer"
                />
                <div className="text-[10.5px] text-slate-600 dark:text-slate-400 flex justify-between">
                  <span>Triples ($30): {sorteosTriples}</span>
                  <span>Menor ($5): {sorteosSuper}</span>
                </div>
                <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-600 dark:text-slate-400 font-sans font-semibold">
                      Premio Principal ($ USD / Veh.):
                    </span>
                    <strong className="text-blue-700 dark:text-blue-400">
                      {pctPremioMonetarioUsd}% USD / {100 - pctPremioMonetarioUsd}% Veh.
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={pctPremioMonetarioUsd}
                    onChange={(e) =>
                      setPctPremioMonetarioUsd(Number(e.target.value))
                    }
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">
                  Total en {horizonteDias}d: <strong>{totalRifasPeriodo} rifas</strong> ({totalRifasMes}/mes)
                </div>
              </div>
            </div>
          </div>

          {/* 4 TARJETAS KPI CONSOLIDADAS DEL PERÍODO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm font-mono">
              <span className="text-[10.5px] uppercase font-bold text-slate-500 dark:text-slate-400">
                Venta Digital Captada ({horizonteDias}d)
              </span>
              <div className="text-xl font-black text-slate-900 dark:text-white mt-1 tabular-nums">
                ${ventaEfectivaPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                Bs. {formatIntBs(ventaEfectivaPeriodoBs)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-1">
                100% directa (Instagram + WhatsApp → Call Center)
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800/60 shadow-sm font-mono">
              <span className="text-[10.5px] uppercase font-bold text-purple-700 dark:text-purple-400">
                CONALOT (RUNLOT + 5% GGR)
              </span>
              <div className="text-xl font-black text-purple-800 dark:text-purple-300 mt-1 tabular-nums">
                ${totalConalotReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                Bs. {formatIntBs(totalConalotReformaUsd * bcvRate)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans mt-1">
                RUNLOT Anual ({numOperadoresPermanentes}) + Ocasionales ({totalRifasOcasionalesPeriodo}) + GGR
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/60 shadow-sm font-mono">
              <span className="text-[10.5px] uppercase font-bold text-emerald-700 dark:text-emerald-400">
                SENIAT (10% GGR + 16% IGF)
              </span>
              <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                ${totalSeniatReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                Bs. {formatIntBs(totalSeniatReformaBs)}
              </div>
              <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-sans mt-1">
                Incluye ${retencionIgfTotalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} de 16% IGF (Art. 18)
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm font-mono">
              <span className="text-[10.5px] uppercase font-bold text-slate-600 dark:text-slate-400">
                Licencias Externas / IOBPAS
              </span>
              <div className="text-xl font-black text-slate-700 dark:text-slate-300 mt-1 tabular-nums">
                $0 USD (Bs. 0,00)
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                0 Taquillas • 0 Comercializadoras
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-sans mt-1">
                CONALOT asumió el control total del sector rifas
              </div>
            </div>
          </div>

          {/* Comparativa de Sostenibilidad del Sector (Vigente vs Reforma) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-rose-700 dark:text-rose-400">
                  Balance Sector Privado — Esquema Vigente (Facial)
                </span>
                <TrendingDown className="w-4 h-4 text-rose-700 dark:text-rose-400" />
              </div>
              <div className="text-2xl font-black font-mono text-rose-700 dark:text-rose-400 tabular-nums">
                {balanceSectorVigenteUsd < 0 ? "-" : "+"}$
                {Math.abs(balanceSectorVigenteUsd).toLocaleString("es-VE", {
                  maximumFractionDigits: 0,
                })}{" "}
                USD
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Al cobrar 7% anticipado s/ emisión + pago fijo por cada rifa + 10% SENIAT s/ venta bruta, tanto Operadores Permanentes como Riferos Ocasionales operan en pérdidas o empujados a la informalidad en redes sociales.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
                  Balance Sector Privado — Reforma GGR + SCFD Digital
                </span>
                <TrendingUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                {balanceSectorReformaUsd < 0 ? "-" : "+"}$
                {Math.abs(balanceSectorReformaUsd).toLocaleString("es-VE", {
                  maximumFractionDigits: 0,
                })}{" "}
                USD
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                El Estado (CONALOT + SENIAT) recauda{" "}
                <strong className="font-mono text-emerald-700 dark:text-emerald-400">
                  ${aporteTotalEstadoReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD (Bs. {formatIntBs(aporteTotalEstadoReformaBs)})
                </strong>{" "}
                de forma real y trazada vía API SCFD sin quebrar a los organizadores digitales.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBPESTAÑA 2: MATRIZ TRIBUTARIA DIGITAL POR TIRAJE
      ==================================================================== */}
      {activeSubTab === "matriz_tributaria" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Matriz Tributaria por Tiraje Emitido (100% Digital • Sin Taquillas)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Comparativa exacta de cargas fiscales sobre 1 tiraje completo bajo control exclusivo CONALOT y SENIAT.
              </p>
            </div>
            <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono">
              {(
                [
                  ["triples", "Triples ($30k)"],
                  ["supergana", "Menor ($50k)"],
                  ["ambas", "Ambas ($80k)"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedMatrizModality(id)}
                  className={`px-3 py-1 rounded font-bold cursor-pointer ${
                    selectedMatrizModality === id
                      ? "bg-purple-600 text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 px-4 font-bold">Concepto Tributario / Ente</th>
                  <th className="py-3 px-4 font-bold bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border-x border-slate-200 dark:border-slate-800">
                    Esquema Vigente (CONALOT 2025-001)
                  </th>
                  <th className="py-3 px-4 font-bold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                    Reforma Propuesta (GGR CIAT + SCFD)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    Venta Digital Directa (IG/WhatsApp → Call Center)
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white tabular-nums">
                    ${matrizEmissionUsd.toLocaleString()} USD (Bs. {formatIntBs(matrizEmissionUsd * bcvRate)})
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-slate-900 dark:text-white tabular-nums">
                    ${matrizEmissionUsd.toLocaleString()} USD (GGR: ${matrizGgrUsd.toLocaleString()} USD)
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    CONALOT — RUNLOT Permanente (Anual + c/ Rifa) o Ocasional
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                    7% s/ Emisión (${(matrizEmissionUsd * 0.07).toLocaleString()}) + Tasas RUNLOT
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    5% s/ GGR Real (${(matrizGgrUsd * 0.05).toLocaleString()}) + RUNLOT Unificado
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    SENIAT — Impuesto Actividad de Juego
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                    10% s/ Facial Bruto (${(matrizEmissionUsd * 0.1).toLocaleString()} USD)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    10% s/ GGR Real (${(matrizGgrUsd * 0.1).toLocaleString()} USD)
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    SENIAT — Retención 16% IGF s/ Premios (Art. 18)
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white tabular-nums">
                    ${matrizIgf16Usd.toLocaleString()} USD (Sin trazabilidad digital)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ${matrizIgf16Usd.toLocaleString()} USD (Modelo 3 automático SCFD)
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    Licencias Externas / Taquillas POS / IOBPAS
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                    $0 USD (CONALOT asumió el control total)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                    $0 USD (Operación 100% digital sin taquillas)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBPESTAÑA 3: DETALLE DE ENTES (CONALOT, SENIAT, 0 LICENCIAS)
      ==================================================================== */}
      {activeSubTab === "entes_detalle" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800/60 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-purple-800 dark:text-purple-400 font-bold text-sm">
              <Landmark className="w-5 h-5" />
              <span>CONALOT (Control Exclusivo)</span>
            </div>
            <div className="text-2xl font-black font-mono text-slate-900 dark:text-white tabular-nums">
              ${totalConalotReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
            </div>
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3">
              <div className="flex justify-between font-mono">
                <span>RUNLOT Permanente Anual:</span>
                <strong className="text-slate-900 dark:text-white">
                  ${conalotRunlotAnualPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between font-mono">
                <span>RUNLOT Ocasional ({totalRifasOcasionalesPeriodo} ev.):</span>
                <strong className="text-slate-900 dark:text-white">
                  ${conalotRunlotOcasionalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between font-mono">
                <span>Aporte 5% s/ GGR Real:</span>
                <strong className="text-purple-700 dark:text-purple-400">
                  ${conalotAporte5GgrReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/60 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
              <ShieldCheck className="w-5 h-5" />
              <span>SENIAT (Tesoro Nacional)</span>
            </div>
            <div className="text-2xl font-black font-mono text-slate-900 dark:text-white tabular-nums">
              ${totalSeniatReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
            </div>
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3">
              <div className="flex justify-between font-mono">
                <span>Impuesto 10% s/ GGR Real:</span>
                <strong className="text-slate-900 dark:text-white">
                  ${seniatGgrReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between font-mono">
                <span>16% IGF Premios Monetarios USD ({pctPremioMonetarioUsd}%):</span>
                <strong className="text-blue-700 dark:text-blue-400">
                  ${retencionIgfMonetarioPrincipalUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between font-mono">
                <span>16% IGF Vehículos Especie ({100 - pctPremioMonetarioUsd}%):</span>
                <strong className="text-emerald-700 dark:text-emerald-400">
                  ${retencionIgfVehiculosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between font-mono">
                <span>16% IGF Secundarios Metálico:</span>
                <strong className="text-emerald-700 dark:text-emerald-400">
                  ${retencionIgfMetalicoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold text-sm">
              <Info className="w-5 h-5" />
              <span>Licencias Externas / IOBPAS</span>
            </div>
            <div className="text-2xl font-black font-mono text-slate-700 dark:text-slate-300 tabular-nums">
              $0 USD (Bs. 0,00)
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3 leading-relaxed">
              Las rifas digitales <strong>no pagan licencias de ningún tipo</strong> (ni patentes de agencias/taquillas ni royalties a IOBPAS) porque <strong>CONALOT asumió el control total</strong>. Los riferos ocasionales toman los resultados oficiales de la Lotería del Táchira directamente.
            </p>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBPESTAÑA 4: COLISIÓN PROVIDENCIA 093, FACTURACIÓN DIGITAL Y SORTEOS
      ==================================================================== */}
      {activeSubTab === "colision_legal" && (
        <div className="space-y-6">
          {/* Banner Principal: Colisión Providencia SNAT/2026/00093 con Canales Digitales */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-sm">
                <Gavel className="w-5 h-5" />
                <span>
                  Análisis de Colisión: Providencia SNAT/2026/00093 (Prov. 093) vs. Facturación Digital en Canales Digitales
                </span>
              </div>
              <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                G.O. N.° 43.484 (21/10/2026) • Plena vigencia: Abril 2027 (180 días)
              </span>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              La <strong>Providencia SNAT/2026/00093</strong> (derogatoria de la Prov. 0071 de 2011) consagra la libre elección hacia medios digitales junto con las <strong>Providencias 00102 y 00121</strong> (Imprentas Digitales). Sin embargo, al aplicarla al mercado real de <strong>rifas digitales (Instagram + WhatsApp → Call Center)</strong>, se producen <strong>5 colisiones jurídicas y técnicas directas</strong>:
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3 px-4 font-bold w-3/12">Punto de Colisión (Prov. 093)</th>
                    <th className="py-3 px-4 font-bold w-4.5/12 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border-x border-slate-200 dark:border-slate-800">
                      Choque Normativo Actual en Canales Digitales
                    </th>
                    <th className="py-3 px-4 font-bold w-4.5/12 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                      Solución Propuesta (SCFD + Adecuación 180 Días)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      1. Art. 30 Prov. 093 (Impresora Fiscal y RIF IOBPAS)
                    </td>
                    <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      Redacción anclada a billetes preimpresos/impresoras fiscales de apuestas y exige estampar el RIF de una IOBPAS. En rifas digitales no hay taquilla ni licencia IOBPAS (CONALOT controla todo).
                    </td>
                    <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 text-slate-700 dark:text-slate-300">
                      Reconocer el <strong>Comprobante Digital SCFD</strong> como documento equivalente sectorial del Art. 30 identificado con el <strong>RUNLOT (Permanente u Ocasional)</strong> ante CONALOT.
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      2. Imprenta Digital (Prov. 102/121) vs. Riferos Ocasionales
                    </td>
                    <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      Exige contratar Imprenta Digital privada, asignar número de control por cada boleto de $5 (10.000 chats en WhatsApp) y mantener servidores en línea 10 años — inviable para el Rifero Ocasional (mayoría).
                    </td>
                    <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 text-slate-700 dark:text-slate-300">
                      El <strong>Hub SCFD en la nube</strong> emite números de control API y guarda la auditoría de 10 años de forma centralizada, permitiendo formalizar al Rifero Ocasional sin contratar imprenta privada.
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      3. Doble Peaje Tecnológico (CONALOT vs. SENIAT)
                    </td>
                    <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      CONALOT exige software homologado privado (1,5% s/ venta) y SENIAT exige Proveedor/Imprenta Digital (Prov. 093/121). Dos plataformas desconectadas duplican costos.
                    </td>
                    <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 text-slate-700 dark:text-slate-300">
                      <strong>Ventanilla API Única SCFD/RUNLOT:</strong> el Call Center reporta una sola vez por boleto digital y el switch replica simultáneamente a CONALOT y SENIAT.
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      4. Cobros y Premios en Divisas ($ USD) vs. Tasa BCV / IGTF
                    </td>
                    <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      Prov. 093 exige expresar el contravalor exacto en Bolívares a tasa oficial BCV y discriminar IGTF (3%) en operaciones en divisas (Zelle/efectivo USD) difíciles de controlar manualmente en WhatsApp.
                    </td>
                    <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 text-slate-700 dark:text-slate-300">
                      Estampado automático de <strong>Tasa Oficial BCV en vivo</strong> en cada boleto y en el <strong>Modelo 3</strong> (16% IGF retenido directo en premios USD o enterado previo en vehículos).
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      5. Factura Digital s/ Valor Facial vs. Base GGR (CIAT)
                    </td>
                    <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      Facturar el 100% del boleto en el Libro de Ventas Digital computa como ingreso propio el dinero destinado a pagar el 70%–73% en premios (vehículos o dólares en efectivo).
                    </td>
                    <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 text-slate-700 dark:text-slate-300">
                      Discriminación contable en el comprobante SCFD: fondos de premios en custodia y <strong>Base Imponible exclusiva sobre GGR Real (Venta − Premios)</strong>.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-purple-800 dark:text-purple-400 font-bold text-sm">
                <Ticket className="w-5 h-5" />
                <span>Operador Permanente vs. Rifero Ocasional (Independientes)</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                <li>
                  <strong>Operador de Rifas (RUNLOT Permanente):</strong> Independiente del rifero ocasional. Paga su <strong>RUNLOT anual ($1.000)</strong> y, aun así, debe pagar por <strong>cada rifa individual</strong> que realiza. Tiene facultad para <strong>crear su propio sorteo</strong> o usar los de la <strong>Lotería del Táchira</strong>.
                </li>
                <li>
                  <strong>Rifero Ocasional (RUNLOT Ocasional):</strong> Es la <strong>mayoría real del mercado</strong>. Actúa de forma independiente pagando <strong>$1.000 por evento puntual</strong>. <strong>No crea sorteos propios</strong>: toma obligatoriamente los resultados de la Lotería del Táchira (Triple Táchira / Súper Gana).
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-sm">
                <AlertTriangle className="w-5 h-5" />
                <span>Traba Operativa (Arts. 20 y 25) y Premios en Especie vs. USD</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                <li>
                  <strong>Contradicción del Art. 25 en Riferos Ocasionales:</strong> Al no poder crear sorteo propio y depender del sorteo único diario de la Lotería del Táchira, si el número ganador no se vendió resulta imposible repetir el sorteo oficial el mismo día.
                </li>
                <li>
                  <strong>Premios Monetarios en Dólares vs. Especie:</strong> En premios en efectivo/USD el 16% IGF es 100% divisible y se retiene directo en la fuente (entregando el 84% neto); en vehículos en especie exige entero previo del 16% para emitir Modelo 3 y suscribir Acta (Art. 25).
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
