"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  BetPlay,
  EcosystemMode,
  GAME_MODALITIES,
  GameModalityConfig,
  GameModalityId,
  RecordedPOSTicket,
  RecordedRaffleTicket,
  SCFDTransactionLog,
} from "@/types/simulator";
import {
  ANIMALITOS_38_FIGURES,
  buildFullTirajePlays,
  buildSCFDPayload,
  formatBs,
  generateDeterministicSha256,
  getTotalCombinationsCount,
  isPlaysFullTiraje,
} from "@/lib/cryptoUtils";
import { Module1POS } from "@/components/Module1POS";
import { Module1RifasPOS } from "@/components/Module1RifasPOS";
import { Module2FinancialCalculator } from "@/components/Module2FinancialCalculator";
import { ModuleMoneyRouteIGF } from "@/components/ModuleMoneyRouteIGF";
import { Module4TributosEntes } from "@/components/Module4TributosEntes";
import { Module3TelemetryConsole } from "@/components/Module3TelemetryConsole";
import { Module5TransactionalHub } from "@/components/Module5TransactionalHub";
import { Module4Roadmap } from "@/components/Module4Roadmap";
import {
  Building2,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Moon,
  Network,
  Printer,
  ShieldCheck,
  Sun,
  Terminal,
  Ticket,
} from "lucide-react";

type ActiveTabId =
  | "module1"
  | "module2"
  | "module_igf"
  | "module_tributos"
  | "module3"
  | "module4";

