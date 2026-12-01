"use client";

import React, { useState, useEffect } from "react";
import { formatBs, formatIntBs } from "@/lib/cryptoUtils";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Car,
  Check,
  DollarSign,
  Download,
  Gavel,
  Info,
  Landmark,
  ShieldCheck,
  Sliders,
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
  | "proyecciones_rifas"
  | "matriz_tributaria"
  | "entes_detalle"
  | "colision_legal";

export const Module4RifasTributosProyeccionView: React.FC<
  Module4RifasTributosProyeccionViewProps
> = () => {
  const [activeSubTab, setActiveSubTab] =
    useState<RifasSubTabId>("proyecciones_rifas");

  // Tasa BCV Oficial en vivo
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

  // Selector de modalidad para la Matriz Tributaria
  const [selectedMatrizModality, setSelectedMatrizModality] = useState<
    "triples" | "supergana" | "ambas"
  >("ambas");

  // =========================================================================
  // PARÁMETROS SIMÉTRICOS DEL MERCADO DIGITAL (ACTORES INDEPENDIENTES)
  // =========================================================================
  const [rifasPermanentesMes, setRifasPermanentesMes] = useState<number>(12); // Operadores Permanentes (minoría)
  const [rifasOcasionalesMes, setRifasOcasionalesMes] = useState<number>(180); // Riferos Ocasionales (mayoría)
  const [pctPremioMonetarioUsd, setPctPremioMonetarioUsd] =
    useState<number>(40); // % Rifas con pago monetario USD (aparte)
  const [cuorumVentaPct, setCuorumVentaPct] = useState<number>(85); // Cuórum mínimo 70% Art. 20
  const [pctTriplesMix, setPctTriplesMix] = useState<number>(30); // 30% Triples / 70% Menor
  const [priceTriplesUsd, setPriceTriplesUsd] = useState<number>(30); // Precio boleto 1.000 números ($)
  const [priceSuperUsd, setPriceSuperUsd] = useState<number>(5); // Precio boleto 10.000 números ($)
  const [horizonteDias, setHorizonteDias] = useState<number>(30); // 30d / 90d / 180d / 365d
  const [copiedCsv, setCopiedCsv] = useState<boolean>(false);

  // Tarifas referenciales CONALOT (en USD)
  const runlotAnualUsd = 1000; // RUNLOT Permanente Anual ($1.000)
  const pagoFijoPorRifaPermanenteUsd = 500; // Pago adicional por cada rifa realizada
  const runlotOcasionalEventoUsd = 1000; // RUNLOT Ocasional por evento ($1.000)

  // Operadores activos estimados (promedio 2 rifas/mes por operador permanente)
  const numOperadoresPermanentes = Math.max(
    1,
    Math.round(rifasPermanentesMes / 2)
  );

  // Datos base dinámicos según precios editables de tickets
  const totalTriplesEmissionUsd = 1000 * priceTriplesUsd; // 1.000 x precio editable
  const vehTriplesPrizeUsd = totalTriplesEmissionUsd * 0.7; // 70%
  const totalTriplesPrizesUsd = vehTriplesPrizeUsd + 1000; // 70% + $1k metálico

  const totalSuperEmissionUsd = 10000 * priceSuperUsd; // 10.000 x precio editable
  const vehSuperPrizeUsd = totalSuperEmissionUsd * 0.7; // 70%
  const totalSuperPrizesUsd = vehSuperPrizeUsd + 1000; // 70% + $1k metálico

  // =========================================================================
  // CÁLCULOS DEL MERCADO EN EL PERÍODO
  // =========================================================================
  const mesesProyeccion = horizonteDias / 30;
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
  const pctPermanentesMercado = Math.max(0, 100 - pctOcasionalesMercado);

  // Distribución por modalidad ($30 vs $5)
  const sorteosTriples = Math.round((totalRifasPeriodo * pctTriplesMix) / 100);
  const sorteosSuper = Math.max(0, totalRifasPeriodo - sorteosTriples);

  // Distribución APARTE: Rifas Monetarias ($ USD) vs. Rifas Especie (Vehículos)
  const monetarioRatio = pctPremioMonetarioUsd / 100;
  const especieRatio = 1 - monetarioRatio;
  const rifasMonetariasPeriodo = Math.round(totalRifasPeriodo * monetarioRatio);
  const rifasEspeciePeriodo = Math.max(
    0,
    totalRifasPeriodo - rifasMonetariasPeriodo
  );

  // Emisión Autorizada y Venta Digital Efectiva
  const emisionTotalPeriodoUsd =
    sorteosTriples * totalTriplesEmissionUsd +
    sorteosSuper * totalSuperEmissionUsd;
  const cuorumRatio = cuorumVentaPct / 100;
  const ventaEfectivaPeriodoUsd = emisionTotalPeriodoUsd * cuorumRatio;
  const ventaEfectivaPeriodoBs = ventaEfectivaPeriodoUsd * bcvRate;

  // Ventas separadas: Especie vs. Pagos Monetarios USD
  const ventaEspecieUsd = ventaEfectivaPeriodoUsd * especieRatio;
  const ventaMonetarioUsd = ventaEfectivaPeriodoUsd * monetarioRatio;

  // Premios totales y separados
  const premiosPrincipalesPeriodoUsd =
    sorteosTriples * vehTriplesPrizeUsd + sorteosSuper * vehSuperPrizeUsd;
  const premiosSecundariosPeriodoUsd = totalRifasPeriodo * 1000;
  const costoTotalPremiosPeriodoUsd =
    premiosPrincipalesPeriodoUsd + premiosSecundariosPeriodoUsd;

  const premiosEspecieVehiculosUsd = premiosPrincipalesPeriodoUsd * especieRatio;
  const premiosMonetariosPrincipalesUsd =
    premiosPrincipalesPeriodoUsd * monetarioRatio;

  // GGR Real
  const ggrRealPeriodoUsd = Math.max(
    0,
    ventaEfectivaPeriodoUsd - costoTotalPremiosPeriodoUsd
  );

  // --- RECAUDACIÓN CONALOT (CONTROL EXCLUSIVO • 0 LICENCIAS EXTERNAS) ---
  const conalotRunlotAnualPeriodoUsd =
    numOperadoresPermanentes * runlotAnualUsd * (mesesProyeccion / 12);
  const conalotRunlotOcasionalPeriodoUsd =
    totalRifasOcasionalesPeriodo * runlotOcasionalEventoUsd;
  const conalotPagoPorRifaPermanenteVigenteUsd =
    totalRifasPermanentesPeriodo * pagoFijoPorRifaPermanenteUsd;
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
  const retencionIgfMetalicoUsd = premiosSecundariosPeriodoUsd * 0.16;
  const retencionIgfVehiculosUsd = premiosEspecieVehiculosUsd * 0.16;
  const retencionIgfMonetarioPrincipalUsd =
    premiosMonetariosPrincipalesUsd * 0.16;
  const netoEntregadoMonetarioUsd =
    premiosMonetariosPrincipalesUsd - retencionIgfMonetarioPrincipalUsd;
  const igtfContingenciaMonetarioUsd = netoEntregadoMonetarioUsd * 0.03;

  const retencionIgfTotalPeriodoUsd =
    retencionIgfMetalicoUsd +
    retencionIgfVehiculosUsd +
    retencionIgfMonetarioPrincipalUsd;

  const seniatGgrReformaUsd = ggrRealPeriodoUsd * 0.1;
  const seniatFacialVigenteUsd = ventaEfectivaPeriodoUsd * 0.1;

  const totalSeniatReformaUsd =
    seniatGgrReformaUsd + retencionIgfTotalPeriodoUsd;
  const totalSeniatReformaBs = totalSeniatReformaUsd * bcvRate;

  const aporteTotalEstadoReformaUsd =
    totalConalotReformaUsd + totalSeniatReformaUsd;
  const aporteTotalEstadoReformaBs = aporteTotalEstadoReformaUsd * bcvRate;

  // Balance Consolidado del Sector Privado
  const digitalOpexPeriodoUsd = ventaEfectivaPeriodoUsd * 0.08;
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
      `Horizonte: ${horizonteDias} dias`,
      `Tasa BCV: Bs. ${bcvRate}`,
      `Operadores Permanentes: ${totalRifasPermanentesPeriodo} rifas (${pctPermanentesMercado}% • ~${numOperadoresPermanentes} ops)`,
      `Riferos Ocasionales: ${totalRifasOcasionalesPeriodo} rifas (${pctOcasionalesMercado}%)`,
      `Rifas Premio Especie (Vehiculos): ${rifasEspeciePeriodo} rifas | Venta: $${ventaEspecieUsd.toFixed(0)} | 16% IGF Deposito Previo: $${retencionIgfVehiculosUsd.toFixed(0)}`,
      `Rifas Pagos Monetarios (USD): ${rifasMonetariasPeriodo} rifas | Venta: $${ventaMonetarioUsd.toFixed(0)} | 16% IGF Retencion Directa: $${retencionIgfMonetarioPrincipalUsd.toFixed(0)} | Neto 84% Ganadores: $${netoEntregadoMonetarioUsd.toFixed(0)}`,
      `CONALOT (Reforma): $${totalConalotReformaUsd.toFixed(0)} USD [RUNLOT Anual: $${conalotRunlotAnualPeriodoUsd.toFixed(0)} | RUNLOT Ocasional: $${conalotRunlotOcasionalPeriodoUsd.toFixed(0)} | Aporte 5% GGR: $${conalotAporte5GgrReformaUsd.toFixed(0)}]`,
      `SENIAT (10% GGR + 16% IGF): $${totalSeniatReformaUsd.toFixed(0)} USD`,
      `Licencias Externas / IOBPAS: $0 USD`,
      `Balance Privado Vigente: $${balanceSectorVigenteUsd.toFixed(0)} USD`,
      `Balance Privado Reforma GGR: $${balanceSectorReformaUsd.toFixed(0)} USD`,
    ].join("\n");

    navigator.clipboard.writeText(csvLines);
    setCopiedCsv(true);
    setTimeout(() => setCopiedCsv(false), 2500);
  };

  // Matriz por unidad (Subpestaña 2)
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
    <div className="space-y-5">
      {/* ====================================================================
          HEADER COMPACTO Y NAVEGACIÓN DE 4 SUBPESTAÑAS
      ==================================================================== */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-100 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                Tributos y Proyecciones de Rifas Digitales (CONALOT • SENIAT)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Canal 100% digital (Instagram + WhatsApp → Call Center) • 0 taquillas • 0 licencias externas
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              {(
                [
                  [30, "30 Días"],
                  [90, "90 Días"],
                  [180, "180 Días"],
                  [365, "365 Días"],
                ] as const
              ).map(([d, label]) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setHorizonteDias(d)}
                  className={`px-4 py-2 rounded-lg text-sm font-mono font-extrabold cursor-pointer transition-all ${
                    horizonteDias === d
                      ? "bg-purple-600 text-white shadow-md ring-2 ring-purple-400/40"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-purple-50 dark:hover:bg-slate-800 hover:text-purple-800 dark:hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-mono font-bold flex items-center gap-2 cursor-pointer shadow-xs"
            >
              {copiedCsv ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>CSV</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4 SUBPESTAÑAS LIMPIAS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          {(
            [
              ["proyecciones_rifas", "1. Proyecciones Mercado", Sliders],
              ["matriz_tributaria", "2. Matriz por Tiraje", Table],
              ["entes_detalle", "3. Entes: CONALOT / SENIAT", Landmark],
              ["colision_legal", "4. Colisión Prov. 093", Gavel],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSubTab(id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
                activeSubTab === id
                  ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                  : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ====================================================================
          SUBPESTAÑA 1: PROYECCIONES DEL MERCADO REAL (ULTRA-ESCANEABLE)
      ==================================================================== */}
      {activeSubTab === "proyecciones_rifas" && (
        <div className="space-y-5">
          {/* 5 TARJETAS DE CONTROL SIMÉTRICAS (PERMANENTES = OCASIONALES + MONETARIAS USD APARTE) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3 text-xs font-mono">
            {/* 1. Operadores Permanentes / Mes — IDÉNTICA A RIFEROS OCASIONALES */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300 font-sans font-bold">
                  Operadores Permanentes / Mes:
                </span>
                <strong className="text-purple-700 dark:text-purple-400 tabular-nums">
                  {rifasPermanentesMes} rifas
                </strong>
              </div>
              <input
                type="range"
                min={2}
                max={60}
                step={2}
                value={rifasPermanentesMes}
                onChange={(e) => setRifasPermanentesMes(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {pctPermanentesMercado}% del mercado (~{numOperadoresPermanentes} ops)
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">
                RUNLOT Anual ($1k) + c/ rifa • Propio o Táchira
              </div>
            </div>

            {/* 2. Riferos Ocasionales / Mes (MAYORÍA) */}
            <div className="p-3.5 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/60 shadow-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-purple-900 dark:text-purple-300 font-sans font-bold">
                  Riferos Ocasionales / Mes:
                </span>
                <strong className="text-purple-800 dark:text-purple-300 tabular-nums">
                  {rifasOcasionalesMes} rifas
                </strong>
              </div>
              <input
                type="range"
                min={20}
                max={400}
                step={10}
                value={rifasOcasionalesMes}
                onChange={(e) => setRifasOcasionalesMes(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <div className="text-[11px] font-bold text-purple-800 dark:text-purple-300">
                {pctOcasionalesMercado}% del mercado (Mayoría)
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-sans">
                RUNLOT Ocasional ($1k) • Solo Lot. Táchira
              </div>
            </div>

            {/* 3. Rifas con Pagos Monetarios ($ USD) — TARJETA INDEPENDIENTE APARTE */}
            <div className="p-3.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/60 shadow-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-blue-900 dark:text-blue-300 font-sans font-bold">
                  Pagos Monetarios ($ USD):
                </span>
                <strong className="text-blue-700 dark:text-blue-400 tabular-nums">
                  {pctPremioMonetarioUsd}%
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
              <div className="text-[11px] font-bold text-blue-800 dark:text-blue-300">
                {rifasMonetariasPeriodo} rifas USD • {rifasEspeciePeriodo} Vehículos
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-sans">
                Divisible • Retención directa 16% IGF (84% neto)
              </div>
            </div>

            {/* 4. Cuórum de Venta (Art. 20) */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300 font-sans font-bold">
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
              <div className="text-[11px] font-bold">
                {cuorumVentaPct < 70 ? (
                  <span className="text-rose-700 dark:text-rose-400">
                    Bajo 70% — Suspensión Art. 20
                  </span>
                ) : (
                  <span className="text-emerald-700 dark:text-emerald-400">
                    Cumple mínimo legal 70%
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-sans">
                Total en {horizonteDias}d: <strong>{totalRifasPeriodo} rifas</strong> ({totalRifasMes}/mes)
              </div>
            </div>

            {/* 5. Mix y Precios de Tickets Editables */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300 font-sans font-bold">
                  Mix ${priceTriplesUsd} / ${priceSuperUsd}:
                </span>
                <strong className="text-slate-900 dark:text-white tabular-nums">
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
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <label className="flex items-center justify-between gap-1 px-1.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10.5px]">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">3C $</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    step={1}
                    value={priceTriplesUsd}
                    onChange={(e) =>
                      setPriceTriplesUsd(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-12 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-1 py-0.5 text-right font-bold text-slate-900 dark:text-white tabular-nums"
                    title="Precio del boleto de 3 cifras (1.000 números)"
                  />
                </label>
                <label className="flex items-center justify-between gap-1 px-1.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10.5px]">
                  <span className="text-slate-600 dark:text-slate-400 font-semibold">4C $</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    value={priceSuperUsd}
                    onChange={(e) =>
                      setPriceSuperUsd(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-12 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-1 py-0.5 text-right font-bold text-slate-900 dark:text-white tabular-nums"
                    title="Precio del boleto de 4 cifras (10.000 números)"
                  />
                </label>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 flex justify-between tabular-nums">
                <span>Triples: {sorteosTriples} (${(totalTriplesEmissionUsd / 1000).toFixed(0)}k)</span>
                <span>Menor: {sorteosSuper} (${(totalSuperEmissionUsd / 1000).toFixed(0)}k)</span>
              </div>
            </div>
          </div>

          {/* BARRAS VISUALES DE PROPORCIÓN (COMPRENSIÓN EN 1 SEGUNDO) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="font-bold text-purple-800 dark:text-purple-300">
                  Riferos Ocasionales: {pctOcasionalesMercado}% ({totalRifasOcasionalesPeriodo} rifas)
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  Permanentes: {pctPermanentesMercado}% ({totalRifasPermanentesPeriodo})
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                <div
                  className="bg-purple-600 h-full transition-all"
                  style={{ width: `${pctOcasionalesMercado}%` }}
                />
                <div
                  className="bg-slate-500 dark:bg-slate-500 h-full transition-all"
                  style={{ width: `${pctPermanentesMercado}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="font-bold text-amber-700 dark:text-amber-400">
                  Vehículos (Especie): {100 - pctPremioMonetarioUsd}% ({rifasEspeciePeriodo} rifas)
                </span>
                <span className="font-bold text-blue-700 dark:text-blue-400">
                  Pagos Monetarios ($ USD): {pctPremioMonetarioUsd}% ({rifasMonetariasPeriodo} rifas)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                <div
                  className="bg-amber-500 h-full transition-all"
                  style={{ width: `${100 - pctPremioMonetarioUsd}%` }}
                />
                <div
                  className="bg-blue-600 h-full transition-all"
                  style={{ width: `${pctPremioMonetarioUsd}%` }}
                />
              </div>
            </div>
          </div>

          {/* BLOQUE COMPARATIVO APARTE: RIFAS EN ESPECIE (VEHÍCULOS) VS. PAGOS MONETARIOS ($ USD) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Tarjeta A: Rifas con Premio en Especie (Vehículos) */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/50 shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <Car className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Rifas con Premio en Especie (Vehículos 0 Km)</span>
                </div>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                  {rifasEspeciePeriodo} rifas ({100 - pctPremioMonetarioUsd}%)
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Venta Captada</span>
                  <strong className="text-slate-900 dark:text-white text-sm tabular-nums">
                    ${ventaEspecieUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Valor Vehículos</span>
                  <strong className="text-slate-900 dark:text-white text-sm tabular-nums">
                    ${premiosEspecieVehiculosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
                  <span className="text-[10px] text-amber-800 dark:text-amber-300 block font-bold">16% IGF (Depósito)</span>
                  <strong className="text-amber-800 dark:text-amber-300 text-sm tabular-nums">
                    ${retencionIgfVehiculosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                No divisible: ganador deposita 16% previo → Comprobante Modelo 3 + Acta de Entrega (Art. 25).
              </div>
            </div>

            {/* Tarjeta B: Rifas con Pagos Monetarios en Dólares ($ USD) — APARTE */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800/50 shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                  <DollarSign className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>Rifas con Pagos Monetarios ($ USD) — Aparte</span>
                </div>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                  {rifasMonetariasPeriodo} rifas ({pctPremioMonetarioUsd}%)
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Premios Brutos USD</span>
                  <strong className="text-slate-900 dark:text-white text-sm tabular-nums">
                    ${premiosMonetariosPrincipalesUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60">
                  <span className="text-[10px] text-rose-700 dark:text-rose-300 block font-bold">16% IGF (Directo)</span>
                  <strong className="text-rose-700 dark:text-rose-400 text-sm tabular-nums">
                    -${retencionIgfMonetarioPrincipalUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-300 block font-bold">84% Neto Ganador</span>
                  <strong className="text-emerald-700 dark:text-emerald-400 text-sm tabular-nums">
                    ${netoEntregadoMonetarioUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap justify-between gap-1">
                <span>Retención directa en fuente (sin depósito previo) • Entero Bs. BCV.</span>
                <span className="font-mono text-amber-700 dark:text-amber-400 font-semibold">
                  IGTF 3% ref.: ${igtfContingenciaMonetarioUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </span>
              </div>
            </div>
          </div>

          {/* 4 TARJETAS KPI DEL ESTADO Y MERCADO (CON DESGLOSE POR CONCEPTOS) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                  Venta Digital ({horizonteDias}d)
                </span>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  ${ventaEfectivaPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Bs. {formatIntBs(ventaEfectivaPeriodoBs)}
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400 font-sans">Premios totales:</span>
                  <strong className="text-slate-800 dark:text-slate-200 tabular-nums">
                    ${costoTotalPremiosPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400 font-sans">GGR Real (Base):</span>
                  <strong className="text-blue-700 dark:text-blue-400 tabular-nums">
                    ${ggrRealPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border-2 border-purple-200 dark:border-purple-800/70 font-mono flex flex-col justify-between shadow-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-purple-700 dark:text-purple-400">
                  CONALOT — Desglose por Conceptos
                </span>
                <div className="text-xl font-black text-purple-800 dark:text-purple-300 mt-0.5 tabular-nums">
                  ${totalConalotReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-purple-100 dark:border-purple-900/60 space-y-1 text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400 font-sans">
                    RUNLOT Anual (~{numOperadoresPermanentes} ops):
                  </span>
                  <strong className="text-slate-900 dark:text-white tabular-nums">
                    ${conalotRunlotAnualPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400 font-sans">
                    RUNLOT Ocasional ({totalRifasOcasionalesPeriodo}):
                  </span>
                  <strong className="text-slate-900 dark:text-white tabular-nums">
                    ${conalotRunlotOcasionalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400 font-sans">
                    Aporte 5% s/ GGR Real:
                  </span>
                  <strong className="text-purple-700 dark:text-purple-300 tabular-nums">
                    ${conalotAporte5GgrReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/60 font-mono flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">
                  SENIAT (10% GGR + 16% IGF)
                </span>
                <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                  ${totalSeniatReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-emerald-100 dark:border-emerald-900/50 space-y-1 text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400 font-sans">Impuesto 10% s/ GGR:</span>
                  <strong className="text-slate-900 dark:text-white tabular-nums">
                    ${seniatGgrReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400 font-sans">Retención 16% IGF:</span>
                  <strong className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ${retencionIgfTotalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </strong>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                  Licencias Externas / IOBPAS
                </span>
                <div className="text-xl font-black text-slate-700 dark:text-slate-300 mt-0.5 tabular-nums">
                  $0 USD
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1 text-[11px] font-sans text-slate-600 dark:text-slate-400">
                <div>Control exclusivo CONALOT</div>
                <div>0 Taquillas • 0 Royalties IOBPAS</div>
              </div>
            </div>
          </div>

          {/* VEREDICTO FINAL (ROJO VS. VERDE) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase text-rose-700 dark:text-rose-400">
                  Balance Sector Privado — Esquema Vigente (Facial)
                </span>
                <div className="text-2xl font-black font-mono text-rose-700 dark:text-rose-400 tabular-nums mt-0.5">
                  {balanceSectorVigenteUsd < 0 ? "-" : "+"}$
                  {Math.abs(balanceSectorVigenteUsd).toLocaleString("es-VE", {
                    maximumFractionDigits: 0,
                  })}{" "}
                  USD
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                  7% anticipado s/ emisión + 10% facial empujan el mercado a pérdidas o informalidad.
                </p>
              </div>
              <TrendingDown className="w-7 h-7 text-rose-600 dark:text-rose-400 shrink-0" />
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
                  Balance Sector Privado — Reforma GGR + SCFD Digital
                </span>
                <div className="text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                  {balanceSectorReformaUsd < 0 ? "-" : "+"}$
                  {Math.abs(balanceSectorReformaUsd).toLocaleString("es-VE", {
                    maximumFractionDigits: 0,
                  })}{" "}
                  USD
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                  Estado recauda{" "}
                  <strong className="font-mono text-emerald-700 dark:text-emerald-400">
                    ${aporteTotalEstadoReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
                  </strong>{" "}
                  (Bs. {formatIntBs(aporteTotalEstadoReformaBs)}) de forma sostenible.
                </p>
              </div>
              <TrendingUp className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBPESTAÑA 2: MATRIZ TRIBUTARIA DIGITAL POR TIRAJE
      ==================================================================== */}
      {activeSubTab === "matriz_tributaria" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Matriz Tributaria por Tiraje (100% Digital • Sin Taquillas)
            </h3>
            <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono">
              {(
                [
                  ["triples", `Triples ($${(totalTriplesEmissionUsd / 1000).toFixed(0)}k)`],
                  ["supergana", `Menor ($${(totalSuperEmissionUsd / 1000).toFixed(0)}k)`],
                  ["ambas", `Ambas ($${((totalTriplesEmissionUsd + totalSuperEmissionUsd) / 1000).toFixed(0)}k)`],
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
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    Venta Digital Directa (IG/WhatsApp → Call Center)
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white tabular-nums">
                    ${matrizEmissionUsd.toLocaleString()} USD
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-slate-900 dark:text-white tabular-nums">
                    ${matrizEmissionUsd.toLocaleString()} USD (GGR: ${matrizGgrUsd.toLocaleString()})
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    CONALOT — RUNLOT Permanente ($1k anual + c/ rifa) / Ocasional ($1k)
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                    7% s/ Emisión (${(matrizEmissionUsd * 0.07).toLocaleString()}) + RUNLOT
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    5% s/ GGR Real (${(matrizGgrUsd * 0.05).toLocaleString()}) + RUNLOT
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    SENIAT — Impuesto Actividad de Juego
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                    10% s/ Facial (${(matrizEmissionUsd * 0.1).toLocaleString()} USD)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    10% s/ GGR Real (${(matrizGgrUsd * 0.1).toLocaleString()} USD)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    SENIAT — Retención 16% IGF (Art. 18 — Especie o Monetario USD)
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white tabular-nums">
                    ${matrizIgf16Usd.toLocaleString()} USD (Sin trazabilidad API)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ${matrizIgf16Usd.toLocaleString()} USD (Modelo 3 automático SCFD)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    Licencias Externas / Taquillas POS / IOBPAS
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                    $0 USD (CONALOT asumió el control)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                    $0 USD (Operación 100% digital)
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800/60 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-purple-800 dark:text-purple-400 font-bold text-sm">
              <Landmark className="w-5 h-5" />
              <span>CONALOT (Control Exclusivo)</span>
            </div>
            <div className="text-2xl font-black font-mono text-slate-900 dark:text-white tabular-nums">
              ${totalConalotReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
            </div>
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3 font-mono">
              <div className="flex justify-between">
                <span>RUNLOT Anual (~{numOperadoresPermanentes} ops):</span>
                <strong className="text-slate-900 dark:text-white">
                  ${conalotRunlotAnualPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>RUNLOT Ocasional ({totalRifasOcasionalesPeriodo}):</span>
                <strong className="text-slate-900 dark:text-white">
                  ${conalotRunlotOcasionalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Aporte 5% s/ GGR:</span>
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
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3 font-mono">
              <div className="flex justify-between">
                <span>10% s/ GGR Real:</span>
                <strong className="text-slate-900 dark:text-white">
                  ${seniatGgrReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>16% IGF Monetarios USD ({pctPremioMonetarioUsd}%):</span>
                <strong className="text-blue-700 dark:text-blue-400">
                  ${retencionIgfMonetarioPrincipalUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>16% IGF Vehículos ({100 - pctPremioMonetarioUsd}%):</span>
                <strong className="text-amber-700 dark:text-amber-400">
                  ${retencionIgfVehiculosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>16% IGF Secundarios:</span>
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
              $0 USD
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3 leading-relaxed">
              No pagan licencias municipales ni royalties IOBPAS porque <strong>CONALOT asumió el control</strong>. Los riferos ocasionales toman el sorteo de la Lotería del Táchira directamente.
            </p>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBPESTAÑA 4: COLISIÓN PROVIDENCIA 093 (5 TARJETAS ULTRA-ESCANEABLES)
      ==================================================================== */}
      {activeSubTab === "colision_legal" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Gavel className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>5 Colisiones de Providencia SNAT/2026/00093 con Canales Digitales</span>
            </div>
            <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
              G.O. 43.484 • Vigencia plena: Abril 2027 (180 días)
            </span>
          </div>

          <div className="space-y-2.5">
            {[
              {
                title: "1. Art. 30 Prov. 093 (Impresora Fiscal y RIF IOBPAS)",
                clash:
                  "Exige impresora fiscal de apuestas y RIF de una IOBPAS; las rifas digitales no tienen taquilla ni licencia IOBPAS.",
                solution:
                  "Reconocer el Comprobante Digital SCFD como documento equivalente del Art. 30 identificado con el RUNLOT CONALOT.",
              },
              {
                title: "2. Imprenta Digital (Prov. 102/121) vs. Riferos Ocasionales",
                clash:
                  "Contratar Imprenta Digital + servidores 10 años por cada boleto de $5 en WhatsApp es inviable para el Rifero Ocasional (mayoría).",
                solution:
                  "El Hub SCFD en la nube asigna control API y resguardo 10 años centralizado sin obligar a imprenta privada por evento.",
              },
              {
                title: "3. Doble Peaje Tecnológico (CONALOT 1,5% vs. SENIAT)",
                clash:
                  "Software homologado privado CONALOT e Imprenta Digital SENIAT operan desconectados y duplican costos.",
                solution:
                  "Ventanilla API Única SCFD: el Call Center reporta 1 vez y el switch replica en tiempo real a CONALOT y SENIAT.",
              },
              {
                title: "4. Cobros y Premios en Dólares ($ USD) vs. BCV / IGTF",
                clash:
                  "Prov. 093 exige expresión exacta en Bs. a tasa BCV y control IGTF (3%) en divisas, imposible manualmente por chat.",
                solution:
                  "Estampado automático de Tasa BCV en vivo + Modelo 3 digital (retención 16% directa en premios USD o depósito en vehículos).",
              },
              {
                title: "5. Factura Digital sobre Valor Facial vs. Base GGR",
                clash:
                  "Facturar el 100% del boleto como ingreso propio ignora que 70%–73% sale en premios (vehículos o USD).",
                solution:
                  "Discriminación contable en SCFD: premios en custodia y tributación exclusiva sobre GGR Real (Venta − Premios).",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 items-center text-xs"
              >
                <div className="lg:col-span-3 font-bold text-slate-900 dark:text-white">
                  {item.title}
                </div>
                <div className="lg:col-span-4 p-2.5 rounded-lg bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 text-slate-700 dark:text-slate-300">
                  <span className="text-[10px] font-mono font-bold uppercase text-rose-700 dark:text-rose-400 block mb-0.5">
                    Choque Actual
                  </span>
                  {item.clash}
                </div>
                <div className="hidden lg:flex lg:col-span-1 justify-center text-slate-400">
                  <ArrowRight className="w-4 h-4" />
                </div>
                <div className="lg:col-span-4 p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40 text-slate-700 dark:text-slate-300">
                  <span className="text-[10px] font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400 block mb-0.5">
                    Solución SCFD
                  </span>
                  {item.solution}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="font-bold text-purple-800 dark:text-purple-400 flex items-center gap-1.5">
                <Ticket className="w-4 h-4" />
                <span>Actores Independientes y Origen de Sorteos</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>Operador Permanente:</strong> RUNLOT anual ($1k) + pago por cada rifa; crea sorteo propio o usa Lotería del Táchira.{" "}
                <strong>Rifero Ocasional (Mayoría):</strong> RUNLOT por evento ($1k); toma obligatoriamente sorteos de Lotería del Táchira.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Traba Art. 25 en Ocasionales</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Al depender del sorteo único diario del Táchira sin poder crear sorteo propio, resulta imposible repetir el sorteo el mismo día si el número ganador queda sin vender.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
