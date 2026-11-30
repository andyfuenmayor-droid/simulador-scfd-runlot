"use client";

import React, { useState, useEffect } from "react";
import { RecordedPOSTicket } from "@/types/simulator";
import { formatBs, generateDeterministicSha256 } from "@/lib/cryptoUtils";
import {
  Award,
  Building2,
  Car,
  CheckCircle2,
  Coins,
  Download,
  FileCode2,
  FileText,
  Landmark,
  Layers,
  Scale,
  ShieldCheck,
  Store,
  Ticket,
} from "lucide-react";

interface ModuleMoneyRouteConsolidadoViewProps {
  lotteryTickets?: RecordedPOSTicket[];
}

export const ModuleMoneyRouteConsolidadoView: React.FC<
  ModuleMoneyRouteConsolidadoViewProps
> = ({ lotteryTickets = [] }) => {
  const [bcvRate, setBcvRate] = useState<number>(901.62);

  useEffect(() => {
    fetch("/api/bcv")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.rate === "number" && data.rate > 0) {
          setBcvRate(data.rate);
        }
      })
      .catch(() => {});
  }, []);

  // Totales Lotería
  const lotTotalSales = lotteryTickets.reduce((a, b) => a + b.totalFacial, 0);
  const lotGrossPrize = lotteryTickets.reduce(
    (a, b) => a + b.guaranteedOrMaxGrossPrize,
    0
  );
  const lotIgf16 = lotteryTickets.reduce(
    (a, b) => a + b.guaranteedOrMaxIgf16,
    0
  );
  const lotNetPaid = lotteryTickets.reduce(
    (a, b) => a + b.guaranteedOrMaxNetPrize,
    0
  );

  // Rifas simuladas (Emisión estándar 1.000 boletos a $30 USD = $30.000 USD)
  const rifaTotalSalesUsd = 30000;
  const rifaTotalSalesBs = rifaTotalSalesUsd * bcvRate;
  const rifaCashPrizeUsd = 1000;
  const rifaCashPrizeBs = rifaCashPrizeUsd * bcvRate;
  const rifaCashIgf16Bs = rifaCashPrizeBs * 0.16;
  const rifaCashNetBs = rifaCashPrizeBs - rifaCashIgf16Bs;

  const rifaVehiclePrizeUsd = 21000; // 70% emisión
  const rifaVehiclePrizeBs = rifaVehiclePrizeUsd * bcvRate;
  const rifaVehicleIgf16Bs = rifaVehiclePrizeBs * 0.16;

  // Gran Total Consolidado
  const grandTotalSalesBs = lotTotalSales + rifaTotalSalesBs;
  const grandTotalGrossPrizesBs =
    lotGrossPrize + rifaCashPrizeBs + rifaVehiclePrizeBs;
  const grandTotalIgf16Bs =
    lotIgf16 + rifaCashIgf16Bs + rifaVehicleIgf16Bs;
  const grandTotalNetPrizesBs =
    lotNetPaid + rifaCashNetBs + rifaVehiclePrizeBs; // Vehículo entregado completo

  return (
    <div className="space-y-6">
      {/* Banner Superior de Consolidación */}
      <div className="p-5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-900 dark:text-zinc-100 font-bold text-base">
            <Building2 className="w-5 h-5 text-purple-900 dark:text-purple-400" />
            <span>Consolidación Fiscal SENIAT: Lotería Tradicional + Rifas Oficiales</span>
          </div>
          <span className="text-xs font-mono text-purple-900 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 px-2.5 py-0.5 rounded border border-purple-200 dark:border-purple-800 font-medium">
            Agente Único: Operadora Oficial C.A. (J-98765432-1)
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed max-w-4xl">
          Demostración de la armonización tributaria integral: tanto las loterías tradicionales (Triples y Animalitos) como las rifas en metálico y especie convergen en una <strong>única declaración mensual XML ante el SENIAT (Planilla 99029 • Concepto 077)</strong>. Las Taquillas y Comercializadoras quedan exoneradas de retener y enterar, eliminando la duplicidad de reportes fiscales.
        </p>
      </div>

      {/* Grid de 4 Métricas Clave */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
        <div className="p-4 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-1 shadow-sm">
          <span className="text-slate-500 dark:text-zinc-400">Ventas Consolidadas Red:</span>
          <div className="text-lg font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
            Bs. {formatBs(grandTotalSalesBs, 2)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-zinc-400 block tabular-nums">
            Lotería: Bs. {formatBs(lotTotalSales, 0)} | Rifas: Bs. {formatBs(rifaTotalSalesBs, 0)}
          </span>
        </div>

        <div className="p-4 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-1 shadow-sm">
          <span className="text-slate-500 dark:text-zinc-400">Premios Brutos Liquidados:</span>
          <div className="text-lg font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
            Bs. {formatBs(grandTotalGrossPrizesBs, 2)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-zinc-400 block">
            Efectivo + Metálico + Vehículo 0 Km
          </span>
        </div>

        <div className="p-4 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-1 shadow-sm">
          <span className="text-slate-500 dark:text-zinc-400 font-bold">Total Retención 16% IGF:</span>
          <div className="text-xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">
            -Bs. {formatBs(grandTotalIgf16Bs, 2)}
          </div>
          <span className="text-[10px] text-rose-700/80 dark:text-rose-400/80 block">
            Enterado al SENIAT (Planilla 99029)
          </span>
        </div>

        <div className="p-4 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-1 shadow-sm">
          <span className="text-slate-500 dark:text-zinc-400 font-bold">Premios Netos al Público:</span>
          <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            Bs. {formatBs(grandTotalNetPrizesBs, 2)}
          </div>
          <span className="text-[10px] text-emerald-700/80 dark:text-emerald-400/80 block">
            84% Efectivo + Vehículo 100% íntegro
          </span>
        </div>
      </div>

      {/* Tabla Maestra Comparativa de Retenciones por Modalidad */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
        <table className="w-full text-xs text-left font-mono">
          <thead className="bg-slate-50 dark:bg-zinc-950 text-slate-500 dark:text-zinc-400 text-[11px] border-b border-slate-200 dark:border-zinc-800 uppercase tracking-wider">
            <tr>
              <th className="p-3">Modalidad / Juego</th>
              <th className="p-3">Sujeto / Ente</th>
              <th className="p-3 text-right">Venta Facial (Bs.)</th>
              <th className="p-3 text-right">Premio Bruto (Bs.)</th>
              <th className="p-3 text-right text-rose-700 dark:text-rose-400">16% IGF SENIAT (Bs.)</th>
              <th className="p-3 text-right text-emerald-700 dark:text-emerald-400">Neto al Ganador (Bs.)</th>
              <th className="p-3 text-center">Mecánica Legal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-zinc-800 text-slate-700 dark:text-zinc-300">
            {/* Fila 1: Triples */}
            <tr className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors">
              <td className="p-3 font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Ticket className="w-3.5 h-3.5 text-blue-900 dark:text-blue-400" />
                <span>Triples Tradicionales (600x)</span>
              </td>
              <td className="p-3 text-slate-500 dark:text-zinc-400">Lotería del Zulia / Táchira</td>
              <td className="p-3 text-right font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                Bs. {formatBs(lotteryTickets.find((t) => t.modalityId === "triples")?.totalFacial || 1000000, 2)}
              </td>
              <td className="p-3 text-right text-slate-900 dark:text-zinc-100 tabular-nums">
                Bs. {formatBs(lotteryTickets.find((t) => t.modalityId === "triples")?.guaranteedOrMaxGrossPrize || 600000, 2)}
              </td>
              <td className="p-3 text-right font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                -Bs. {formatBs(lotteryTickets.find((t) => t.modalityId === "triples")?.guaranteedOrMaxIgf16 || 96000, 2)}
              </td>
              <td className="p-3 text-right font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                Bs. {formatBs(lotteryTickets.find((t) => t.modalityId === "triples")?.guaranteedOrMaxNetPrize || 504000, 2)}
              </td>
              <td className="p-3 text-center">
                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-[10px] font-medium border border-slate-200 dark:border-zinc-700">
                  Retención en Caja (84%)
                </span>
              </td>
            </tr>

            {/* Fila 2: Animalitos */}
            <tr className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors">
              <td className="p-3 font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Coins className="w-3.5 h-3.5 text-blue-900 dark:text-blue-400" />
                <span>Animalitos Figuras (30x)</span>
              </td>
              <td className="p-3 text-slate-500 dark:text-zinc-400">Lotería de Oriente / Zulia</td>
              <td className="p-3 text-right font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                Bs. {formatBs(lotteryTickets.find((t) => t.modalityId === "animalitos")?.totalFacial || 38000, 2)}
              </td>
              <td className="p-3 text-right text-slate-900 dark:text-zinc-100 tabular-nums">
                Bs. {formatBs(lotteryTickets.find((t) => t.modalityId === "animalitos")?.guaranteedOrMaxGrossPrize || 30000, 2)}
              </td>
              <td className="p-3 text-right font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                -Bs. {formatBs(lotteryTickets.find((t) => t.modalityId === "animalitos")?.guaranteedOrMaxIgf16 || 4800, 2)}
              </td>
              <td className="p-3 text-right font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                Bs. {formatBs(lotteryTickets.find((t) => t.modalityId === "animalitos")?.guaranteedOrMaxNetPrize || 25200, 2)}
              </td>
              <td className="p-3 text-center">
                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-[10px] font-medium border border-slate-200 dark:border-zinc-700">
                  Retención en Caja (84%)
                </span>
              </td>
            </tr>

            {/* Fila 3: Rifa Metálico */}
            <tr className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors">
              <td className="p-3 font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-purple-900 dark:text-purple-400" />
                <span>Rifa Premios Metálico ($1.000)</span>
              </td>
              <td className="p-3 text-slate-500 dark:text-zinc-400">Aproximaciones / Terminales</td>
              <td className="p-3 text-right font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                (Incluido en Rifa)
              </td>
              <td className="p-3 text-right text-slate-900 dark:text-zinc-100 tabular-nums">
                Bs. {formatBs(rifaCashPrizeBs, 2)}
              </td>
              <td className="p-3 text-right font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                -Bs. {formatBs(rifaCashIgf16Bs, 2)}
              </td>
              <td className="p-3 text-right font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                Bs. {formatBs(rifaCashNetBs, 2)}
              </td>
              <td className="p-3 text-center">
                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-[10px] font-medium border border-slate-200 dark:border-zinc-700">
                  Retención en Caja (84%)
                </span>
              </td>
            </tr>

            {/* Fila 4: Rifa Vehículo en Especie */}
            <tr className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors">
              <td className="p-3 font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Car className="w-3.5 h-3.5 text-purple-900 dark:text-purple-400" />
                <span>Rifa Premio Vehículo 0 Km (70%)</span>
              </td>
              <td className="p-3 text-slate-500 dark:text-zinc-400">Lotería del Táchira (Triple Táchira)</td>
              <td className="p-3 text-right font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                Bs. {formatBs(rifaTotalSalesBs, 2)}
              </td>
              <td className="p-3 text-right text-slate-900 dark:text-zinc-100 font-bold tabular-nums">
                Bs. {formatBs(rifaVehiclePrizeBs, 2)}
              </td>
              <td className="p-3 text-right font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                -Bs. {formatBs(rifaVehicleIgf16Bs, 2)}
              </td>
              <td className="p-3 text-right font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                Vehículo 0 Km Íntegro
              </td>
              <td className="p-3 text-center">
                <span className="px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-300 text-[10px] font-medium border border-purple-200 dark:border-purple-800">
                  Comprobante Modelo 3
                </span>
              </td>
            </tr>

            {/* Fila Totalizadora */}
            <tr className="bg-slate-100 dark:bg-zinc-950 font-bold border-t-2 border-slate-300 dark:border-zinc-700 text-sm">
              <td className="p-3.5 text-slate-900 dark:text-zinc-100" colSpan={2}>
                TOTAL CONSOLIDADO SENIAT (PLANILLA 99029 • XML CONCEPTO 077)
              </td>
              <td className="p-3.5 text-right font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                Bs. {formatBs(grandTotalSalesBs, 2)}
              </td>
              <td className="p-3.5 text-right font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                Bs. {formatBs(grandTotalGrossPrizesBs, 2)}
              </td>
              <td className="p-3.5 text-right font-bold text-rose-700 dark:text-rose-400 text-base tabular-nums">
                -Bs. {formatBs(grandTotalIgf16Bs, 2)}
              </td>
              <td className="p-3.5 text-right font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                Bs. {formatBs(grandTotalNetPrizesBs, 2)}
              </td>
              <td className="p-3.5 text-center">
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>100% Enterado</span>
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