export default function SimulatorDashboardPage() {
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [ecosystemMode, setEcosystemMode] = useState<EcosystemMode>("loteria");
  const [activeTab, setActiveTab] = useState<ActiveTabId>("module1");
  const [activeModalityId, setActiveModalityId] =
    useState<GameModalityId>("animalitos");
  const [headerBcvRate, setHeaderBcvRate] = useState<number>(904.45);

  useEffect(() => {
    fetch("/api/bcv")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.rate === "number" && data.rate > 0) {
          setHeaderBcvRate(data.rate);
        }
      })
      .catch(() => {});
  }, []);

  // Jugadas activas cargadas por defecto: Tiraje Completo en Triples (1.000 comb.) y Animalitos (38 figuras)
  const [playsByModality, setPlaysByModality] = useState<
    Record<GameModalityId, BetPlay[]>
  >(() => ({
    animalitos: buildFullTirajePlays("animalitos", 1000),
    triples: buildFullTirajePlays("triples", 1000),
  }));

  const [ticketSequence, setTicketSequence] = useState<number>(12347);
  const [drawNumber] = useState<string>("4501");
  const [dateTimeStr, setDateTimeStr] = useState<string>("02/11/2026 16:30:00");
  const [timestampMs, setTimestampMs] = useState<number>(1793651400000);

  // Tickets o Tirajes efectivamente emitidos en caja cargados por defecto con tiraje completo
  const [emittedTickets, setEmittedTickets] = useState<RecordedPOSTicket[]>(() => {
    const tripPlays = buildFullTirajePlays("triples", 1000);
    const animPlays = buildFullTirajePlays("animalitos", 1000);
    const timeStr = "02/11/2026 16:30:00";
    const timeMs = 1793651400000;

    const tripPayload = buildSCFDPayload({
      ticketNumber: "00012345",
      drawNumber: "4501",
      modality: "triples",
      modalityName: GAME_MODALITIES.triples.name,
      multiplier: GAME_MODALITIES.triples.multiplier,
      plays: tripPlays,
      timestampMs: timeMs,
    });

    const animPayload = buildSCFDPayload({
      ticketNumber: "00012346",
      drawNumber: "4501",
      modality: "animalitos",
      modalityName: GAME_MODALITIES.animalitos.name,
      multiplier: GAME_MODALITIES.animalitos.multiplier,
      plays: animPlays,
      timestampMs: timeMs + 1500,
    });

    const tripRecord: RecordedPOSTicket = {
      ticketNumber: "00012345",
      drawNumber: "4501",
      timestamp: timeStr,
      modalityId: "triples",
      modalityName: GAME_MODALITIES.triples.shortName,
      multiplier: 600,
      plays: tripPlays,
      isFullTiraje: true,
      tirajeOptionCount: 1000,
      unitBetAmount: 1000,
      totalFacial: 1000000,
      guaranteedOrMaxGrossPrize: 600000,
      guaranteedOrMaxIgf16: 96000,
      guaranteedOrMaxNetPrize: 504000,
      sha256Hash: String(tripPayload.hmac_sha256_signature || ""),
      status: "EMITIDO_EN_CAJA",
    };

    const animRecord: RecordedPOSTicket = {
      ticketNumber: "00012346",
      drawNumber: "4501",
      timestamp: timeStr,
      modalityId: "animalitos",
      modalityName: GAME_MODALITIES.animalitos.shortName,
      multiplier: 30,
      plays: animPlays,
      isFullTiraje: true,
      tirajeOptionCount: 38,
      unitBetAmount: 1000,
      totalFacial: 38000,
      guaranteedOrMaxGrossPrize: 30000,
      guaranteedOrMaxIgf16: 4800,
      guaranteedOrMaxNetPrize: 25200,
      sha256Hash: String(animPayload.hmac_sha256_signature || ""),
      status: "EMITIDO_EN_CAJA",
    };

    return [tripRecord, animRecord];
  });

  useEffect(() => {
    const savedTheme = (localStorage.getItem("scfd_theme") as "dark" | "light") || "dark";
    setTheme(savedTheme);
    if (savedTheme === "light") {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("scfd_theme", nextTheme);
    if (nextTheme === "light") {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
      document.documentElement.classList.add("dark");
    }
  };

  const currentModality = GAME_MODALITIES[activeModalityId];
  const currentPlays = playsByModality[activeModalityId];
  const ticketNumberStr = String(ticketSequence).padStart(8, "0");

  // Payload y Hash SHA-256 sincronizados en tiempo real con el estado actual del POS
  const currentSCFDPayload = useMemo(() => {
    return buildSCFDPayload({
      ticketNumber: ticketNumberStr,
      drawNumber,
      modality: activeModalityId,
      modalityName: currentModality.name,
      multiplier: currentModality.multiplier,
      plays: currentPlays,
      timestampMs,
    });
  }, [
    ticketNumberStr,
    drawNumber,
    activeModalityId,
    currentModality.name,
    currentModality.multiplier,
    currentPlays,
    timestampMs,
  ]);

  const sha256Hash = String(currentSCFDPayload.hmac_sha256_signature || "");

  // Registro del Ticket / Tiraje activo en pantalla POS
  const activeTicketRecord: RecordedPOSTicket = useMemo(() => {
    const totalFacial = currentPlays.reduce(
      (acc, p) => acc + (Number(p.amount) || 0),
      0
    );
    const fullTiraje = isPlaysFullTiraje(activeModalityId, currentPlays);
    const tirajeOptionCount = getTotalCombinationsCount(currentPlays);
    const unitBetAmount =
      tirajeOptionCount > 0 ? totalFacial / tirajeOptionCount : 0;

    // En Tiraje Completo, exactamente 1 opción gana (unitBetAmount * multiplier)
    const guaranteedOrMaxGrossPrize = fullTiraje
      ? unitBetAmount * currentModality.multiplier
      : currentPlays.reduce(
          (acc, p) => acc + (Number(p.amount) || 0) * currentModality.multiplier,
          0
        );

    const guaranteedOrMaxIgf16 = Number(
      (guaranteedOrMaxGrossPrize * 0.16).toFixed(2)
    );
    const guaranteedOrMaxNetPrize = Number(
      (guaranteedOrMaxGrossPrize - guaranteedOrMaxIgf16).toFixed(2)
    );

    return {
      ticketNumber: ticketNumberStr,
      drawNumber,
      timestamp: dateTimeStr,
      modalityId: activeModalityId,
      modalityName: currentModality.shortName,
      multiplier: currentModality.multiplier,
      plays: currentPlays,
      isFullTiraje: fullTiraje,
      tirajeOptionCount,
      unitBetAmount,
      totalFacial,
      guaranteedOrMaxGrossPrize,
      guaranteedOrMaxIgf16,
      guaranteedOrMaxNetPrize,
      sha256Hash,
      status: "EN_PANTALLA_POS",
    };
  }, [
    currentPlays,
    currentModality.multiplier,
    currentModality.shortName,
    ticketNumberStr,
    drawNumber,
    dateTimeStr,
    activeModalityId,
    sha256Hash,
  ]);

  // Si hay tickets emitidos en caja, la base contable son ÚNICAMENTE los tickets emitidos en caja.
  // Si aún no se ha emitido ningún ticket en caja pero hay jugadas activas en la pantalla del POS con venta > 0,
  // usamos ese ticket activo como vista previa en tiempo real (sin duplicar jamás con los emitidos).
  // Si no hay jugadas ni tickets emitidos, la lista está vacía (Bs. 0,00).
  const recordedTicketsForCalc: RecordedPOSTicket[] = useMemo(() => {
    if (emittedTickets.length > 0) {
      return emittedTickets;
    }
    if (currentPlays.length > 0 && activeTicketRecord.totalFacial > 0) {
      return [activeTicketRecord];
    }
    return [];
  }, [emittedTickets, currentPlays.length, activeTicketRecord]);

  const totalSalesRecordedInPOS = useMemo(() => {
    return recordedTicketsForCalc.reduce((acc, t) => acc + t.totalFacial, 0);
  }, [recordedTicketsForCalc]);

  // Tirajes de Rifas efectivamente emitidos en caja cargados por defecto con Ambas Ventas (Opción A 1.000 boletos @ $30 y Opción B 10.000 boletos @ $5)
  const [emittedRaffleTickets, setEmittedRaffleTickets] = useState<
    RecordedRaffleTicket[]
  >(() => {
    const bcv = 904.45;

    // Ticket 1: Opción A - Rifa de Triples (1.000 Números @ $30 USD = $30.000 USD)
    const tripPriceUsd = 30;
    const tripQty = 1000;
    const tripTotalUsd = tripQty * tripPriceUsd; // $30.000 USD
    const tripTotalBs = tripTotalUsd * bcv;
    const tripVehUsd = tripTotalUsd * 0.7; // $21.000 USD
    const tripVehBs = tripVehUsd * bcv;
    const tripCashUsd = 1000;
    const tripCashBs = tripCashUsd * bcv;
    const tripHash = generateDeterministicSha256("RIFA-TIRAJE-1000-TRIPLES-30USD");

    // Ticket 2: Opción B - Rifa Menor 4 Cifras (10.000 Números @ $5 USD = $50.000 USD)
    const superPriceUsd = 5;
    const superQty = 10000;
    const superTotalUsd = superQty * superPriceUsd; // $50.000 USD
    const superTotalBs = superTotalUsd * bcv;
    const superVehUsd = superTotalUsd * 0.7; // $35.000 USD
    const superVehBs = superVehUsd * bcv;
    const superCashUsd = 1000;
    const superCashBs = superCashUsd * bcv;
    const superHash = generateDeterministicSha256("RIFA-TIRAJE-10000-SUPERGANA-5USD");

    return [
      {
        ticketNumber: "TIRAJE-000001",
        series: "A",
        selectedNumber: "000 AL 999 (TIRAJE COMPLETO)",
        isFullTiraje: true,
        totalTirajeTickets: tripQty,
        totalTirajeUsd: tripTotalUsd,
        totalTirajeBs: tripTotalBs,
        drawReference: "Sorteo Triple Táchira (16:30 hrs - IOBPAS Táchira)",
        drawDate: "15/12/2026",
        modalityId: "rifa_triples_1000",
        modalityName: "Rifa de Triples (1.000 Números • 000 al 999)",
        ticketPriceUsd: tripPriceUsd,
        ticketPriceBs: tripPriceUsd * bcv,
        bcvRate: bcv,
        vehiclePrizeUsd: tripVehUsd,
        vehiclePrizeBs: tripVehBs,
        cashPrizeUsd: tripCashUsd,
        cashPrizeBs: tripCashBs,
        cashIgf16Usd: tripCashUsd * 0.16,
        cashIgf16Bs: tripCashBs * 0.16,
        vehicleIgf16Usd: tripVehUsd * 0.16,
        vehicleIgf16Bs: tripVehBs * 0.16,
        sha256Hash: tripHash,
        runlotCode: "RUN-RIF-2026-0042",
        solvencyCode: "SOLV-CONALOT-0089",
        timestamp: "15/12/2026 14:30:00",
        status: "EMITIDO_EN_CAJA",
      },
      {
        ticketNumber: "TIRAJE-000002",
        series: "A",
        selectedNumber: "0000 AL 9999 (TIRAJE COMPLETO)",
        isFullTiraje: true,
        totalTirajeTickets: superQty,
        totalTirajeUsd: superTotalUsd,
        totalTirajeBs: superTotalBs,
        drawReference: "Sorteo Súper Gana de la Lotería del Táchira",
        drawDate: "15/12/2026",
        modalityId: "rifa_supergana_10000",
        modalityName: "Rifa Menor (10.000 Números • 0000 al 9999)",
        ticketPriceUsd: superPriceUsd,
        ticketPriceBs: superPriceUsd * bcv,
        bcvRate: bcv,
        vehiclePrizeUsd: superVehUsd,
        vehiclePrizeBs: superVehBs,
        cashPrizeUsd: superCashUsd,
        cashPrizeBs: superCashBs,
        cashIgf16Usd: superCashUsd * 0.16,
        cashIgf16Bs: superCashBs * 0.16,
        vehicleIgf16Usd: superVehUsd * 0.16,
        vehicleIgf16Bs: superVehBs * 0.16,
        sha256Hash: superHash,
        runlotCode: "RUN-RIF-2026-0042",
        solvencyCode: "SOLV-CONALOT-0089",
        timestamp: "15/12/2026 14:31:30",
        status: "EMITIDO_EN_CAJA",
      },
    ];
  });

  const totalRaffleSalesRecorded = useMemo(() => {
    return emittedRaffleTickets.reduce((acc, t) => {
      return (
        acc +
        (t.isFullTiraje
          ? t.totalTirajeBs || t.ticketPriceBs
          : t.ticketPriceBs)
      );
    }, 0);
  }, [emittedRaffleTickets]);

  const handleEmitRaffleTicket = (newRaffleTicket: RecordedRaffleTicket) => {
    setEmittedRaffleTickets((prev) => [newRaffleTicket, ...prev]);
  };

  const handleClearRaffleTickets = () => {
    setEmittedRaffleTickets([]);
  };

  // Bitácora de transacciones en vivo para el Módulo 3 cargada con los tirajes iniciales
  const [telemetryLogs, setTelemetryLogs] = useState<SCFDTransactionLog[]>(() => {
    const tripPlays = buildFullTirajePlays("triples", 1000);
    const animPlays = buildFullTirajePlays("animalitos", 1000);
    const timeMs = 1793651400000;

    const tripPayload = buildSCFDPayload({
      ticketNumber: "00012345",
      drawNumber: "4501",
      modality: "triples",
      modalityName: GAME_MODALITIES.triples.name,
      multiplier: GAME_MODALITIES.triples.multiplier,
      plays: tripPlays,
      timestampMs: timeMs,
    });

    const animPayload = buildSCFDPayload({
      ticketNumber: "00012346",
      drawNumber: "4501",
      modality: "animalitos",
      modalityName: GAME_MODALITIES.animalitos.name,
      multiplier: GAME_MODALITIES.animalitos.multiplier,
      plays: animPlays,
      timestampMs: timeMs + 1500,
    });

    return [
      {
        id: "log-init-anim",
        type: "TICKET_EMISSION",
        httpStatus: 201,
        statusText: "FULL_TIRAJE_SCFD_OK",
        timestamp: "16:30:02",
        timestampMs: timeMs + 1500,
        payload: animPayload,
      },
      {
        id: "log-init-trip",
        type: "TICKET_EMISSION",
        httpStatus: 201,
        statusText: "FULL_TIRAJE_SCFD_OK",
        timestamp: "16:30:00",
        timestampMs: timeMs,
        payload: tripPayload,
      },
    ];
  });

  const handleSelectModality = (id: GameModalityId) => {
    setActiveModalityId(id);
  };

  const handleUpdatePlays = (updatedPlays: BetPlay[]) => {
    setPlaysByModality((prev) => ({
      ...prev,
      [activeModalityId]: updatedPlays,
    }));
  };

  const handleUpdatePlaysByModality = (
    modalityId: GameModalityId,
    updatedPlays: BetPlay[]
  ) => {
    setPlaysByModality((prev) => ({
      ...prev,
      [modalityId]: updatedPlays,
    }));
  };

  const getFormattedNow = () => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    return {
      full: `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`,
      timeOnly: `${hh}:${min}:${ss}`,
      ms: now.getTime(),
    };
  };

  const handleEmitNewTicket = () => {
    const nowInfo = getFormattedNow();

    const emittedRecord: RecordedPOSTicket = {
      ...activeTicketRecord,
      timestamp: nowInfo.full,
      status: "EMITIDO_EN_CAJA",
    };
    setEmittedTickets((prev) => [emittedRecord, ...prev]);

    const emittedPayload = buildSCFDPayload({
      ticketNumber: ticketNumberStr,
      drawNumber,
      modality: activeModalityId,
      modalityName: currentModality.name,
      multiplier: currentModality.multiplier,
      plays: currentPlays,
      timestampMs: nowInfo.ms,
    });

    const newLog: SCFDTransactionLog = {
      id: `log-${nowInfo.ms}-${Math.random().toString(36).slice(2, 6)}`,
      type: "TICKET_EMISSION",
      httpStatus: 201,
      statusText: "SCFD_VALIDATED_OK",
      timestamp: nowInfo.timeOnly,
      timestampMs: nowInfo.ms,
      payload: emittedPayload,
    };

    setTelemetryLogs((prev) => [newLog, ...prev]);

    const nextSeq = ticketSequence + 1;
    setTicketSequence(nextSeq);
    setDateTimeStr(nowInfo.full);
    setTimestampMs(nowInfo.ms);
  };

  // Permite activar el Tiraje Completo directamente desde el Módulo 2 o el Módulo 1
  const handleSimulateFullTirajeFromCalc = (
    modalityId: GameModalityId,
    unitBetAmount: number
  ) => {
    const targetMod = GAME_MODALITIES[modalityId];
    const fullPlays = buildFullTirajePlays(modalityId, unitBetAmount);
    const nowInfo = getFormattedNow();

    setActiveModalityId(modalityId);
    setPlaysByModality((prev) => ({
      ...prev,
      [modalityId]: fullPlays,
    }));

    const totalFacial = targetMod.tirajeTotalOptions * unitBetAmount;
    const grossPrize = unitBetAmount * targetMod.multiplier;
    const igf16 = Number((grossPrize * 0.16).toFixed(2));
    const netPrize = Number((grossPrize - igf16).toFixed(2));

    const payload = buildSCFDPayload({
      ticketNumber: ticketNumberStr,
      drawNumber,
      modality: modalityId,
      modalityName: targetMod.name,
      multiplier: targetMod.multiplier,
      plays: fullPlays,
      timestampMs: nowInfo.ms,
    });

    const newTirajeRecord: RecordedPOSTicket = {
      ticketNumber: ticketNumberStr,
      drawNumber,
      timestamp: nowInfo.full,
      modalityId,
      modalityName: targetMod.shortName,
      multiplier: targetMod.multiplier,
      plays: fullPlays,
      isFullTiraje: true,
      tirajeOptionCount: targetMod.tirajeTotalOptions,
      unitBetAmount,
      totalFacial,
      guaranteedOrMaxGrossPrize: grossPrize,
      guaranteedOrMaxIgf16: igf16,
      guaranteedOrMaxNetPrize: netPrize,
      sha256Hash: String(payload.hmac_sha256_signature || ""),
      status: "EMITIDO_EN_CAJA",
    };

    // Reemplazamos la caja con este Tiraje Completo para que el análisis sea 100% puro y exacto
    setEmittedTickets([newTirajeRecord]);

    const newLog: SCFDTransactionLog = {
      id: `log-tiraje-${nowInfo.ms}`,
      type: "TICKET_EMISSION",
      httpStatus: 201,
      statusText: "FULL_TIRAJE_SCFD_OK",
      timestamp: nowInfo.timeOnly,
      timestampMs: nowInfo.ms,
      payload,
    };

    setTelemetryLogs((prev) => [newLog, ...prev]);
    setTicketSequence((prev) => prev + 1);
    setDateTimeStr(nowInfo.full);
    setTimestampMs(nowInfo.ms);
  };

  const handleRemoveEmittedTicket = (ticketNumToRemove: string) => {
    setEmittedTickets((prev) => {
      const filtered = prev.filter((t) => t.ticketNumber !== ticketNumToRemove);
      if (filtered.length === 0) {
        setPlaysByModality({
          animalitos: [],
          triples: [],
        });
      }
      return filtered;
    });
  };

  const handleClearEmittedTickets = () => {
    setEmittedTickets([]);
    setTelemetryLogs([]);
    setPlaysByModality({
      animalitos: [],
      triples: [],
    });
  };

  const handleEmitWithholdingToSCFD = (data: {
    winnerId: string;
    winningPlay: BetPlay;
    grossPrize: number;
    igfWithheld: number;
    netPaid: number;
    certificateHash: string;
  }) => {
    const nowInfo = getFormattedNow();
    const payload = {
      transaction_uuid: `scfd-art18-${ticketNumberStr}-${data.certificateHash.slice(0, 10)}`,
      timestamp_ms: nowInfo.ms,
      event_type: "PRIZE_SETTLEMENT_AND_IGF_WITHHOLDING_ART_18",
      runlot_system_id: "SYS-RUNLOT-CORE-V4.2",
      runlot_operator_id: "RUN-OP-0089 (Lotería Oficial C.A. J-98765432-1)",
      runlot_agency_id: "RUN-AG-0412 (Centro de Apuestas La Favorita J-12345678-9)",
      runlot_code: "RUN-0089",
      tax_regime: "ART_18_PRIZE_WITHHOLDING_16_PCT",
      winner_identification: data.winnerId,
      origin_ticket_number: ticketNumberStr,
      draw_number: `#${drawNumber}`,
      modality: currentModality.name,
      winning_option: data.winningPlay.option,
      facial_amount: data.winningPlay.amount,
      potential_prize: data.grossPrize,
      igf_withholding_16: Number(data.igfWithheld.toFixed(2)),
      net_prize_paid: Number(data.netPaid.toFixed(2)),
      hmac_sha256_signature: data.certificateHash,
    };

    const newLog: SCFDTransactionLog = {
      id: `log-art18-${nowInfo.ms}`,
      type: "PRIZE_WITHHOLDING",
      httpStatus: 200,
      statusText: "ART_18_IGF_WITHHELD",
      timestamp: nowInfo.timeOnly,
      timestampMs: nowInfo.ms,
      payload,
    };

    setTelemetryLogs((prev) => [newLog, ...prev]);
  };

  const handleTriggerPrizeFromHub = () => {
    handleEmitWithholdingToSCFD({
      winnerId: "V-18.945.120",
      winningPlay: { id: "p-win", option: "748 Zulia", amount: 1000 },
      grossPrize: 600000,
      igfWithheld: 96000,
      netPaid: 504000,
      certificateHash: "7F83B1657FF1FC53B92DC18148A1D65DFC2D4B1FA3D677284ADDD200126D9069",
    });
  };

  const handleSimulateClandestinePlay = () => {
    const nowInfo = getFormattedNow();
    const errHash = generateDeterministicSha256(`CLANDESTINE::${nowInfo.ms}`);
    const clandestinePayload = {
      error_code: "HTTP_403_FORBIDDEN_CLANDESTINE_OPERATION_DETECTED",
      transaction_uuid: `blocked-${errHash.slice(0, 12)}`,
      timestamp_ms: nowInfo.ms,
      runlot_system_id: null,
      runlot_operator_id: "UNREGISTERED_ILLEGAL_BANK",
      runlot_agency_id: "UNKNOWN_POS_TERMINAL",
      runlot_code: null,
      tax_regime: "ILLEGAL_EVASION_ATTEMPT",
      facial_amount: 200,
      potential_prize: 6000,
      igf_withholding_16: 0,
      enforcement_action: {
        status: "BLOCKED_BY_SCFD_API_GATEWAY",
        qr_seal_issued: false,
        alert_dispatched_to: [
          "SENIAT - División de Fiscalización Nacional",
          "CONALOT - Dirección de Control de Juegos e Inspección",
        ],
        reason:
          "Ausencia de certificado digital RUNLOT válido y firma HMAC-SHA256.",
      },
      hmac_sha256_signature: "INVALID_OR_MISSING_SIGNATURE",
    };

    const newLog: SCFDTransactionLog = {
      id: `log-403-${nowInfo.ms}`,
      type: "CLANDESTINE_REJECTED",
      httpStatus: 403,
      statusText: "CLANDESTINE_OPERATION_DETECTED",
      timestamp: nowInfo.timeOnly,
      timestampMs: nowInfo.ms,
      payload: clandestinePayload,
    };

    setTelemetryLogs((prev) => [newLog, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col transition-colors">
      {/* ====================================================================
          HEADER EJECUTIVO COMPACTO DE 2 LÍNEAS (ESTÁNDAR CIAT / BANCA CENTRAL)
      ==================================================================== */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* LÍNEA 1: Identidad, Switch Ecosistema, Píldoras BCV/Ventas y Toggle de Tema */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 py-2.5 border-b border-slate-200/80 dark:border-slate-800/80">
            {/* Identidad Institucional */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-blue-700 dark:text-blue-400 shrink-0">
                <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white truncate">
                    Simulador Ejecutivo SCFD / RUNLOT
                  </span>
                  <span className="hidden xl:inline text-[10px] font-mono font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    CIAT Standard
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
                  Mesa Técnica SENIAT • CONALOT • IOBPAS
                </p>
              </div>
            </div>

            {/* Switch Principal de Ecosistema (Lotería Tradicional vs. Rifas CONALOT) */}
            <div
              role="tablist"
              aria-label="Selector de Ecosistema"
              className="inline-flex items-center gap-1.5 p-1.5 bg-slate-200/80 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl shadow-sm shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={ecosystemMode === "loteria"}
                onClick={() => setEcosystemMode("loteria")}
                className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg text-sm font-extrabold tracking-tight transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                  ecosystemMode === "loteria"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 ring-2 ring-blue-500/40 dark:ring-blue-400/40"
                    : "bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 border border-slate-300/90 dark:border-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 dark:hover:bg-blue-950/60 dark:hover:text-blue-300"
                }`}
              >
                <Printer className="w-4 h-4 shrink-0" strokeWidth={2.25} />
                <span>Lotería Tradicional</span>
                {ecosystemMode === "loteria" && (
                  <span className="w-2 h-2 rounded-full bg-white shadow-xs" />
                )}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={ecosystemMode === "rifas"}
                onClick={() => setEcosystemMode("rifas")}
                className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg text-sm font-extrabold tracking-tight transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                  ecosystemMode === "rifas"
                    ? "bg-purple-600 text-white shadow-md shadow-purple-600/30 ring-2 ring-purple-500/40 dark:ring-purple-400/40"
                    : "bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 border border-slate-300/90 dark:border-slate-700 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300 dark:hover:bg-purple-950/60 dark:hover:text-purple-300"
                }`}
              >
                <Ticket className="w-4 h-4 shrink-0" strokeWidth={2.25} />
                <span>Rifas CONALOT</span>
                {ecosystemMode === "rifas" && (
                  <span className="w-2 h-2 rounded-full bg-white shadow-xs" />
                )}
              </button>
            </div>

            {/* Píldoras de Estado y Toggle de Tema */}
            <div className="flex items-center gap-2 text-xs">
              {/* Tasa Oficial BCV */}
              <div className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1.5 font-mono text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                <span className="text-slate-500 dark:text-slate-400 font-medium">BCV:</span>
                <span className="font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                  Bs. {headerBcvRate.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              {/* Ventas Registradas en POS */}
              <div className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1.5 font-mono text-[11px] hidden sm:flex">
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  {ecosystemMode === "rifas" ? "Rifas:" : "Ventas:"}
                </span>
                <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                  Bs. {formatBs(ecosystemMode === "rifas" ? totalRaffleSalesRecorded : totalSalesRecordedInPOS, 2)}
                </span>
              </div>

              {/* Toggle Tema Claro / Oscuro */}
              <button
                type="button"
                onClick={toggleTheme}
                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 text-[11px] font-medium cursor-pointer shadow-xs"
                title={theme === "dark" ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
              >
                {theme === "dark" ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" strokeWidth={1.75} />
                    <span className="hidden sm:inline">Claro</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-slate-600" strokeWidth={1.75} />
                    <span className="hidden sm:inline">Oscuro</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* LÍNEA 2: Barra Delgada de 6 Pestañas con Borde Inferior (border-b-2) */}
          <nav className="flex items-center space-x-1 sm:space-x-6 overflow-x-auto scrollbar-none pt-1">
            <button
              type="button"
              onClick={() => setActiveTab("module1")}
              className={`pb-2 pt-2 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "module1"
                  ? ecosystemMode === "rifas"
                    ? "border-purple-700 text-purple-800 dark:border-purple-500 dark:text-purple-400"
                    : "border-blue-700 text-blue-800 dark:border-blue-500 dark:text-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700"
              }`}
            >
              <Printer className="w-4 h-4" strokeWidth={1.75} />
              <span>{ecosystemMode === "rifas" ? "Mesa Digital Rifas" : "Taquilla POS"}</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeTab === "module1"
                  ? ecosystemMode === "rifas"
                    ? "bg-purple-100 text-purple-800 border border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800/60"
                    : "bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-800/60"
                  : "bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800"
              }`}>
                {ecosystemMode === "rifas" ? emittedRaffleTickets.length : emittedTickets.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("module2")}
              className={`pb-2 pt-2 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "module2"
                  ? ecosystemMode === "rifas"
                    ? "border-purple-700 text-purple-800 dark:border-purple-500 dark:text-purple-400"
                    : "border-blue-700 text-blue-800 dark:border-blue-500 dark:text-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700"
              }`}
            >
              <Calculator className="w-4 h-4" strokeWidth={1.75} />
              <span>{ecosystemMode === "rifas" ? "Calculadora Rifas (Digital)" : "Calculadora 3 Niveles"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("module_igf")}
              className={`pb-2 pt-2 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "module_igf"
                  ? ecosystemMode === "rifas"
                    ? "border-purple-700 text-purple-800 dark:border-purple-500 dark:text-purple-400"
                    : "border-blue-700 text-blue-800 dark:border-blue-500 dark:text-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700"
              }`}
            >
              <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
              <span>Ruta del Dinero 16% IGF</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("module_tributos")}
              className={`pb-2 pt-2 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "module_tributos"
                  ? ecosystemMode === "rifas"
                    ? "border-purple-700 text-purple-800 dark:border-purple-500 dark:text-purple-400"
                    : "border-blue-700 text-blue-800 dark:border-blue-500 dark:text-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700"
              }`}
            >
              <Building2 className="w-4 h-4" strokeWidth={1.75} />
              <span>{ecosystemMode === "rifas" ? "Tributos & Proyección Rifas" : "Tributos & Proyección"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("module3")}
              className={`pb-2 pt-2 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "module3"
                  ? ecosystemMode === "rifas"
                    ? "border-purple-700 text-purple-800 dark:border-purple-500 dark:text-purple-400"
                    : "border-blue-700 text-blue-800 dark:border-blue-500 dark:text-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700"
              }`}
            >
              <Network className="w-4 h-4" strokeWidth={1.75} />
              <span>Switch Transaccional</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("module4")}
              className={`pb-2 pt-2 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "module4"
                  ? ecosystemMode === "rifas"
                    ? "border-purple-700 text-purple-800 dark:border-purple-500 dark:text-purple-400"
                    : "border-blue-700 text-blue-800 dark:border-blue-500 dark:text-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700"
              }`}
            >
              <CalendarClock className="w-4 h-4" strokeWidth={1.75} />
              <span>Hoja de Ruta 180 Días</span>
            </button>
          </nav>
        </div>
      </header>

      {/* ====================================================================
          CONTENIDO PRINCIPAL DEL MÓDULO ACTIVO
      ==================================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === "module1" && (
          ecosystemMode === "rifas" ? (
            <Module1RifasPOS
              emittedRaffleTickets={emittedRaffleTickets}
              onEmitRaffleTicket={handleEmitRaffleTicket}
              onClearRaffleTickets={handleClearRaffleTickets}
              onGoToCalculator={() => setActiveTab("module2")}
              onGoToIGF={() => setActiveTab("module_igf")}
            />
          ) : (
            <Module1POS
              modalities={GAME_MODALITIES}
              activeModalityId={activeModalityId}
              onSelectModality={handleSelectModality}
              plays={currentPlays}
              playsByModality={playsByModality}
              onUpdatePlaysByModality={handleUpdatePlaysByModality}
              timestampMs={timestampMs}
              onUpdatePlays={handleUpdatePlays}
              ticketNumber={ticketNumberStr}
              drawNumber={drawNumber}
              dateTimeStr={dateTimeStr}
              sha256Hash={sha256Hash}
              onEmitNewTicket={handleEmitNewTicket}
              emittedTicketsCount={emittedTickets.length}
              totalEmittedBs={emittedTickets.reduce(
                (acc, t) => acc + t.totalFacial,
                0
              )}
              onEmitWithholdingToSCFD={handleEmitWithholdingToSCFD}
            />
          )
        )}

        {activeTab === "module2" && (
          <Module2FinancialCalculator
            ecosystemMode={ecosystemMode}
            activeModalityId={activeModalityId}
            recordedTickets={recordedTicketsForCalc}
            hasEmittedTickets={emittedTickets.length > 0}
            onRemoveTicket={handleRemoveEmittedTicket}
            onClearEmittedTickets={handleClearEmittedTickets}
            onGoToPOS={() => setActiveTab("module1")}
          />
        )}

        {activeTab === "module_igf" && (
          <ModuleMoneyRouteIGF
            ecosystemMode={ecosystemMode}
            recordedTickets={recordedTicketsForCalc}
            onGoToPOS={() => setActiveTab("module1")}
            onGoToModule2={() => setActiveTab("module2")}
            onEmitWithholdingToSCFD={handleEmitWithholdingToSCFD}
          />
        )}

        {activeTab === "module_tributos" && (
          <Module4TributosEntes
            ecosystemMode={ecosystemMode}
            recordedTickets={recordedTicketsForCalc}
            emittedRaffleTickets={emittedRaffleTickets}
            onGoToPOS={() => setActiveTab("module1")}
            onGoToModule2={() => setActiveTab("module2")}
          />
        )}

        {activeTab === "module3" && (
          <Module5TransactionalHub
            recordedTickets={recordedTicketsForCalc}
            onEmitValidTicket={handleEmitNewTicket}
            onEmitWithholdingPrize={handleTriggerPrizeFromHub}
          />
        )}

        {activeTab === "module4" && <Module4Roadmap />}
      </main>

      {/* ====================================================================
          FOOTER EJECUTIVO INSTITUCIONAL (CIAT)
      ==================================================================== */}
      <footer className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 py-4 px-4 sm:px-6 mt-12 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-zinc-400">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.75} />
            <span>
              Simulador Ejecutivo SCFD / RUNLOT • Modelo GGR (CIAT) • Operaciones por Cuenta de Terceros (Arts. 32 y 33 Providencia SNAT/2026/00093)
            </span>
          </div>
          <div className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
            Papel Térmico Físico Homologado: 80 mm (48 col)
          </div>
        </div>
      </footer>
    </div>
  );
}
