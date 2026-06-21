'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  useProposal,
  useBuy,
} from '@deriv/core';
import type {
  ActiveSymbol,
  Tick,
  ProposalInfo,
  ProposalParams,
  DurationLimits,
  BuyResult,
} from '@deriv/core';
import { useBaseTrading } from '@/hooks/use-base-trading';
import type { UseBaseTradingParams } from '@/hooks/use-base-trading';
import { computeDigitStats, getLastDigit } from '../lib/digit-stats';
import type { ContractMode, TradeType, DigitStats, OpenPosition, ClosedPosition } from '../lib/types';

const CONTRACT_TYPES = ['DIGITMATCH', 'DIGITDIFF', 'DIGITOVER', 'DIGITUNDER', 'DIGITEVEN', 'DIGITODD'];

function getOppositeContractMode(mode: ContractMode): ContractMode | null {
  switch (mode) {
    case 'DIGITOVER': return 'DIGITUNDER';
    case 'DIGITUNDER': return 'DIGITOVER';
    case 'DIGITEVEN': return 'DIGITODD';
    case 'DIGITODD': return 'DIGITEVEN';
    default: return null;
  }
}

interface UseDigitsTradingReturn {
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  symbols: ActiveSymbol[];
  activeSymbol: ActiveSymbol | null;
  selectSymbol: (symbol: string) => void;
  currentTick: Tick | null;
  lastDigit: number | null;
  digitStats: DigitStats;
  tradeType: TradeType;
  setTradeType: (type: TradeType) => void;
  contractMode: ContractMode;
  setContractMode: (mode: ContractMode) => void;
  selectedDigit: number;
  setSelectedDigit: (digit: number) => void;
  contractsAvailable: boolean;
  pipSize: number;
  stake: string;
  setStake: (value: string) => void;
  duration: number;
  setDuration: (value: number) => void;
  durationLimits: DurationLimits;
  defaultStake: number;
  proposal: ProposalInfo | null;
  isProposalLoading: boolean;
  buyContract: () => Promise<void>;
  isBuying: boolean;
  buyResult: BuyResult | null;
  buyError: string | null;
  clearBuyResult: () => void;
  // Hedge trading
  hedgeMode: boolean;
  setHedgeMode: (value: boolean) => void;
  hedgeProposal: ProposalInfo | null;
  isHedgeProposalLoading: boolean;
  buyHedge: () => Promise<void>;
  isBuyingHedge: boolean;
  hedgeBuyResult: BuyResult | null;
  hedgeBuyError: string | null;
  clearHedgeBuyResult: () => void;
  // Positions
  openPositions: OpenPosition[];
  closedPositions: ClosedPosition[];
  sellContract: (contractId: number, bidPrice: string) => Promise<void>;
  sellingId: number | null;
  sellError: string | null;
  clearSellError: () => void;
}

export type UseDigitsTradingParams = Pick<UseBaseTradingParams, 'ws' | 'isConnected' | 'isExhausted' | 'isAuthenticated' | 'onAuthWSFailed'>;

