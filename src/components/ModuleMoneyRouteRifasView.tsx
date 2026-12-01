"use client";

import React, { useState, useEffect } from "react";
import { formatBs, generateDeterministicSha256 } from "@/lib/cryptoUtils";
import {
  ArrowRight,
  Car,
  Coins,
  DollarSign,
  FileText,
  QrCode,
  Scale,
  ShieldCheck,
  X,
} from "lucide-react";

interface ModuleMoneyRouteRifasViewProps {
  onGoToPOS?: () => void;
}

export const ModuleMoneyRouteRifasView: React.FC<
  ModuleMoneyRouteRifasViewProps
> = () => {
  const [bcvRate, setBcvRate] = useState<number>(928.55);
  const [vehicleValueUsd, setVehicleValueUsd] = useState<number>(21000);
  const [monetaryUsdPrize, setMonetaryUsdPrize] = useState<number>(21000);
  const [cashPrizeUsd] = useState<number>(1000);
  const [activeWay, setActiveWay] = useState<
    "monetario_usd" | "especie" | "metalico"
  >("monetario_usd");
  const [showModelo3Modal, setShowModelo3Modal] = useState<boolean>(false);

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

  // Especie (Vehículo)
  const vehicleValueBs = vehicleValueUsd * bcvRate;
  const vehicleIgf16Usd = vehicleValueUsd * 0.16;
  const vehicleIgf16Bs = vehicleValueBs * 0.16;

  // Monetario Principal ($ USD)
  const monetaryUsdPrizeBs = monetaryUsdPrize * bcvRate;
  const monetaryIgf16Usd = monetaryUsdPrize * 0.16;
  const monetaryIgf16Bs = monetaryUsdPrizeBs * 0.16;
  const monetaryNetUsd = monetaryUsdPrize - monetaryIgf16Usd;
  const monetaryNetBs = monetaryUsdPrizeBs - monetaryIgf16Bs;
  const monetaryIgtf3Usd = monetaryNetUsd * 0.03;

  // Secundarios Metálico ($1.000)
  const cashPrizeBs = cashPrizeUsd * bcvRate;
  const cashIgf16Usd = cashPrizeUsd * 0.16;
  const cashIgf16Bs = cashPrizeBs * 0.16;
  const cashNetUsd = cashPrizeUsd - cashIgf16Usd;
  const cashNetBs = cashPrizeBs - cashIgf16Bs;

  const isModelo3Monetary = activeWay === "monetario_usd";
  const modelo3BaseUsd = isModelo3Monetary ? monetaryUsdPrize : vehicleValueUsd;
  const modelo3BaseBs = isModelo3Monetary ? monetaryUsdPrizeBs : vehicleValueBs;
  const modelo3IgfUsd = isModelo3Monetary ? monetaryIgf16Usd : vehicleIgf16Usd;
  const modelo3IgfBs = isModelo3Monetary ? monetaryIgf16Bs : vehicleIgf16Bs;
  const modelo3Hash = generateDeterministicSha256(
    `MODELO3-SENIAT-RIFAS-${isModelo3Monetary ? "USD" : "VEHICULO"}-${modelo3BaseBs}-${modelo3IgfBs}`
  );

  return (
    <div className="space-y-5">
      {/* ====================================================================
          HEADER + SELECTOR VISUAL DE 3 VÍAS (SIN PÁRRAFOS LARGOS)
      ==================================================================== */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                Ruta del Dinero 16% IGF en Rifas Digitales (Art. 65 LISLR + Art. 18 SENIAT)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Retención directa por Operador Permanente o Rifero Ocasional • Planilla 99029 (Concepto 077)
              </p>
            </div>
          </div>

          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            Concepto 077 SENIAT • Tasa BCV: Bs. {formatBs(bcvRate, 2)}
          </span>
        </div>

        {/* Selector de 3 Vías en tarjetas limpias */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-left font-mono">
          <button
            type="button"
            onClick={() => setActiveWay("monetario_usd")}
            className={`p-3 rounded-xl border transition-colors cursor-pointer ${
              activeWay === "monetario_usd"
                ? "bg-blue-50/80 dark:bg-blue-950/30 border-blue-600 dark:border-blue-500"
                : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-400">
              <DollarSign className="w-4 h-4" />
              <span>Vía A: Premio Monetario ($ USD)</span>
            </div>
            <div className="text-[10.5px] text-slate-600 dark:text-slate-400 font-sans mt-0.5">
              Divisible • Retención 16% directa (84% neto)
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveWay("especie")}
            className={`p-3 rounded-xl border transition-colors cursor-pointer ${
              activeWay === "especie"
                ? "bg-amber-50/80 dark:bg-amber-950/30 border-amber-500 dark:border-amber-500"
                : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
              <Car className="w-4 h-4" />
              <span>Vía B: Vehículo 0 Km (Especie)</span>
            </div>
            <div className="text-[10.5px] text-slate-600 dark:text-slate-400 font-sans mt-0.5">
              No divisible • Depósito previo 16% + Acta Art. 25
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveWay("metalico")}
            className={`p-3 rounded-xl border transition-colors cursor-pointer ${
              activeWay === "metalico"
                ? "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-600 dark:border-emerald-500"
                : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <Coins className="w-4 h-4" />
              <span>Vía C: Metálico Secundario ($1k)</span>
            </div>
            <div className="text-[10.5px] text-slate-600 dark:text-slate-400 font-sans mt-0.5">
              Aproximaciones • Retención 16% al transferir
            </div>
          </button>
        </div>
      </div>

      {/* ====================================================================
          VÍA A: PREMIO MONETARIO EN DÓLARES ($ USD) — ECUACIÓN VISUAL EN 1 LÍNEA
      ==================================================================== */}
      {activeWay === "monetario_usd" && (
        <div className="space-y-5">
          {/* Selector monto USD + Ecuación Visual Gigante */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  Premio Monetario USD:
                </span>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={monetaryUsdPrize}
                  onChange={(e) =>
                    setMonetaryUsdPrize(
                      Math.max(500, Number(e.target.value) || 0)
                    )
                  }
                  className="w-24 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold tabular-nums"
                />
                {[10000, 21000, 35000].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setMonetaryUsdPrize(p)}
                    className={`px-2 py-1 rounded border font-bold cursor-pointer ${
                      monetaryUsdPrize === p
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    ${p / 1000}k
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowModelo3Modal(true)}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ver Modelo 3 (USD)</span>
              </button>
            </div>

            {/* ECUACIÓN VISUAL EN 1 RENGLÓN */}
            <div className="grid grid-cols-1 md:grid-cols-11 gap-2 items-center font-mono text-center">
              <div className="md:col-span-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-bold block">
                  Premio Bruto (100%)
                </span>
                <div className="text-xl font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                  ${monetaryUsdPrize.toLocaleString()} USD
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Bs. {formatBs(monetaryUsdPrizeBs, 0)}
                </div>
              </div>

              <div className="md:col-span-1 text-xl font-black text-slate-400">−</div>

              <div className="md:col-span-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                <span className="text-[10px] uppercase text-rose-700 dark:text-rose-400 font-bold block">
                  16% IGF Directo (SENIAT)
                </span>
                <div className="text-xl font-black text-rose-700 dark:text-rose-400 tabular-nums mt-0.5">
                  -${monetaryIgf16Usd.toLocaleString()} USD
                </div>
                <div className="text-[11px] text-rose-700/80 dark:text-rose-300 tabular-nums">
                  -Bs. {formatBs(monetaryIgf16Bs, 0)} (BCV)
                </div>
              </div>

              <div className="md:col-span-1 text-xl font-black text-slate-400">=</div>

              <div className="md:col-span-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                <span className="text-[10px] uppercase text-emerald-700 dark:text-emerald-400 font-bold block">
                  84% Neto al Ganador
                </span>
                <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                  ${monetaryNetUsd.toLocaleString()} USD
                </div>
                <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300 tabular-nums">
                  Bs. {formatBs(monetaryNetBs, 0)} • Sin depósito previo
                </div>
              </div>
            </div>

            <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-lg px-3 py-2 flex flex-wrap justify-between gap-2">
              <span>Nota Cambiaria (Prov. 093): Entero del 16% IGF al SENIAT en Bs. a Tasa Oficial BCV del día.</span>
              <strong>Contingencia IGTF 3% (divisa no bancaria): ${formatBs(monetaryIgtf3Usd, 2)} USD</strong>
            </div>
          </div>

          {/* PIPELINE 5 ESTACIONES ULTRA-CORTO */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
            {[
              ["1", "Boleto Ganador", "Validado en Call Center contra sorteo oficial."],
              ["2", "Premio Divisible", "El dinero sí se fracciona en la fuente (84% / 16%)."],
              ["3", "Retención 16% IGF", `Se retienen $${monetaryIgf16Usd.toLocaleString()} con tasa BCV.`],
              ["4", "Pago 84% + Modelo 3", `Transferencia de $${monetaryNetUsd.toLocaleString()} netos + SHA-256.`],
              ["5", "Entero Planilla 99029", "100% del 16% enterado al Tesoro (Concepto 077)."],
            ].map(([num, title, desc]) => (
              <div
                key={num}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <span className="inline-flex w-6 h-6 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-mono font-bold text-xs items-center justify-center">
                  {num}
                </span>
                <div className="font-bold text-slate-900 dark:text-white">{title}</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ====================================================================
          VÍA B: PREMIO EN ESPECIE (VEHÍCULO 0 KM) — ECUACIÓN VISUAL EN 1 LÍNEA
      ==================================================================== */}
      {activeWay === "especie" && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-amber-700 dark:text-amber-400">
                  Valor Vehículo 0 Km ($ USD):
                </span>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={vehicleValueUsd}
                  onChange={(e) =>
                    setVehicleValueUsd(
                      Math.max(1000, Number(e.target.value) || 1000)
                    )
                  }
                  className="w-24 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold tabular-nums"
                />
                {[10000, 21000, 35000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVehicleValueUsd(v)}
                    className={`px-2 py-1 rounded border font-bold cursor-pointer ${
                      vehicleValueUsd === v
                        ? "bg-amber-600 text-white border-amber-600"
                        : "bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    ${v / 1000}k
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowModelo3Modal(true)}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ver Modelo 3</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-11 gap-2 items-center font-mono text-center">
              <div className="md:col-span-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-bold block">
                  Vehículo Íntegro (100%)
                </span>
                <div className="text-xl font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                  ${vehicleValueUsd.toLocaleString()} USD
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Bs. {formatBs(vehicleValueBs, 0)}
                </div>
              </div>

              <div className="md:col-span-1 text-xl font-black text-slate-400">+</div>

              <div className="md:col-span-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <span className="text-[10px] uppercase text-amber-800 dark:text-amber-300 font-bold block">
                  Depósito Previo Ganador (16%)
                </span>
                <div className="text-xl font-black text-amber-700 dark:text-amber-400 tabular-nums mt-0.5">
                  ${vehicleIgf16Usd.toLocaleString()} USD
                </div>
                <div className="text-[11px] text-amber-800 dark:text-amber-300 tabular-nums">
                  Bs. {formatBs(vehicleIgf16Bs, 0)}
                </div>
              </div>

              <div className="md:col-span-1 flex justify-center text-slate-400">
                <ArrowRight className="w-5 h-5" />
              </div>

              <div className="md:col-span-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                <span className="text-[10px] uppercase text-emerald-700 dark:text-emerald-400 font-bold block">
                  Traspaso Legal Habilitado
                </span>
                <div className="text-base font-black text-emerald-700 dark:text-emerald-400 mt-1">
                  Modelo 3 + Acta Art. 25
                </div>
                <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300 font-sans">
                  Entrega formal 0 Km
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
            {[
              ["1", "Boleto Ganador", "Acierta el número; nace hecho imponible (Art. 65 LISLR)."],
              ["2", "No Divisible", "El vehículo no puede fraccionarse al 84%."],
              ["3", "Depósito 16%", `Ganador deposita $${vehicleIgf16Usd.toLocaleString()} al Agente de Retención.`],
              ["4", "Modelo 3 SCFD", "Emisión digital firmada + Planilla 99029 SENIAT."],
              ["5", "Acta Art. 25", "Suscripción del Acta de Entrega y traspaso del auto."],
            ].map(([num, title, desc]) => (
              <div
                key={num}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <span className="inline-flex w-6 h-6 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-mono font-bold text-xs items-center justify-center">
                  {num}
                </span>
                <div className="font-bold text-slate-900 dark:text-white">{title}</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ====================================================================
          VÍA C: PREMIOS SECUNDARIOS EN METÁLICO ($1.000)
      ==================================================================== */}
      {activeWay === "metalico" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-11 gap-2 items-center font-mono text-center">
            <div className="md:col-span-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-bold block">
                Premio Secundario (100%)
              </span>
              <div className="text-xl font-black text-slate-900 dark:text-white tabular-nums mt-0.5">
                ${cashPrizeUsd.toLocaleString()} USD
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                Bs. {formatBs(cashPrizeBs, 0)}
              </div>
            </div>
            <div className="md:col-span-1 text-xl font-black text-slate-400">−</div>
            <div className="md:col-span-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
              <span className="text-[10px] uppercase text-rose-700 dark:text-rose-400 font-bold block">
                16% IGF Retenido
              </span>
              <div className="text-xl font-black text-rose-700 dark:text-rose-400 tabular-nums mt-0.5">
                -${cashIgf16Usd.toLocaleString()} USD
              </div>
              <div className="text-[11px] text-rose-700/80 dark:text-rose-300 tabular-nums">
                -Bs. {formatBs(cashIgf16Bs, 0)}
              </div>
            </div>
            <div className="md:col-span-1 text-xl font-black text-slate-400">=</div>
            <div className="md:col-span-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
              <span className="text-[10px] uppercase text-emerald-700 dark:text-emerald-400 font-bold block">
                84% Neto Transferido
              </span>
              <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                ${cashNetUsd.toLocaleString()} USD
              </div>
              <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300 tabular-nums">
                Bs. {formatBs(cashNetBs, 0)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              Retenido y enterado directamente por el Operador Permanente o Rifero Ocasional bajo Concepto 077 (Planilla 99029) vía API SCFD.
            </span>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL COMPROBANTE MODELO 3 SENIAT
      ==================================================================== */}
      {showModelo3Modal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl max-w-lg w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-slate-900 dark:text-zinc-100 font-bold text-sm">
                <FileText className="w-4 h-4 text-purple-800 dark:text-purple-400" />
                <span>Comprobante Modelo 3 SENIAT</span>
              </div>
              <button
                type="button"
                onClick={() => setShowModelo3Modal(false)}
                className="text-slate-500 hover:text-slate-900 dark:hover:text-zinc-200 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white text-slate-950 font-mono p-4 rounded-xl text-[11px] leading-relaxed space-y-2 border border-slate-200">
              <div className="text-center font-extrabold text-xs border-b border-slate-300 pb-1">
                SENIAT • RETENCIÓN GANANCIAS FORTUITAS (MODELO 3)
                <div className="text-[9.5px] font-bold text-purple-900">
                  ART. 18 PROVIDENCIA SNAT/2026/00093 • CONCEPTO 077
                </div>
              </div>
              <div className="space-y-1 text-[10px]">
                <div>
                  <strong>IOBPAS Autorizante (Art. 2 LNL / Art. 30 Prov. 093):</strong>{" "}
                  RIF G-20001824-5 (Respaldo Beneficencia Pública)
                </div>
                <div>
                  <strong>Agente de Retención:</strong> Operador Permanente / Rifero Ocasional (SCFD • CONALOT)
                </div>
                <div>
                  <strong>Tipo:</strong>{" "}
                  {isModelo3Monetary
                    ? "Premio Monetario en Dólares ($ USD — Retención Directa 16%)"
                    : "Premio en Especie (Vehículo 0 Km — Depósito Previo 16%)"}
                </div>
                <div>
                  <strong>Base Imponible (Tasa BCV Bs. {formatBs(bcvRate, 2)}):</strong> Bs.{" "}
                  {formatBs(modelo3BaseBs, 2)} (${modelo3BaseUsd.toLocaleString()} USD)
                </div>
                <div className="font-extrabold text-purple-950 border-t border-slate-300 pt-1">
                  <strong>16% IGF Enterado:</strong> Bs. {formatBs(modelo3IgfBs, 2)} ($
                  {modelo3IgfUsd.toLocaleString()} USD)
                </div>
              </div>
              <div className="pt-2 border-t border-dashed border-slate-400 flex items-center justify-between text-[9px] text-slate-600">
                <QrCode className="w-9 h-9 text-slate-950" />
                <div className="text-right">
                  <div>Firma Digital SUSCERTE • SCFD</div>
                  <div className="font-bold text-slate-800">
                    Hash: {modelo3Hash.slice(0, 20)}...
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowModelo3Modal(false)}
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
