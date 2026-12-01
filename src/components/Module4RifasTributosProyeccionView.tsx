"use client";

import React, { useState, useEffect } from "react";
import { formatBs, formatIntBs } from "@/lib/cryptoUtils";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Copy,
  DollarSign,
  Download,
  Gavel,
  Landmark,
  Layers,
  Scale,
  ShieldCheck,
  Sliders,
  Store,
  Table,
  Ticket,
  TrendingUp,
} from "lucide-react";
import { RecordedRaffleTicket } from "@/types/simulator";

interface Module4RifasTributosProyeccionViewProps {
  onGoToPOS?: () => void;
  onGoToModule2?: () => void;
  emittedRaffleTickets?: RecordedRaffleTicket[];
}

type RifasSubTabId =
  | "tablas_hub"
  | "alcaldias"
  | "iobpas"
  | "seniat"
  | "conalot"
  | "proyecciones"
  | "colision_legal";

export const Module4RifasTributosProyeccionView: React.FC<
  Module4RifasTributosProyeccionViewProps
> = () => {
  const [activeSubTab, setActiveSubTab] =
    useState<RifasSubTabId>("proyecciones");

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

  // Selector de modalidad para Tablas Maestras (Tiraje unitario)
  const [selectedMatrizModality, setSelectedMatrizModality] = useState<
    "triples" | "supergana" | "ambas"
  >("ambas");

  // =========================================================================
  // PARÁMETROS DEL SIMULADOR MULTI-ACTOR DE RIFAS (100% SINCRONIZADOS)
  // =========================================================================
  const [rifasPermanentesMes, setRifasPermanentesMes] = useState<number>(12);
  const [rifasOcasionalesMes, setRifasOcasionalesMes] = useState<number>(180);
  const [cuorumVentaPct, setCuorumVentaPct] = useState<number>(85);
  const [pctTriplesMix, setPctTriplesMix] = useState<number>(30); // 30% Triples / 70% 4 Cifras
  const [priceTriplesUsd, setPriceTriplesUsd] = useState<number>(30);
  const [priceSuperUsd, setPriceSuperUsd] = useState<number>(5);
  const [pctPremioMonetarioUsd, setPctPremioMonetarioUsd] =
    useState<number>(40);
  const [horizonteDias, setHorizonteDias] = useState<number>(30);

  // Panel de Licencias, Brecha SENIAT y Coparticipación IOBPAS
  const [showCopartPanel, setShowCopartPanel] = useState<boolean>(false);
  const [informalidadActualPct, setInformalidadActualPct] =
    useState<number>(85);
  const [splitIobpasPct, setSplitIobpasPct] = useState<number>(60);
  const [splitAlcaldiasPct, setSplitAlcaldiasPct] = useState<number>(25);
  const [taquillasSharePct, setTaquillasSharePct] = useState<number>(25);
  const splitConalotPct = Math.max(0, 100 - splitIobpasPct - splitAlcaldiasPct);

  // Estados de copia / descarga
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [copiedCsv, setCopiedCsv] = useState<boolean>(false);

  // Tarifas referenciales (USD)
  const runlotAnualUsd = 1000;
  const pagoFijoPorRifaPermanenteUsd = 500;
  const runlotOcasionalEventoUsd = 1000;

  const numOperadoresPermanentes = Math.max(
    1,
    Math.round(rifasPermanentesMes / 2)
  );

  // Emisiones unitarias editables
  const totalTriplesEmissionUsd = 1000 * priceTriplesUsd;
  const vehTriplesPrizeUsd = totalTriplesEmissionUsd * 0.7;
  const totalTriplesPrizesUsd = vehTriplesPrizeUsd + 1000;

  const totalSuperEmissionUsd = 10000 * priceSuperUsd;
  const vehSuperPrizeUsd = totalSuperEmissionUsd * 0.7;
  const totalSuperPrizesUsd = vehSuperPrizeUsd + 1000;

  // =========================================================================
  // CÁLCULOS CONSOLIDADOS DEL PERÍODO (FUENTE ÚNICA DE VERDAD)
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

  // Distribución 3C vs 4C
  const sorteosTriples = Math.round((totalRifasPeriodo * pctTriplesMix) / 100);
  const sorteosSuper = Math.max(0, totalRifasPeriodo - sorteosTriples);

  // Distribución Especie vs Monetario USD
  const monetarioRatio = pctPremioMonetarioUsd / 100;
  const especieRatio = 1 - monetarioRatio;
  const rifasMonetariasPeriodo = Math.round(totalRifasPeriodo * monetarioRatio);
  const rifasEspeciePeriodo = Math.max(
    0,
    totalRifasPeriodo - rifasMonetariasPeriodo
  );

  // Emisión, Venta Efectiva y Boletos No Vendidos
  const emisionTotalPeriodoUsd =
    sorteosTriples * totalTriplesEmissionUsd +
    sorteosSuper * totalSuperEmissionUsd;
  const cuorumRatio = cuorumVentaPct / 100;
  const ventaEfectivaPeriodoUsd = emisionTotalPeriodoUsd * cuorumRatio;
  const ventaEfectivaPeriodoBs = ventaEfectivaPeriodoUsd * bcvRate;
  const boletosNoVendidosUsd = Math.max(
    0,
    emisionTotalPeriodoUsd - ventaEfectivaPeriodoUsd
  );

  const pctVenta = (val: number) =>
    ventaEfectivaPeriodoUsd > 0
      ? ((val / ventaEfectivaPeriodoUsd) * 100).toFixed(2)
      : "0.00";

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

  // --- FONDO SOCIAL Y REGULATORIO (VIGENTE FACIAL VS. REFORMA GGR) ---
  const conalotRunlotAnualPeriodoUsd =
    numOperadoresPermanentes * runlotAnualUsd * (mesesProyeccion / 12);
  const conalotRunlotOcasionalPeriodoUsd =
    totalRifasOcasionalesPeriodo * runlotOcasionalEventoUsd;
  const conalotPagoPorRifaPermanenteVigenteUsd =
    totalRifasPermanentesPeriodo * pagoFijoPorRifaPermanenteUsd;
  const conalotAporte7VigenteUsd = emisionTotalPeriodoUsd * 0.07;
  const conalot7SobreNoVendidosUsd = boletosNoVendidosUsd * 0.07;
  const conalot7SobrePremiosUsd = costoTotalPremiosPeriodoUsd * 0.07;
  const conalotAporte5GgrReformaUsd = ggrRealPeriodoUsd * 0.05;

  const totalConalotVigenteUsd =
    conalotRunlotAnualPeriodoUsd +
    conalotPagoPorRifaPermanenteVigenteUsd +
    conalotRunlotOcasionalPeriodoUsd +
    conalotAporte7VigenteUsd;

  const fondoSocialRegulatorioUsd =
    conalotRunlotAnualPeriodoUsd +
    conalotRunlotOcasionalPeriodoUsd +
    conalotAporte5GgrReformaUsd;

  const conalotPesoSobreGgrPct =
    ggrRealPeriodoUsd > 0
      ? (totalConalotVigenteUsd / ggrRealPeriodoUsd) * 100
      : 0;
  const ahorroAlivioFacialUsd = Math.max(
    0,
    totalConalotVigenteUsd - fondoSocialRegulatorioUsd
  );

  // Coparticipación Equitativa del Fondo Social + Regulatorio (Vía IOBPAS — Suma 100% exacta)
  const repartoIobpasUsd = fondoSocialRegulatorioUsd * (splitIobpasPct / 100);
  const repartoAlcaldiasUsd =
    fondoSocialRegulatorioUsd * (splitAlcaldiasPct / 100);
  const repartoConalotUsd =
    fondoSocialRegulatorioUsd * (splitConalotPct / 100);

  // --- SENIAT (10% GGR + 16% IGF + BRECHA FISCAL) ---
  const retencionIgfMetalicoUsd = premiosSecundariosPeriodoUsd * 0.16;
  const retencionIgfVehiculosUsd = premiosEspecieVehiculosUsd * 0.16;
  const retencionIgfMonetarioPrincipalUsd =
    premiosMonetariosPrincipalesUsd * 0.16;
  const netoEntregadoMonetarioUsd =
    premiosMonetariosPrincipalesUsd - retencionIgfMonetarioPrincipalUsd;
  const netoEntregadoSecundarioUsd =
    premiosSecundariosPeriodoUsd - retencionIgfMetalicoUsd;
  const igtfContingenciaMonetarioUsd = netoEntregadoMonetarioUsd * 0.03;

  const retencionIgfTotalPeriodoUsd =
    retencionIgfMetalicoUsd +
    retencionIgfVehiculosUsd +
    retencionIgfMonetarioPrincipalUsd;

  const seniatGgrReformaUsd = ggrRealPeriodoUsd * 0.1;
  const seniatFacialVigenteUsd = ventaEfectivaPeriodoUsd * 0.1;
  const seniatFacialPesoGgrPct =
    ggrRealPeriodoUsd > 0
      ? (seniatFacialVigenteUsd / ggrRealPeriodoUsd) * 100
      : 0;

  const totalSeniatReformaUsd =
    seniatGgrReformaUsd + retencionIgfTotalPeriodoUsd;

  const seniatPerdido10GgrUsd = seniatGgrReformaUsd;
  const seniatFugaIgfUsd =
    retencionIgfTotalPeriodoUsd * (informalidadActualPct / 100);
  const seniatCaptadoHoyEstimadoUsd =
    retencionIgfTotalPeriodoUsd * (1 - informalidadActualPct / 100);
  const seniatTotalDejadoPercibirUsd = seniatPerdido10GgrUsd + seniatFugaIgfUsd;
  const seniatTotalDejadoPercibirBs = seniatTotalDejadoPercibirUsd * bcvRate;

  // TOTAL APORTE AL ESTADO VENEZOLANO (CERO DOBLE CONTEO)
  const aporteTotalEstadoReformaUsd =
    retencionIgfTotalPeriodoUsd +
    seniatGgrReformaUsd +
    repartoIobpasUsd +
    repartoAlcaldiasUsd +
    repartoConalotUsd;
  const aporteTotalEstadoReformaBs = aporteTotalEstadoReformaUsd * bcvRate;

  // --- SECTOR PRIVADO, TAQUILLAS HÍBRIDAS Y OPERACIÓN DIGITAL ---
  const digitalOpexPeriodoUsd = ventaEfectivaPeriodoUsd * 0.08;
  const ventasViaTaquillasUsd =
    ventaEfectivaPeriodoUsd * (taquillasSharePct / 100);
  const ingresoTaquillasUsd = ventasViaTaquillasUsd * 0.08;
  const operacionDigitalNetaUsd = Math.max(
    0,
    digitalOpexPeriodoUsd - ingresoTaquillasUsd
  );
  const costoApiScfdUsd = totalRifasPeriodo * 50;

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
    fondoSocialRegulatorioUsd -
    seniatGgrReformaUsd -
    costoApiScfdUsd -
    digitalOpexPeriodoUsd;

  // Verificación de cuadre exacto 100% de la venta efectiva
  const sumaVerificacionCuadreUsd =
    costoTotalPremiosPeriodoUsd +
    repartoIobpasUsd +
    repartoAlcaldiasUsd +
    repartoConalotUsd +
    seniatGgrReformaUsd +
    ingresoTaquillasUsd +
    operacionDigitalNetaUsd +
    costoApiScfdUsd +
    balanceSectorReformaUsd;
  const diferencialCuadreUsd = Math.abs(
    ventaEfectivaPeriodoUsd - sumaVerificacionCuadreUsd
  );

  // Matriz unitaria (Tablas Maestras)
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

  // Copiar Resumen Ejecutivo
  const handleCopySummary = () => {
    const text = [
      `=== SIMULADOR MULTI-ACTOR DE RIFAS DIGITALES (IOBPAS / SCFD / SENIAT / CONALOT) ===`,
      `Horizonte: ${horizonteDias} días | Tasa BCV: Bs. ${formatBs(bcvRate, 2)}`,
      `Volumen: ${totalRifasPeriodo} rifas (${totalRifasPermanentesPeriodo} Permanentes + ${totalRifasOcasionalesPeriodo} Ocasionales) | Mix: ${pctTriplesMix}% 3C ($${priceTriplesUsd}) / ${100 - pctTriplesMix}% 4C ($${priceSuperUsd}) | Cuórum: ${cuorumVentaPct}%`,
      `Venta Digital Efectiva: $${ventaEfectivaPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD (Bs. ${formatIntBs(ventaEfectivaPeriodoBs)})`,
      `Premios Totales: $${costoTotalPremiosPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD | GGR Real: $${ggrRealPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD`,
      ``,
      `--- CAJA FISCAL Y SOCIAL DEL ESTADO (SIN DOBLE CONTEO) ---`,
      `• SENIAT 16% Retención IGF: $${retencionIgfTotalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD`,
      `• SENIAT 10% Impuesto s/ GGR: $${seniatGgrReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD (Hoy $0 — Brecha total SENIAT: $${seniatTotalDejadoPercibirUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })})`,
      `• IOBPAS Beneficencia Pública (${splitIobpasPct}%): $${repartoIobpasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD (Hoy $0)`,
      `• Alcaldías IAE Digital (${splitAlcaldiasPct}%): $${repartoAlcaldiasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD (Hoy $0)`,
      `• CONALOT Control & Fiscalización (${splitConalotPct}%): $${repartoConalotUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD (Hoy exige $${totalConalotVigenteUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} por 7% facial tiraje)`,
      `TOTAL APORTE ESTADO: $${aporteTotalEstadoReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD (Bs. ${formatIntBs(aporteTotalEstadoReformaBs)})`,
      ``,
      `--- SECTOR PRIVADO Y RED DE TAQUILLAS ---`,
      `• Red de Taquillas (${taquillasSharePct}% canal al 8%, $0 sobrecosto): $${ingresoTaquillasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD`,
      `• Operación Digital + API SCFD: $${(operacionDigitalNetaUsd + costoApiScfdUsd).toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD`,
      `• Balance Organizadores (Reforma GGR): +$${balanceSectorReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD (vs. Hoy Facial: -$${Math.abs(balanceSectorVigenteUsd).toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD)`,
    ].join("\n");

    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  // Descargar CSV
  const handleDownloadCsv = () => {
    const rows = [
      ["RENGLON FINANCIERO / TRIBUTARIO", "MONTO USD", "MONTO BS (BCV)", "% S/ VENTA", "BENEFICIARIO", "FUNDAMENTO LEGAL"],
      ["Venta Digital Efectiva Proyectada", ventaEfectivaPeriodoUsd.toFixed(2), ventaEfectivaPeriodoBs.toFixed(2), "100.00%", "Red de Organizadores", `Cuorum ${cuorumVentaPct}% Art. 20`],
      ["(-) Premios Totales (Vehiculos + Monetarios USD + Sec.)", (-costoTotalPremiosPeriodoUsd).toFixed(2), (-costoTotalPremiosPeriodoUsd * bcvRate).toFixed(2), `${pctVenta(costoTotalPremiosPeriodoUsd)}%`, "Ganadores / Custodia 16% IGF", "Plan de Premios 70% + $1k"],
      ["(=) GGR Real del Mercado (Venta - Premios)", ggrRealPeriodoUsd.toFixed(2), (ggrRealPeriodoUsd * bcvRate).toFixed(2), `${pctVenta(ggrRealPeriodoUsd)}%`, "Base Imponible Real", "Estandar CIAT"],
      [`(-) IOBPAS Beneficencia Publica (${splitIobpasPct}% Fondo)`, (-repartoIobpasUsd).toFixed(2), (-repartoIobpasUsd * bcvRate).toFixed(2), `${pctVenta(repartoIobpasUsd)}%`, "IOBPAS (Hospitales/Social)", "Arts. 2 y 3 LNL / Art. 30 Prov. 093"],
      [`(-) Alcaldias IAE Digital Geolocalizado (${splitAlcaldiasPct}% Fondo)`, (-repartoAlcaldiasUsd).toFixed(2), (-repartoAlcaldiasUsd * bcvRate).toFixed(2), `${pctVenta(repartoAlcaldiasUsd)}%`, "Haciendas Municipales", "Coparticipacion SCFD"],
      [`(-) CONALOT Control y Fiscalizacion (${splitConalotPct}% Fondo)`, (-repartoConalotUsd).toFixed(2), (-repartoConalotUsd * bcvRate).toFixed(2), `${pctVenta(repartoConalotUsd)}%`, "CONALOT (Ente Rector)", "Arts. 15, 21 y 22 LNL"],
      ["(-) SENIAT Impuesto s/ Juegos (10% s/ GGR)", (-seniatGgrReformaUsd).toFixed(2), (-seniatGgrReformaUsd * bcvRate).toFixed(2), `${pctVenta(seniatGgrReformaUsd)}%`, "SENIAT (Tesoro Nacional)", "LIAJEA Armonizada GGR"],
      [`(-) Red Nacional de Taquillas (${taquillasSharePct}% canal x 8%)`, (-ingresoTaquillasUsd).toFixed(2), (-ingresoTaquillasUsd * bcvRate).toFixed(2), `${pctVenta(ingresoTaquillasUsd)}%`, "Taquillas Autorizadas IOBPAS", "Sustitucion pauta extranjera"],
      ["(-) Operacion Digital (IG/WA + Call Center)", (-operacionDigitalNetaUsd).toFixed(2), (-operacionDigitalNetaUsd * bcvRate).toFixed(2), `${pctVenta(operacionDigitalNetaUsd)}%`, "Canales Digitales / Call Center", "Gasto Operativo Directo"],
      ["(-) Infraestructura API SCFD ($50/rifa)", (-costoApiScfdUsd).toFixed(2), (-costoApiScfdUsd * bcvRate).toFixed(2), `${pctVenta(costoApiScfdUsd)}%`, "Hub SCFD / SUSCERTE", "Trazabilidad Tiempo Real"],
      ["(=) Utilidad Neta Sector Privado (Organizadores)", balanceSectorReformaUsd.toFixed(2), (balanceSectorReformaUsd * bcvRate).toFixed(2), `${pctVenta(balanceSectorReformaUsd)}%`, "Organizadores Permanentes y Ocasionales", "Sostenibilidad Privada"],
      ["", "", "", "", "", ""],
      ["RETENCION 16% IGF SOBRE PREMIOS (NO AFECTA CAJA OPERADOR)", retencionIgfTotalPeriodoUsd.toFixed(2), (retencionIgfTotalPeriodoUsd * bcvRate).toFixed(2), "-", "SENIAT Planilla 99029 Concepto 077", "Art. 65 LISLR / Art. 18 Prov. 093"],
      ["CONALOT HOY POR VALOR FACIAL DEL TIRAJE (7% + RUNLOT)", totalConalotVigenteUsd.toFixed(2), (totalConalotVigenteUsd * bcvRate).toFixed(2), "-", "Asfixia 72% GGR (Incl. boletos no vendidos)", "Prov. CONALOT 2025-001"],
      [`BRECHA SENIAT HOY (Informalidad ${informalidadActualPct}%)`, seniatTotalDejadoPercibirUsd.toFixed(2), seniatTotalDejadoPercibirBs.toFixed(2), "-", "10% GGR perdido + Fuga 16% IGF", "Curva de Laffer / Arts. 316-317 CRBV"],
    ];

    const csvContent =
      "\uFEFF" + rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SIMULADOR_RIFAS_IOBPAS_SCFD_${horizonteDias}_DIAS.csv`;
    a.click();
    setCopiedCsv(true);
    setTimeout(() => setCopiedCsv(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* ====================================================================
          CABECERA EJECUTIVA + BARRA DE 7 CARPETAS (ESPEJO EXACTO DE LOTERÍAS)
      ==================================================================== */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-purple-50 dark:bg-purple-500/10 text-purple-800 dark:text-purple-400 border border-purple-300 dark:border-purple-500/20">
                MÓDULO 4 • RIFAS
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/20 flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Cuadre Exacto 100% • Tasa BCV Bs. {formatBs(bcvRate, 2)}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Building2 className="w-6 h-6 text-purple-700 dark:text-purple-400 shrink-0" />
              <span>Tributos en 4 Subniveles &amp; Simulador Multi-Actor (Rifas)</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Auditoría por ente (Alcaldías, IOBPAS, SENIAT, CONALOT) y proyección multi-actor con restitución legal vía IOBPAS (Arts. 2 y 3 LNL).
            </p>
          </div>

          {/* Selector de Horizonte Grande + Acciones */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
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
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-mono font-extrabold cursor-pointer transition-all ${
                    horizonteDias === d
                      ? "bg-purple-600 text-white shadow-md ring-2 ring-purple-400/40"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-purple-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCopySummary}
              className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Resumen</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {copiedCsv ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>CSV Listo</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* BARRA DE 7 CARPETAS / SUBNIVELES (IDÉNTICA A LOTERÍA TRADICIONAL) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveSubTab("tablas_hub")}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
              activeSubTab === "tablas_hub"
                ? "bg-gradient-to-r from-blue-600/25 via-emerald-600/25 to-indigo-600/25 border-emerald-500 text-slate-900 dark:text-white shadow-sm ring-1 ring-emerald-500/40"
                : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <Table
              className={`w-4 h-4 shrink-0 ${
                activeSubTab === "tablas_hub"
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-slate-500"
              }`}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-400 font-bold">
                Tablas
              </div>
              <div className="text-xs font-bold truncate">Tablas Maestras</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("alcaldias")}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
              activeSubTab === "alcaldias"
                ? "bg-blue-100/80 dark:bg-blue-600/20 border-blue-500 text-slate-900 dark:text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <Landmark
              className={`w-4 h-4 shrink-0 ${
                activeSubTab === "alcaldias"
                  ? "text-blue-700 dark:text-blue-400"
                  : "text-slate-500"
              }`}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-blue-700 dark:text-blue-400 font-bold">
                Subnivel 1
              </div>
              <div className="text-xs font-bold truncate">1. Alcaldías (IAE)</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("iobpas")}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
              activeSubTab === "iobpas"
                ? "bg-emerald-100/80 dark:bg-emerald-600/20 border-emerald-500 text-slate-900 dark:text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <ShieldCheck
              className={`w-4 h-4 shrink-0 ${
                activeSubTab === "iobpas"
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-slate-500"
              }`}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-400 font-bold">
                Subnivel 2
              </div>
              <div className="text-xs font-bold truncate">2. IOBPAS (Social)</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("seniat")}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
              activeSubTab === "seniat"
                ? "bg-amber-100/80 dark:bg-amber-600/20 border-amber-500 text-slate-900 dark:text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <Coins
              className={`w-4 h-4 shrink-0 ${
                activeSubTab === "seniat"
                  ? "text-amber-700 dark:text-amber-400"
                  : "text-slate-500"
              }`}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold">
                Subnivel 3
              </div>
              <div className="text-xs font-bold truncate">3. SENIAT (GGR+IGF)</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("conalot")}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
              activeSubTab === "conalot"
                ? "bg-purple-100/80 dark:bg-purple-600/20 border-purple-500 text-slate-900 dark:text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <Layers
              className={`w-4 h-4 shrink-0 ${
                activeSubTab === "conalot"
                  ? "text-purple-700 dark:text-purple-400"
                  : "text-slate-500"
              }`}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-purple-700 dark:text-purple-400 font-bold">
                Subnivel 4
              </div>
              <div className="text-xs font-bold truncate">4. CONALOT &amp; RUNLOT</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("proyecciones")}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer ${
              activeSubTab === "proyecciones"
                ? "bg-gradient-to-r from-blue-600/25 to-indigo-600/25 border-blue-500 text-slate-900 dark:text-white shadow-sm ring-1 ring-blue-500/40"
                : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <TrendingUp
              className={`w-4 h-4 shrink-0 ${
                activeSubTab === "proyecciones"
                  ? "text-cyan-700 dark:text-cyan-400"
                  : "text-slate-500"
              }`}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-cyan-700 dark:text-cyan-400 font-bold">
                Subcarpeta
              </div>
              <div className="text-xs font-bold truncate">Simulador Multi-Actor</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab("colision_legal")}
            className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 cursor-pointer col-span-2 sm:col-span-1 ${
              activeSubTab === "colision_legal"
                ? "bg-gradient-to-r from-rose-50 dark:from-rose-950/80 to-purple-50 dark:to-purple-950/80 border-rose-500 text-slate-900 dark:text-white shadow-sm ring-1 ring-rose-500/40"
                : "bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-300"
            }`}
          >
            <Scale
              className={`w-4 h-4 shrink-0 ${
                activeSubTab === "colision_legal"
                  ? "text-rose-700 dark:text-rose-400"
                  : "text-slate-500"
              }`}
            />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-rose-700 dark:text-rose-400 font-bold">
                Dictamen
              </div>
              <div className="text-xs font-bold truncate">Prov. 093 y LNL</div>
            </div>
          </button>
        </div>
      </div>

      {/* ====================================================================
          SUBCARPETA PRINCIPAL: SIMULADOR MULTI-ACTOR DE RIFAS (ESPEJO LOTERÍAS)
      ==================================================================== */}
      {activeSubTab === "proyecciones" && (
        <div className="space-y-6">
          {/* BLOQUE 1: PANEL DE CONTROLES AMPLIOS EN SECCIONES CLARAS */}
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 flex items-center justify-center text-purple-700 dark:text-purple-400">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Simulador Multi-Actor de Rifas a Gran Escala ({horizonteDias} Días)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Total período: <strong>{totalRifasPeriodo} rifas</strong> ({totalRifasMes}/mes) • Cuadre exacto del 100% entre Estado, Taquillas, Ganadores y Organizadores
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCopartPanel(!showCopartPanel)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 cursor-pointer"
              >
                <Landmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  Split IOBPAS ({splitIobpasPct}/{splitAlcaldiasPct}/{splitConalotPct}%) &amp; Taquillas ({taquillasSharePct}%)
                </span>
                {showCopartPanel ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* FILA 1: ACTORES Y CUÓRUM (3 COLUMNAS AMPLIAS) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 dark:text-white">
                    1. Operadores Permanentes / Mes
                  </span>
                  <span className="font-mono font-extrabold text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-800">
                    {rifasPermanentesMes} rifas
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={60}
                  step={2}
                  value={rifasPermanentesMes}
                  onChange={(e) => setRifasPermanentesMes(Number(e.target.value))}
                  className="w-full accent-purple-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  <span>{pctPermanentesMercado}% mercado (~{numOperadoresPermanentes} ops)</span>
                  <span>Propio o Táchira</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-purple-200/80 dark:border-purple-900/50 space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-purple-900 dark:text-purple-300">
                    2. Riferos Ocasionales / Mes
                  </span>
                  <span className="font-mono font-extrabold text-purple-700 dark:text-purple-400 bg-purple-100/70 dark:bg-purple-950/80 px-2 py-0.5 rounded border border-purple-200 dark:border-purple-800">
                    {rifasOcasionalesMes} rifas
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={400}
                  step={10}
                  value={rifasOcasionalesMes}
                  onChange={(e) => setRifasOcasionalesMes(Number(e.target.value))}
                  className="w-full accent-purple-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  <span className="font-bold text-purple-800 dark:text-purple-300">
                    {pctOcasionalesMercado}% mercado (Mayoría)
                  </span>
                  <span>Solo Lot. Táchira</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 dark:text-white">
                    3. Cuórum de Venta (Art. 20)
                  </span>
                  <span
                    className={`font-mono font-extrabold px-2 py-0.5 rounded border ${
                      cuorumVentaPct < 70
                        ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800"
                        : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                    }`}
                  >
                    {cuorumVentaPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={100}
                  value={cuorumVentaPct}
                  onChange={(e) => setCuorumVentaPct(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[11px] font-mono">
                  <span
                    className={
                      cuorumVentaPct < 70
                        ? "text-rose-700 dark:text-rose-400 font-bold"
                        : "text-emerald-700 dark:text-emerald-400 font-bold"
                    }
                  >
                    {cuorumVentaPct < 70 ? "Suspensión Art. 20 (<70%)" : "Cumple mínimo 70%"}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    No vendidos: {100 - cuorumVentaPct}%
                  </span>
                </div>
              </div>
            </div>

            {/* FILA 2: MODALIDADES + PRECIOS EDITABLES Y TIPO DE PREMIO (2 COLUMNAS AMPLIAS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mix 3C / 4C + Precios Editables */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                    <Ticket className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    Mix Modalidades (Triples 3C vs. Rifas 4 Cifras)
                  </span>
                  <strong className="font-mono text-purple-800 dark:text-purple-300 tabular-nums">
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
                  className="w-full accent-purple-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <label className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-600 dark:text-slate-400">
                      3C ({sorteosTriples} • ${(totalTriplesEmissionUsd / 1000).toFixed(0)}k): $
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={priceTriplesUsd}
                      onChange={(e) =>
                        setPriceTriplesUsd(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-14 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-right font-bold text-slate-900 dark:text-white tabular-nums"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-600 dark:text-slate-400">
                      4C ({sorteosSuper} • ${(totalSuperEmissionUsd / 1000).toFixed(0)}k): $
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={priceSuperUsd}
                      onChange={(e) =>
                        setPriceSuperUsd(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-14 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-right font-bold text-slate-900 dark:text-white tabular-nums"
                    />
                  </label>
                </div>
              </div>

              {/* Tipo de Premio Principal: Vehículos vs Pagos Monetarios USD */}
              <div className="p-4 rounded-xl bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/60 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Rifas con Pagos Monetarios ($ USD) vs. Vehículos 0 Km
                  </span>
                  <strong className="font-mono text-blue-700 dark:text-blue-400 tabular-nums">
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
                  className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
                <div className="grid grid-cols-2 gap-3 text-[11px] font-mono">
                  <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 flex justify-between">
                    <span className="text-amber-800 dark:text-amber-300 font-bold">
                      Vehículos ({rifasEspeciePeriodo}):
                    </span>
                    <strong className="text-slate-900 dark:text-white tabular-nums">
                      ${premiosEspecieVehiculosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </strong>
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800/60 flex justify-between">
                    <span className="text-blue-800 dark:text-blue-300 font-bold">
                      Monetarios ({rifasMonetariasPeriodo}):
                    </span>
                    <strong className="text-slate-900 dark:text-white tabular-nums">
                      ${premiosMonetariosPrincipalesUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* FILA 3 COLAPSABLE: PANEL DE COPARTICIPACIÓN IOBPAS / ALCALDÍAS / CONALOT / TAQUILLAS */}
            {showCopartPanel && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Landmark className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Parámetros de Coparticipación del Fondo Social/Regulatorio (Vía IOBPAS — Suma 100%) y Canal Taquillas
                  </span>
                  <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                    Fondo total período: ${fondoSocialRegulatorioUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD • Sobrecosto $0
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/60 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-sans font-bold text-emerald-800 dark:text-emerald-300">IOBPAS (Social):</span>
                      <strong className="text-emerald-700 dark:text-emerald-400">{splitIobpasPct}%</strong>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={80}
                      step={5}
                      value={splitIobpasPct}
                      onChange={(e) => {
                        const nextIobpas = Number(e.target.value);
                        const maxAlc = Math.max(5, 95 - nextIobpas);
                        setSplitIobpasPct(nextIobpas);
                        if (splitAlcaldiasPct > maxAlc) setSplitAlcaldiasPct(maxAlc);
                      }}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                    <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                      ${repartoIobpasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800/60 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-sans font-bold text-blue-800 dark:text-blue-300">Alcaldías (IAE):</span>
                      <strong className="text-blue-700 dark:text-blue-400">{splitAlcaldiasPct}%</strong>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={Math.max(5, 95 - splitIobpasPct)}
                      step={5}
                      value={splitAlcaldiasPct}
                      onChange={(e) => setSplitAlcaldiasPct(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                    <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                      ${repartoAlcaldiasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800/60 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-sans font-bold text-purple-800 dark:text-purple-300">CONALOT (Control):</span>
                      <strong className="text-purple-700 dark:text-purple-400">{splitConalotPct}%</strong>
                    </div>
                    <div className="h-2 rounded-full bg-purple-100 dark:bg-purple-950 overflow-hidden my-2">
                      <div className="h-full bg-purple-600" style={{ width: `${splitConalotPct}%` }} />
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                      ${repartoConalotUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800/60 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="font-sans font-bold text-indigo-800 dark:text-indigo-300">Canal Taquillas:</span>
                      <strong className="text-indigo-700 dark:text-indigo-400">{taquillasSharePct}%</strong>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={5}
                      value={taquillasSharePct}
                      onChange={(e) => setTaquillasSharePct(Number(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                    <div className="font-bold text-slate-900 dark:text-white tabular-nums">
                      ${ingresoTaquillasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} (8% com.)
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ====================================================================
              BLOQUE 2: MATRIZ DE 2 COLUMNAS (EXACTO COMO LOTERÍAS — CERO DOBLE CONTEO)
          ==================================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* COLUMNA IZQUIERDA: RECAUDACIÓN PÚBLICA PROYECTADA (TOTAL ESTADO) */}
            <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-amber-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Recaudación Pública Proyectada (Tesoro, Beneficencia &amp; Municipios)
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-200 dark:border-amber-500/20">
                  Total Estado
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-slate-700 dark:text-slate-300 font-semibold">
                      Venta Digital Efectiva ({horizonteDias}d • {cuorumVentaPct}% cuórum)
                    </div>
                    <div className="text-[10.5px] text-slate-500 font-mono">
                      Bs. {formatIntBs(ventaEfectivaPeriodoBs)} • GGR Real: ${ggrRealPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                  <span className="font-mono text-base font-black text-slate-900 dark:text-white tabular-nums">
                    ${ventaEfectivaPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </span>
                </div>

                {/* 1. SENIAT 16% IGF */}
                <button
                  type="button"
                  onClick={() => setActiveSubTab("seniat")}
                  className="w-full text-left flex justify-between items-center p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-amber-50/50 dark:hover:bg-amber-950/20 border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-slate-800 dark:text-slate-200 font-semibold flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                      SENIAT: 16% Retención IGF (Premios)
                    </div>
                    <div className="text-[10.5px] text-slate-500">
                      Vehículos ${retencionIgfVehiculosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} + USD ${retencionIgfMonetarioPrincipalUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} + Sec. ${retencionIgfMetalicoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                    ${retencionIgfTotalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </span>
                </button>

                {/* 2. SENIAT 10% GGR */}
                <button
                  type="button"
                  onClick={() => setActiveSubTab("seniat")}
                  className="w-full text-left flex justify-between items-center p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-amber-50/50 dark:hover:bg-amber-950/20 border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-slate-800 dark:text-slate-200 font-semibold flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                      SENIAT: Impuesto s/ Juegos (10% s/ GGR Real)
                    </div>
                    <div className="text-[10.5px] text-rose-700 dark:text-rose-400 font-medium">
                      Hoy $0 (incobrable s/ facial) • Brecha total SENIAT: -${seniatTotalDejadoPercibirUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                    ${seniatGgrReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </span>
                </button>

                {/* 3. IOBPAS Beneficencia */}
                <button
                  type="button"
                  onClick={() => setActiveSubTab("iobpas")}
                  className="w-full text-left flex justify-between items-center p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-slate-800 dark:text-slate-200 font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      IOBPAS: Aporte Social y Beneficencia ({splitIobpasPct}% Fondo)
                    </div>
                    <div className="text-[10.5px] text-slate-500">
                      Hoy $0 (excluidas) • Titular legal Arts. 2 y 3 LNL + RIF Art. 30 Prov. 093
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ${repartoIobpasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </span>
                </button>

                {/* 4. Alcaldías */}
                <button
                  type="button"
                  onClick={() => setActiveSubTab("alcaldias")}
                  className="w-full text-left flex justify-between items-center p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-slate-800 dark:text-slate-200 font-semibold flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5 text-blue-500" />
                      Alcaldías: IAE Digital Geolocalizado ({splitAlcaldiasPct}% Fondo)
                    </div>
                    <div className="text-[10.5px] text-slate-500">
                      Hoy $0 • Dispersión automática SCFD por municipio del comprador
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                    ${repartoAlcaldiasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </span>
                </button>

                {/* 5. CONALOT */}
                <button
                  type="button"
                  onClick={() => setActiveSubTab("conalot")}
                  className="w-full text-left flex justify-between items-center p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-slate-800 dark:text-slate-200 font-semibold flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-purple-500" />
                      CONALOT: Control y Fiscalización ({splitConalotPct}% Fondo)
                    </div>
                    <div className="text-[10.5px] text-rose-700 dark:text-rose-400 font-medium">
                      Hoy exige ${totalConalotVigenteUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} ({conalotPesoSobreGgrPct.toFixed(0)}% GGR) • Arts. 15 y 21 LNL
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-purple-700 dark:text-purple-400 tabular-nums">
                    ${repartoConalotUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                  </span>
                </button>

                {/* TOTAL ESTADO (EXACTO SIN DOBLE CONTEO) */}
                <div className="pt-3 border-t-2 border-slate-300 dark:border-slate-700 flex justify-between items-center">
                  <div>
                    <div className="text-sm font-black text-slate-900 dark:text-white">
                      TOTAL APORTE AL ESTADO VENEZOLANO:
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Bs. {formatIntBs(aporteTotalEstadoReformaBs)} • Suma exacta de los 5 rubros
                    </div>
                  </div>
                  <span className="font-mono text-lg font-black text-amber-700 dark:text-amber-400 tabular-nums">
                    ${aporteTotalEstadoReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
                  </span>
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: RENDIMIENTOS PRIVADOS, TAQUILLAS Y PREMIOS */}
            <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-emerald-500" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Rendimientos Privados, Red de Taquillas y Premios
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/20">
                    Sostenibilidad
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  {/* Organizadores de Rifas */}
                  <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        Organizadores de Rifas ({totalRifasPeriodo} eventos):
                      </span>
                      <span className="font-mono text-base font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {balanceSectorReformaUsd < 0 ? "-" : "+"}$
                        {Math.abs(balanceSectorReformaUsd).toLocaleString("es-VE", {
                          maximumFractionDigits: 0,
                        })}{" "}
                        USD
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-slate-600 dark:text-slate-400 font-sans">
                        Contraste con Esquema Vigente (7% + 10% Facial):
                      </span>
                      <span className="font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                        {balanceSectorVigenteUsd < 0 ? "-" : "+"}$
                        {Math.abs(balanceSectorVigenteUsd).toLocaleString("es-VE", {
                          maximumFractionDigits: 0,
                        })}{" "}
                        (Quiebra)
                      </span>
                    </div>
                  </div>

                  {/* Red de Taquillas */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-indigo-500" />
                        Red Nacional de Taquillas ({taquillasSharePct}% canal híbrido):
                      </span>
                      <span className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
                        +${ingresoTaquillasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
                      </span>
                    </div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                      Hoy $0 • 8% comisión sobre ${ventasViaTaquillasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} (sustituye pauta Meta sin sobrecosto)
                    </div>
                  </div>

                  {/* Operación Digital + API SCFD */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Operación Digital (IG/WA + Call Center) + API SCFD:
                      </span>
                      <span className="font-mono text-sm font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                        ${(operacionDigitalNetaUsd + costoApiScfdUsd).toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
                      </span>
                    </div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400 font-mono">
                      Digital ({100 - taquillasSharePct}% del 8%): ${operacionDigitalNetaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} • API SCFD ($50/rifa): ${costoApiScfdUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </div>
                  </div>

                  {/* Premios al Público (Vehículos vs Monetarios USD Aparte) */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Car className="w-4 h-4 text-amber-500" />
                        Premios al Público (Vehículos + USD + Secundarios):
                      </span>
                      <span className="font-mono text-sm font-black text-slate-900 dark:text-white tabular-nums">
                        ${costoTotalPremiosPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10.5px] font-mono">
                      <div className="p-2 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50">
                        <div className="font-bold text-amber-800 dark:text-amber-300">
                          Vehículos 0 Km ({rifasEspeciePeriodo})
                        </div>
                        <div className="font-black text-slate-900 dark:text-white tabular-nums">
                          ${premiosEspecieVehiculosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                        </div>
                        <div className="text-[9.5px] text-amber-800/90 dark:text-amber-300/80">
                          Depósito 16% IGF: ${retencionIgfVehiculosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/50">
                        <div className="font-bold text-blue-800 dark:text-blue-300">
                          Pagos USD ({rifasMonetariasPeriodo}) + Sec.
                        </div>
                        <div className="font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                          84% Neto: ${(netoEntregadoMonetarioUsd + netoEntregadoSecundarioUsd).toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                        </div>
                        <div className="text-[9.5px] text-blue-800/90 dark:text-blue-300/80">
                          IGTF 3% ref.: ${igtfContingenciaMonetarioUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ====================================================================
              BLOQUE 3: TABLA 1 — ESTADO DE RESULTADOS CONSOLIDADO (CUADRE 100,00%)
          ==================================================================== */}
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Table className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>
                    Tabla 1: Estado de Resultados Consolidado de Rifas ({horizonteDias} Días • {totalRifasPeriodo} Rifas)
                  </span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cuadre matemático exacto del 100,00% de la venta efectiva entre Premios, IOBPAS, Alcaldías, CONALOT, SENIAT, Taquillas y Organizadores
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-300 dark:border-emerald-500/20 self-start sm:self-auto">
                Base Venta: ${ventaEfectivaPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-mono text-[11px] border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-3">Renglón Financiero / Tributario</th>
                    <th className="p-3 text-right">Monto Proyectado ($ USD)</th>
                    <th className="p-3 text-right">% s/ Venta</th>
                    <th className="p-3">Base de Cálculo</th>
                    <th className="p-3">Beneficiario / Destino</th>
                    <th className="p-3">Fundamento Legal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 bg-white dark:bg-slate-900/40 text-slate-700 dark:text-slate-300">
                  <tr className="bg-purple-50/60 dark:bg-purple-950/20 font-bold">
                    <td className="p-3 text-slate-900 dark:text-white">
                      Venta Digital Efectiva Proyectada
                    </td>
                    <td className="p-3 text-right font-mono text-purple-800 dark:text-purple-300 font-extrabold text-sm tabular-nums">
                      ${ventaEfectivaPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3 text-right font-mono text-purple-800 dark:text-purple-300">
                      100,00%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">
                      {totalRifasPeriodo} rifas × {cuorumVentaPct}% cuórum
                    </td>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">
                      Emisión Digital + Taquillas
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Art. 20 Cuórum Legal</td>
                  </tr>

                  <tr>
                    <td className="p-3 pl-6">(−) Premios al Público (Vehículos 70% + USD 70% + Sec. $1k)</td>
                    <td className="p-3 text-right font-mono tabular-nums">
                      -${costoTotalPremiosPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3 text-right font-mono text-slate-500">
                      {pctVenta(costoTotalPremiosPeriodoUsd)}%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">
                      70% emisión + $1k/rifa (sujeto a 16% IGF: ${retencionIgfTotalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })})
                    </td>
                    <td className="p-3 text-emerald-700 dark:text-emerald-400 font-semibold">
                      Ganadores + Retención 16% IGF
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Art. 65 LISLR / Art. 18</td>
                  </tr>

                  <tr className="bg-slate-100/80 dark:bg-slate-950/60 font-bold border-t border-slate-300 dark:border-slate-700">
                    <td className="p-3 text-emerald-800 dark:text-emerald-300">
                      (=) GGR Real del Mercado (Venta − Premios)
                    </td>
                    <td className="p-3 text-right font-mono text-emerald-700 dark:text-emerald-400 text-sm tabular-nums">
                      ${ggrRealPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3 text-right font-mono text-emerald-700 dark:text-emerald-400">
                      {pctVenta(ggrRealPeriodoUsd)}%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Base Imponible Real del Juego</td>
                    <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">Margen Bruto Industria</td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Estándar CIAT</td>
                  </tr>

                  <tr className="bg-emerald-50/40 dark:bg-emerald-950/10">
                    <td className="p-3 pl-6 font-semibold text-emerald-800 dark:text-emerald-300">
                      (−) IOBPAS — Beneficencia Pública ({splitIobpasPct}% Fondo)
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      -${repartoIobpasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3 text-right font-mono text-emerald-700 dark:text-emerald-400">
                      {pctVenta(repartoIobpasUsd)}%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">
                      {splitIobpasPct}% de (Licencias + 5% GGR)
                    </td>
                    <td className="p-3 font-semibold text-emerald-800 dark:text-emerald-300">
                      IOBPAS / Hospitales (Hoy $0)
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Arts. 2, 3 y 29 LNL</td>
                  </tr>

                  <tr className="bg-blue-50/40 dark:bg-blue-950/10">
                    <td className="p-3 pl-6 font-semibold text-blue-800 dark:text-blue-300">
                      (−) Alcaldías — IAE Digital Geolocalizado ({splitAlcaldiasPct}% Fondo)
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                      -${repartoAlcaldiasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3 text-right font-mono text-blue-700 dark:text-blue-400">
                      {pctVenta(repartoAlcaldiasUsd)}%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">
                      {splitAlcaldiasPct}% dispersado por municipio SCFD
                    </td>
                    <td className="p-3 font-semibold text-blue-800 dark:text-blue-300">
                      Haciendas Municipales (Hoy $0)
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Split Territorial SCFD</td>
                  </tr>

                  <tr className="bg-purple-50/40 dark:bg-purple-950/10">
                    <td className="p-3 pl-6 font-semibold text-purple-800 dark:text-purple-300">
                      (−) CONALOT — Tasa Control y Fiscalización ({splitConalotPct}% Fondo)
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-purple-700 dark:text-purple-400 tabular-nums">
                      -${repartoConalotUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3 text-right font-mono text-purple-700 dark:text-purple-400">
                      {pctVenta(repartoConalotUsd)}%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">
                      {splitConalotPct}% tasa técnica de rectoría
                    </td>
                    <td className="p-3 font-semibold text-purple-800 dark:text-purple-300">
                      CONALOT (Ente Rector)
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Arts. 15, 21 y 22 LNL</td>
                  </tr>

                  <tr className="bg-amber-50/40 dark:bg-amber-950/10">
                    <td className="p-3 pl-6 font-semibold text-amber-800 dark:text-amber-300">
                      (−) SENIAT — Impuesto Actividad de Juegos (10% s/ GGR)
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                      -${seniatGgrReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3 text-right font-mono text-amber-700 dark:text-amber-400">
                      {pctVenta(seniatGgrReformaUsd)}%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">10,00% sobre GGR Real</td>
                    <td className="p-3 font-semibold text-amber-800 dark:text-amber-300">
                      SENIAT (Tesoro Nacional)
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">LIAJEA / Arts. 316-317 CRBV</td>
                  </tr>

                  <tr>
                    <td className="p-3 pl-6 font-semibold text-indigo-800 dark:text-indigo-300">
                      (−) Red Nacional de Taquillas ({taquillasSharePct}% canal híbrido × 8%)
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
                      -${ingresoTaquillasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3 text-right font-mono text-indigo-700 dark:text-indigo-400">
                      {pctVenta(ingresoTaquillasUsd)}%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">8% comisión s/ venta en POS</td>
                    <td className="p-3 font-semibold text-indigo-800 dark:text-indigo-300">
                      Taquillas Autorizadas IOBPAS
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Sustituye pauta Meta ($0 extra)</td>
                  </tr>

                  <tr>
                    <td className="p-3 pl-6">(−) Operación Digital (IG/WA + Call Center) y API SCFD</td>
                    <td className="p-3 text-right font-mono tabular-nums">
                      -${(operacionDigitalNetaUsd + costoApiScfdUsd).toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="p-3 text-right font-mono text-slate-500">
                      {pctVenta(operacionDigitalNetaUsd + costoApiScfdUsd)}%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">
                      {100 - taquillasSharePct}% pauta/Call Center + $50/rifa SCFD
                    </td>
                    <td className="p-3 text-slate-700 dark:text-slate-300">Operación Comercial y Tecnología</td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Trazabilidad API SCFD</td>
                  </tr>

                  <tr className="bg-emerald-50 dark:bg-emerald-950/30 font-bold border-t-2 border-slate-300 dark:border-slate-700">
                    <td className="p-3 text-emerald-800 dark:text-emerald-400">
                      (=) Utilidad Neta Sector Privado (Organizadores de Rifas)
                    </td>
                    <td className="p-3 text-right font-mono text-emerald-700 dark:text-emerald-400 text-sm font-black tabular-nums">
                      {balanceSectorReformaUsd < 0 ? "-" : "+"}$
                      {Math.abs(balanceSectorReformaUsd).toLocaleString("es-VE", {
                        maximumFractionDigits: 0,
                      })}
                    </td>
                    <td className="p-3 text-right font-mono text-emerald-700 dark:text-emerald-400">
                      {pctVenta(balanceSectorReformaUsd)}%
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">
                      Remanente neto tras impuestos y gastos
                    </td>
                    <td className="p-3 font-semibold text-emerald-800 dark:text-emerald-300">
                      Permanentes y Ocasionales
                    </td>
                    <td className="p-3 text-slate-500 dark:text-slate-400">Sostenibilidad Formal</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* BANDA DE VERIFICACIÓN DE CUADRE 100,00% (EXACTA COMO LOTERÍAS) */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Cuadre Matemático Consolidado: 100,00% de la Venta Efectiva ($
                  {ventaEfectivaPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD)
                </span>
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-700">
                  Exacto al Centavo (Diferencial: ${diferencialCuadreUsd.toFixed(2)})
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-[11px] font-mono">
                {[
                  ["Premios", pctVenta(costoTotalPremiosPeriodoUsd), costoTotalPremiosPeriodoUsd, "text-slate-900 dark:text-white"],
                  ["IOBPAS", pctVenta(repartoIobpasUsd), repartoIobpasUsd, "text-emerald-700 dark:text-emerald-400"],
                  ["Alcaldías", pctVenta(repartoAlcaldiasUsd), repartoAlcaldiasUsd, "text-blue-700 dark:text-blue-400"],
                  ["CONALOT", pctVenta(repartoConalotUsd), repartoConalotUsd, "text-purple-700 dark:text-purple-400"],
                  ["SENIAT GGR", pctVenta(seniatGgrReformaUsd), seniatGgrReformaUsd, "text-amber-700 dark:text-amber-400"],
                  ["Taquillas", pctVenta(ingresoTaquillasUsd), ingresoTaquillasUsd, "text-indigo-700 dark:text-indigo-400"],
                  ["Op. Digital", pctVenta(operacionDigitalNetaUsd + costoApiScfdUsd), operacionDigitalNetaUsd + costoApiScfdUsd, "text-slate-700 dark:text-slate-300"],
                  ["Organiz.", pctVenta(balanceSectorReformaUsd), balanceSectorReformaUsd, "text-emerald-700 dark:text-emerald-400"],
                ].map(([label, pct, val, color]) => (
                  <div
                    key={label as string}
                    className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {label as string}
                    </div>
                    <div className={`font-bold ${color as string}`}>{pct as string}%</div>
                    <div className="text-[10px] text-slate-500 tabular-nums">
                      ${(val as number).toLocaleString("es-VE", { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 0: TABLAS MAESTRAS (LIQUIDACIÓN UNITARIA POR TIRAJE 3C / 4C)
      ==================================================================== */}
      {activeSubTab === "tablas_hub" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Table className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Tablas Maestras: Liquidación Unitaria por Tiraje (Vigente Facial vs. Reforma IOBPAS + GGR)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Contraste directo por emisión individual con los precios de ticket actuales (3C ${priceTriplesUsd} / 4C ${priceSuperUsd})
              </p>
            </div>
            <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono">
              {(
                [
                  ["triples", `Triples ($${(totalTriplesEmissionUsd / 1000).toFixed(0)}k)`],
                  ["supergana", `4 Cifras ($${(totalSuperEmissionUsd / 1000).toFixed(0)}k)`],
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
                    Esquema Vigente (CONALOT 7% Facial)
                  </th>
                  <th className="py-3 px-4 font-bold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                    Reforma IOBPAS + GGR + SCFD
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    Emisión Autorizada / GGR Real (100% vendido)
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white tabular-nums">
                    ${matrizEmissionUsd.toLocaleString()} USD (Grava valor facial completo)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-slate-900 dark:text-white tabular-nums">
                    ${matrizEmissionUsd.toLocaleString()} USD (GGR Real: ${matrizGgrUsd.toLocaleString()})
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    Fondo Social y Regulatorio (Licencia + Aporte)
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                    7% s/ 100% Tiraje (${(matrizEmissionUsd * 0.07).toLocaleString()}) + RUNLOT (Solo CONALOT)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    5% s/ GGR (${(matrizGgrUsd * 0.05).toLocaleString()}) + Lic. vía IOBPAS (Split {splitIobpasPct}/{splitAlcaldiasPct}/{splitConalotPct}%)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    SENIAT — Impuesto Actividad de Juego
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                    10% s/ Facial (${(matrizEmissionUsd * 0.1).toLocaleString()} — Confiscatorio)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    10% s/ GGR Real (${(matrizGgrUsd * 0.1).toLocaleString()} USD — Cobrable SCFD)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    SENIAT — Retención 16% IGF (Art. 18 — Vehículo o USD)
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white tabular-nums">
                    ${matrizIgf16Usd.toLocaleString()} USD (Sin trazabilidad API)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ${matrizIgf16Usd.toLocaleString()} USD (Modelo 3 automático + RIF IOBPAS)
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-800 dark:text-slate-200">
                    IOBPAS • Alcaldías • Red de Taquillas
                  </td>
                  <td className="py-3 px-4 bg-rose-50/40 dark:bg-rose-950/10 border-x border-slate-200 dark:border-slate-800 font-bold text-rose-700 dark:text-rose-400">
                    $0 USD (Excluidos del ecosistema)
                  </td>
                  <td className="py-3 px-4 bg-emerald-50/40 dark:bg-emerald-950/10 font-bold text-emerald-700 dark:text-emerald-400">
                    IOBPAS {splitIobpasPct}% + Alcaldías {splitAlcaldiasPct}% + Taquillas ({taquillasSharePct}% canal sin extra)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBNIVEL 1: ALCALDÍAS (IAE DIGITAL GEOLOCALIZADO)
      ==================================================================== */}
      {activeSubTab === "alcaldias" && (
        <div className="bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800/60 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  Subnivel 1: Alcaldías — Recuperación del IAE Municipal en Rifas ({horizonteDias}d)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  De exclusión territorial total ($0 hoy) a coparticipación automática geolocalizada vía Switch SCFD
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Coparticipación: {splitAlcaldiasPct}% del Fondo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
            <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/60">
              <span className="text-[10.5px] uppercase font-bold text-rose-700 dark:text-rose-400">
                Recaudación Municipal Hoy
              </span>
              <div className="text-2xl font-black text-rose-700 dark:text-rose-400 mt-1">
                $0 USD
              </div>
              <p className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-1">
                Las ventas 100% en Instagram/WhatsApp centralizan todo fuera de las haciendas locales.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/25 border-2 border-blue-300 dark:border-blue-700">
              <span className="text-[10.5px] uppercase font-bold text-blue-800 dark:text-blue-300">
                Fondo IAE Digital Propuesto ({splitAlcaldiasPct}%)
              </span>
              <div className="text-2xl font-black text-blue-800 dark:text-blue-300 mt-1 tabular-nums">
                +${repartoAlcaldiasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </div>
              <p className="text-[11px] font-mono text-blue-700 dark:text-blue-400 mt-1 tabular-nums">
                Bs. {formatIntBs(repartoAlcaldiasUsd * bcvRate)} (Tasa BCV)
              </p>
            </div>

            <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800/60">
              <span className="text-[10.5px] uppercase font-bold text-indigo-800 dark:text-indigo-300">
                Base Local Adicional (Taquillas)
              </span>
              <div className="text-2xl font-black text-indigo-800 dark:text-indigo-300 mt-1 tabular-nums">
                ${ingresoTaquillasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </div>
              <p className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-1">
                Comisiones locales en taquillas físicas ({taquillasSharePct}% canal) que generan IAE formal (2,5% = ${(ingresoTaquillasUsd * 0.025).toLocaleString("es-VE", { maximumFractionDigits: 0 })}).
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong>Mecánica SCFD sin alcabalas:</strong> El Switch SCFD registra el estado/municipio de cada comprador digital y dispersa automáticamente el <strong>{splitAlcaldiasPct}%</strong> del fondo a las Alcaldías sin crear permisos municipales duplicados ni sobrecostos para el organizador.
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBNIVEL 2: IOBPAS (TITULARIDAD LEGAL Y APORTE SOCIAL — ARTS. 2 Y 3 LNL)
      ==================================================================== */}
      {activeSubTab === "iobpas" && (
        <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  Subnivel 2: IOBPAS — Restitución Legal y Aporte Social ({horizonteDias}d)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ley Nacional de Lotería (G.O. 38.480): solo las IOBPAS están facultadas para explotar, autorizar y distribuir el aporte social
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Arts. 2, 3 y 29 LNL • {splitIobpasPct}% Fondo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
            <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/60">
              <span className="text-[10.5px] uppercase font-bold text-rose-700 dark:text-rose-400">
                Aporte Social IOBPAS Hoy
              </span>
              <div className="text-2xl font-black text-rose-700 dark:text-rose-400 mt-1">
                $0 USD
              </div>
              <p className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-1">
                El <strong>{pctOcasionalesMercado}%</strong> del mercado usa gratis los sorteos de la Lotería del Táchira sin aportar a hospitales ni beneficencia.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border-2 border-emerald-300 dark:border-emerald-700">
              <span className="text-[10.5px] uppercase font-bold text-emerald-800 dark:text-emerald-300">
                Fondo Beneficencia IOBPAS ({splitIobpasPct}%)
              </span>
              <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                +${repartoIobpasUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </div>
              <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                Bs. {formatIntBs(repartoIobpasUsd * bcvRate)} (Destino Social)
              </p>
            </div>

            <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/60">
              <span className="text-[10.5px] uppercase font-bold text-blue-800 dark:text-blue-300">
                Resolución Art. 30 Prov. 093
              </span>
              <div className="text-lg font-black text-blue-800 dark:text-blue-300 mt-1">
                RIF IOBPAS Activo
              </div>
              <p className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-1">
                Autorizar vía IOBPAS estampa su RIF legal en el comprobante SCFD, destrabando el cumplimiento ante el SENIAT.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="font-bold text-emerald-800 dark:text-emerald-300">
                Art. 2 y Art. 3 (Num. 1) — Ley Nacional de Lotería
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Atribuye <strong>SOLO a las IOBPAS</strong> la explotación y autorización de juegos de lotería y sus modalidades (rifas), con la finalidad exclusiva de obtener fondos para la <strong>beneficencia pública y asistencia social</strong>.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="font-bold text-emerald-800 dark:text-emerald-300">
                Art. 29 (Ord. 1) LNL — Destino Social Blindado
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Tipifica como infracción grave desviar los ingresos de la beneficencia pública. CONALOT no reparte aporte social; restituir la gestión a las IOBPAS reactiva el financiamiento de salud y ayudas sociales en los estados.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBNIVEL 3: SENIAT (10% GGR + 16% IGF + BRECHA FISCAL PERDIDA)
      ==================================================================== */}
      {activeSubTab === "seniat" && (
        <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
                <Coins className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  Subnivel 3: SENIAT — Brecha Fiscal (Lo que deja de percibir sin 10% GGR • {horizonteDias}d)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  El 10% facial (${seniatFacialVigenteUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}) equivale al <strong>{seniatFacialPesoGgrPct.toFixed(1)}% del GGR</strong> → confiscatorio (Arts. 316/317 CRBV) e incobrable
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono shrink-0">
              <span className="text-slate-600 dark:text-slate-400 font-sans font-bold">
                Informalidad actual:
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={informalidadActualPct}
                onChange={(e) => setInformalidadActualPct(Number(e.target.value))}
                className="w-28 accent-rose-600 cursor-pointer"
              />
              <strong className="text-rose-700 dark:text-rose-400 w-9 text-right tabular-nums">
                {informalidadActualPct}%
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
            <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/60">
              <span className="text-[10.5px] uppercase font-bold text-rose-700 dark:text-rose-400 block">
                A. Pérdida Directa: 10% GGR No Cobrado
              </span>
              <div className="text-2xl font-black text-rose-700 dark:text-rose-400 mt-1 tabular-nums">
                -${seniatPerdido10GgrUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </div>
              <p className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-1">
                Ingreso 100% pagable que el Tesoro deja sobre la mesa por exigir base facial en vez de GGR.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60">
              <span className="text-[10.5px] uppercase font-bold text-amber-800 dark:text-amber-300 block">
                B. Fuga Colateral: 16% IGF ({informalidadActualPct}% sin SCFD)
              </span>
              <div className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
                -${seniatFugaIgfUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </div>
              <p className="text-[11px] font-sans text-slate-600 dark:text-slate-400 mt-1">
                De ${retencionIgfTotalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} posibles, hoy solo entran ~${seniatCaptadoHoyEstimadoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border-2 border-emerald-300 dark:border-emerald-700">
              <span className="text-[10.5px] uppercase font-bold text-emerald-800 dark:text-emerald-300 block">
                Total Dejado de Percibir (Recuperable)
              </span>
              <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                +${seniatTotalDejadoPercibirUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD
              </div>
              <div className="text-[11px] font-mono font-bold text-emerald-800 dark:text-emerald-300 mt-1 tabular-nums">
                Bs. {formatIntBs(seniatTotalDejadoPercibirBs)} (Tasa BCV)
              </div>
            </div>
          </div>

          {/* Barra Curva de Laffer + Desglose 16% IGF */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex justify-between font-mono font-bold text-rose-700 dark:text-rose-400">
                <span>10% Facial (En Papel)</span>
                <span className="line-through">${seniatFacialVigenteUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="h-2 rounded-full bg-rose-200 dark:bg-rose-950 overflow-hidden">
                <div className="h-full bg-rose-500/50 w-full" />
              </div>
              <span className="text-[10.5px] text-slate-500 dark:text-slate-400 block">
                Incobrable • Quiebra el mercado (-${Math.abs(balanceSectorVigenteUsd).toLocaleString("es-VE", { maximumFractionDigits: 0 })})
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex justify-between font-mono font-bold text-amber-700 dark:text-amber-400">
                <span>Caja Real Hoy ({100 - informalidadActualPct}%)</span>
                <span>${seniatCaptadoHoyEstimadoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500"
                  style={{
                    width: `${Math.min(100, totalSeniatReformaUsd > 0 ? (seniatCaptadoHoyEstimadoUsd / totalSeniatReformaUsd) * 100 : 0)}%`,
                  }}
                />
              </div>
              <span className="text-[10.5px] text-slate-500 dark:text-slate-400 block">
                0% del 10% GGR + captación parcial del 16% IGF
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 space-y-1.5">
              <div className="flex justify-between font-mono font-bold text-emerald-700 dark:text-emerald-400">
                <span>Caja Real Reforma SCFD</span>
                <span>${totalSeniatReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="h-2 rounded-full bg-emerald-200 dark:bg-emerald-950 overflow-hidden">
                <div className="h-full bg-emerald-600 w-full" />
              </div>
              <span className="text-[10.5px] text-emerald-800 dark:text-emerald-300 block font-semibold">
                100% auditable: 10% GGR + 16% IGF Modelo 3 (RIF IOBPAS)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SUBNIVEL 4: CONALOT & RUNLOT (ASFIXIA 7% FACIAL TIRAJE VS. ROL RECTOR)
      ==================================================================== */}
      {activeSubTab === "conalot" && (
        <div className="bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800/60 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  Subnivel 4: CONALOT &amp; RUNLOT — Auditoría del 7% por Valor Facial del Tiraje ({horizonteDias}d)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Arts. 15, 21 y 22 LNL: CONALOT es ente rector, técnico y fiscalizador — no explotador ni ejecutor de beneficencia pública
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-black px-3 py-1 rounded-full bg-rose-600 text-white tabular-nums">
              Hoy extrae {conalotPesoSobreGgrPct.toFixed(1)}% de todo el GGR
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
            <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/60">
              <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400 block">
                Total Exigido Hoy (Facial Tiraje)
              </span>
              <div className="text-xl font-black text-rose-700 dark:text-rose-400 mt-1 tabular-nums">
                ${totalConalotVigenteUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
              </div>
              <span className="text-[10.5px] font-sans text-slate-600 dark:text-slate-400 block mt-1">
                7% tiraje (${conalotAporte7VigenteUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}) + RUNLOT (${(conalotRunlotAnualPeriodoUsd + conalotRunlotOcasionalPeriodoUsd + conalotPagoPorRifaPermanenteVigenteUsd).toLocaleString("es-VE", { maximumFractionDigits: 0 })})
              </span>
            </div>

            <div className="p-4 rounded-xl bg-rose-50/40 dark:bg-rose-950/15 border border-rose-200 dark:border-rose-900/50">
              <span className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400 block">
                7% Sobre Boletos NO Vendidos ({100 - cuorumVentaPct}%)
              </span>
              <div className="text-xl font-black text-rose-700 dark:text-rose-400 mt-1 tabular-nums">
                ${conalot7SobreNoVendidosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
              </div>
              <span className="text-[10.5px] font-sans text-slate-600 dark:text-slate-400 block mt-1">
                Cobro anticipado sobre ${boletosNoVendidosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} que nunca se vendieron.
              </span>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60">
              <span className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-300 block">
                7% Cobrado Sobre Premios
              </span>
              <div className="text-xl font-black text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
                ${conalot7SobrePremiosUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
              </div>
              <span className="text-[10.5px] font-sans text-slate-600 dark:text-slate-400 block mt-1">
                Grava el 70% de premios (dinero que pertenece al ganador).
              </span>
            </div>

            <div className="p-4 rounded-xl bg-purple-50/70 dark:bg-purple-950/25 border-2 border-purple-300 dark:border-purple-700">
              <span className="text-[10px] uppercase font-bold text-purple-800 dark:text-purple-300 block">
                Tasa CONALOT Propuesta ({splitConalotPct}%)
              </span>
              <div className="text-xl font-black text-purple-800 dark:text-purple-300 mt-1 tabular-nums">
                ${repartoConalotUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}
              </div>
              <span className="text-[10.5px] font-sans text-emerald-700 dark:text-emerald-400 font-semibold block mt-1">
                Libera +${ahorroAlivioFacialUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} de asfixia facial.
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong>Desglose del Fondo Reformado (${fondoSocialRegulatorioUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })} USD):</strong> RUNLOT Anual (~{numOperadoresPermanentes} ops): <strong>${conalotRunlotAnualPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}</strong> + RUNLOT Ocasional ({totalRifasOcasionalesPeriodo}): <strong>${conalotRunlotOcasionalPeriodoUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}</strong> + Aporte 5% s/ GGR Real: <strong>${conalotAporte5GgrReformaUsd.toLocaleString("es-VE", { maximumFractionDigits: 0 })}</strong> → coparticipado automáticamente en <strong>{splitIobpasPct}% IOBPAS</strong>, <strong>{splitAlcaldiasPct}% Alcaldías</strong> y <strong>{splitConalotPct}% CONALOT</strong> conforme a los Arts. 2, 3, 15 y 21 de la Ley Nacional de Lotería.
          </div>
        </div>
      )}

      {/* ====================================================================
          DICTAMEN: 6 COLISIONES NORMATIVAS (PROV. 093 + LEY NACIONAL DE LOTERÍA)
      ==================================================================== */}
      {activeSubTab === "colision_legal" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Gavel className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>6 Colisiones Normativas (Providencia SNAT/2026/00093 + Ley Nacional de Lotería)</span>
            </div>
            <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
              G.O. 43.484 (Abril 2027) • LNL G.O. 38.480
            </span>
          </div>

          <div className="space-y-2.5">
            {[
              {
                title: "1. Art. 30 Prov. 093 (Impresora Fiscal y RIF IOBPAS)",
                clash:
                  "Exige impresora fiscal de apuestas y RIF de una IOBPAS; al ser excluidas las IOBPAS por CONALOT, las rifas digitales quedan fuera del marco del Art. 30.",
                solution:
                  "Restituir la autorización vía IOBPAS (Art. 2 LNL) para estampar el RIF IOBPAS legítimo en el Comprobante Digital SCFD y cumplir literalmente el Art. 30.",
              },
              {
                title: "2. Imprenta Digital (Prov. 102/121) vs. Riferos Ocasionales",
                clash:
                  "Contratar Imprenta Digital + servidores 10 años por cada boleto de $5 en WhatsApp es inviable para el Rifero Ocasional (mayoría).",
                solution:
                  "El Hub SCFD en la nube asigna control API y resguardo 10 años centralizado bajo respaldo IOBPAS sin obligar a imprenta privada por evento.",
              },
              {
                title: "3. Doble Peaje Tecnológico (CONALOT 1,5% vs. SENIAT)",
                clash:
                  "Software homologado privado CONALOT e Imprenta Digital SENIAT operan desconectados y duplican costos.",
                solution:
                  "Ventanilla API Única SCFD: el organizador o taquilla reporta 1 vez y el switch replica en tiempo real a IOBPAS, CONALOT, Alcaldías y SENIAT.",
              },
              {
                title: "4. Cobros y Premios en Dólares ($ USD) vs. BCV / IGTF",
                clash:
                  "Prov. 093 exige expresión exacta en Bs. a tasa BCV y control IGTF (3%) en divisas, imposible manualmente por chat.",
                solution:
                  "Estampado automático de Tasa BCV en vivo + Modelo 3 digital con RIF IOBPAS (retención 16% directa en premios USD o depósito en vehículos).",
              },
              {
                title: "5. Valor Facial del Tiraje (7% + 10%) vs. Base GGR (Arts. 316/317 CRBV)",
                clash:
                  "Cobrar 7% sobre 100% del tiraje emitido (incluyendo boletos no vendidos y premios) + 10% facial confisca el margen y bloquea al SENIAT.",
                solution:
                  "Tributación exclusiva sobre GGR Real (Venta − Premios): libera margen privado y destraba 10% GGR + 16% IGF reales para el Tesoro Nacional.",
              },
              {
                title: "6. Desviación de Competencias (Arts. 2, 3, 15 y 21 LNL vs. Prov. CONALOT)",
                clash:
                  "La LNL atribuye la explotación y el aporte social SÓLO a las IOBPAS; CONALOT es un servicio autónomo técnico-regulador (Art. 15) que no reparte beneficencia.",
                solution:
                  "Devolver la titularidad de licencias y el 60% del fondo social a las IOBPAS, 25% a Alcaldías (IAE) y 15% a CONALOT como tasa de fiscalización (Art. 21 LNL).",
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
                    Solución SCFD + IOBPAS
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
                <strong>Operador Permanente:</strong> licencia anual ($1k) + aporte s/ GGR; crea sorteo propio o usa Lotería del Táchira.{" "}
                <strong>Rifero Ocasional (Mayoría):</strong> licencia por evento ($1k); toma obligatoriamente sorteos de Lotería del Táchira.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Traba Art. 25 en Ocasionales</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Al depender del sorteo único diario del Táchira sin poder crear sorteo propio, resulta imposible repetir el sorteo el mismo día si el número ganador queda sin vender. Integrar Taquillas IOBPAS acelera el cuórum.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