export function useDigitsTrading({ ws, isConnected, isExhausted, isAuthenticated, onAuthWSFailed }: UseDigitsTradingParams): UseDigitsTradingReturn {
  const {
    ws: tradingWs,
    isConnected: tradingIsConnected,
    isLoading,
    error,
    symbols,
    activeSymbol,
    selectSymbol,
    currentTick,
    prices,
    pipSize,
    contractsAvailable,
    durationLimits,
    defaultStake,
    openPositions,
    closedPositions,
    sellContract,
    sellingId,
    sellError,
    clearSellError,
  } = useBaseTrading({ ws, isConnected, isExhausted, isAuthenticated, onAuthWSFailed, contractTypes: CONTRACT_TYPES });

  // Digits-specific trade state
  const [tradeType, setTradeTypeRaw] = useState<TradeType>('matches-differs');
  const [contractMode, setContractMode] = useState<ContractMode>('DIGITMATCH');
  const [selectedDigit, setSelectedDigit] = useState<number>(5);
  const [stake, setStake] = useState<string>('10');
  const [duration, setDuration] = useState<number>(5);

  // Hedge mode
  const [hedgeMode, setHedgeModeRaw] = useState<boolean>(false);

  const setHedgeMode = useCallback((value: boolean) => {
    setHedgeModeRaw(value);
  }, []);

  // Reset contract mode to the first option of the selected trade type
  const setTradeType = useCallback((type: TradeType) => {
    setTradeTypeRaw(type);
    setHedgeModeRaw(false);
    switch (type) {
      case 'matches-differs':
        setContractMode('DIGITMATCH');
        break;
      case 'over-under':
        setContractMode('DIGITOVER');
        break;
      case 'even-odd':
        setContractMode('DIGITEVEN');
        break;
    }
  }, []);

  const digitStats: DigitStats = useMemo(
    () => computeDigitStats(prices, pipSize),
    [prices, pipSize]
  );

  const lastDigit = useMemo(() => {
    if (currentTick) {
      return getLastDigit(currentTick.quote, pipSize);
    }
    if (prices.length > 0) {
      return getLastDigit(prices[prices.length - 1], pipSize);
    }
    return null;
  }, [currentTick, prices, pipSize]);

  const {
    buyContract: buyWithProposal,
    isBuying,
    buyResult,
    buyError,
    clearBuyResult,
  } = useBuy(tradingWs, tradingIsConnected);

  const {
    buyContract: buyHedgeProposal,
    isBuying: isBuyingHedge,
    buyResult: hedgeBuyResult,
    buyError: hedgeBuyError,
    clearBuyResult: clearHedgeBuyResult,
  } = useBuy(tradingWs, tradingIsConnected);

  const oppositeContractMode = useMemo(() => getOppositeContractMode(contractMode), [contractMode]);

  // Null out params while a buy is in-flight — forces useProposal to unsubscribe
  const proposalParams: ProposalParams | null = useMemo(() => {
    if (isBuying || isBuyingHedge || !activeSymbol) return null;
    const stakeNum = parseFloat(stake);
    if (!stakeNum || stakeNum <= 0) return null;

    const needsBarrier = contractMode !== 'DIGITEVEN' && contractMode !== 'DIGITODD';

    return {
      contractType: contractMode,
      symbol: activeSymbol.underlying_symbol,
      amount: stakeNum,
      duration,
      durationUnit: 't',
      basis: 'stake' as const,
      currency: 'USD',
      ...(needsBarrier ? { barrier: selectedDigit } : {}),
    };
  }, [activeSymbol, contractMode, stake, duration, selectedDigit, isBuying, isBuyingHedge]);

  const hedgeProposalParams: ProposalParams | null = useMemo(() => {
    if (!hedgeMode || !oppositeContractMode || isBuying || isBuyingHedge || !activeSymbol) return null;
    const stakeNum = parseFloat(stake);
    if (!stakeNum || stakeNum <= 0) return null;

    const needsBarrier = oppositeContractMode !== 'DIGITEVEN' && oppositeContractMode !== 'DIGITODD';

    return {
      contractType: oppositeContractMode,
      symbol: activeSymbol.underlying_symbol,
      amount: stakeNum,
      duration,
      durationUnit: 't',
      basis: 'stake' as const,
      currency: 'USD',
      ...(needsBarrier ? { barrier: selectedDigit } : {}),
    };
  }, [hedgeMode, oppositeContractMode, activeSymbol, stake, duration, selectedDigit, isBuying, isBuyingHedge]);

  const { proposal } = useProposal(tradingWs, tradingIsConnected, proposalParams);
  const { proposal: hedgeProposal } = useProposal(tradingWs, tradingIsConnected, hedgeProposalParams);

  const buyContract = useCallback(async () => {
    if (proposal) {
      await buyWithProposal(proposal);
    }
  }, [proposal, buyWithProposal]);

  const buyHedge = useCallback(async () => {
    if (proposal && hedgeProposal) {
      await Promise.all([
        buyWithProposal(proposal),
        buyHedgeProposal(hedgeProposal),
      ]);
    }
  }, [proposal, hedgeProposal, buyWithProposal, buyHedgeProposal]);

  return {
    isConnected,
    isLoading,
    error,
    symbols,
    activeSymbol,
    selectSymbol,
    currentTick,
    lastDigit,
    digitStats,
    tradeType,
    setTradeType,
    contractMode,
    setContractMode,
    selectedDigit,
    setSelectedDigit,
    contractsAvailable,
    pipSize,
    stake,
    setStake,
    duration,
    setDuration,
    durationLimits,
    defaultStake,
    proposal,
    isProposalLoading: isConnected && proposalParams !== null && proposal === null,
    buyContract,
    isBuying,
    buyResult,
    buyError,
    clearBuyResult,
    hedgeMode,
    setHedgeMode,
    hedgeProposal,
    isHedgeProposalLoading: isConnected && hedgeProposalParams !== null && hedgeProposal === null,
    buyHedge,
    isBuyingHedge,
    hedgeBuyResult,
    hedgeBuyError,
    clearHedgeBuyResult,
    openPositions,
    closedPositions,
    sellContract,
    sellingId,
    sellError,
    clearSellError,
  };
}
