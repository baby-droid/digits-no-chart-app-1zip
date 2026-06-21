'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type {
  ContractMode,
  TradeType,
  DurationLimits,
  ProposalInfo,
  BuyResult,
} from '../lib/types';

interface TradeControlsProps {
  tradeType: TradeType;
  contractMode: ContractMode;
  onContractModeChange: (mode: ContractMode) => void;
  selectedDigit: number;
  isConnected: boolean;
  stake: string;
  onStakeChange: (value: string) => void;
  duration: number;
  onDurationChange: (value: number) => void;
  durationLimits: DurationLimits;
  proposal: ProposalInfo | null;
  isProposalLoading: boolean;
  onBuy: () => void;
  isBuying: boolean;
  buyResult: BuyResult | null;
  buyError: string | null;
  onClearBuyResult: () => void;
  isAuthenticated?: boolean;
  // Hedge
  hedgeMode: boolean;
  onHedgeModeChange: (value: boolean) => void;
  hedgeProposal: ProposalInfo | null;
  isHedgeProposalLoading: boolean;
  onBuyHedge: () => void;
  isBuyingHedge: boolean;
  hedgeBuyResult: BuyResult | null;
  hedgeBuyError: string | null;
  onClearHedgeBuyResult: () => void;
}

const CONTRACT_MODE_OPTIONS: Record<TradeType, { value: ContractMode; label: string }[]> = {
  'matches-differs': [
    { value: 'DIGITMATCH', label: 'Matches' },
    { value: 'DIGITDIFF', label: 'Differs' },
  ],
  'over-under': [
    { value: 'DIGITOVER', label: 'Over' },
    { value: 'DIGITUNDER', label: 'Under' },
  ],
  'even-odd': [
    { value: 'DIGITEVEN', label: 'Even' },
    { value: 'DIGITODD', label: 'Odd' },
  ],
};

const HEDGE_LABEL: Record<TradeType, { a: string; b: string } | null> = {
  'matches-differs': null,
  'over-under': { a: 'Over', b: 'Under' },
  'even-odd': { a: 'Even', b: 'Odd' },
};

function getPredictionText(contractMode: ContractMode): string {
  switch (contractMode) {
    case 'DIGITMATCH':
      return 'match';
    case 'DIGITDIFF':
      return 'differ from';
    case 'DIGITOVER':
      return 'be over';
    case 'DIGITUNDER':
      return 'be under';
    case 'DIGITEVEN':
      return 'be even';
    case 'DIGITODD':
      return 'be odd';
  }
}

function showDigitInPrediction(contractMode: ContractMode): boolean {
  return contractMode !== 'DIGITEVEN' && contractMode !== 'DIGITODD';
}

export function TradeControls({
  tradeType,
  contractMode,
  onContractModeChange,
  selectedDigit,
  isConnected,
  stake,
  onStakeChange,
  duration,
  onDurationChange,
  durationLimits,
  proposal,
  isProposalLoading,
  onBuy,
  isBuying,
  buyResult,
  buyError,
  onClearBuyResult,
  isAuthenticated,
  hedgeMode,
  onHedgeModeChange,
  hedgeProposal,
  isHedgeProposalLoading,
  onBuyHedge,
  isBuyingHedge,
  hedgeBuyResult,
  hedgeBuyError,
  onClearHedgeBuyResult,
}: TradeControlsProps) {
  useEffect(() => {
    if (buyError) {
      toast.error('Purchase Failed', { description: buyError });
      onClearBuyResult();
    }
  }, [buyError, onClearBuyResult]);

  useEffect(() => {
    if (buyResult) {
      toast.success('Contract Purchased', {
        description: `Buy price: ${buyResult.buyPrice.toFixed(2)} USD | Payout: ${buyResult.payout.toFixed(2)} USD | Balance: ${buyResult.balanceAfter.toFixed(2)} USD`,
      });
      onClearBuyResult();
    }
  }, [buyResult, onClearBuyResult]);

  useEffect(() => {
    if (hedgeBuyError) {
      toast.error('Hedge Purchase Failed', { description: hedgeBuyError });
      onClearHedgeBuyResult();
    }
  }, [hedgeBuyError, onClearHedgeBuyResult]);

  useEffect(() => {
    if (hedgeBuyResult) {
      toast.success('Hedge Contract Purchased', {
        description: `Buy price: ${hedgeBuyResult.buyPrice.toFixed(2)} USD | Payout: ${hedgeBuyResult.payout.toFixed(2)} USD | Balance: ${hedgeBuyResult.balanceAfter.toFixed(2)} USD`,
      });
      onClearHedgeBuyResult();
    }
  }, [hedgeBuyResult, onClearHedgeBuyResult]);

  const modeOptions = CONTRACT_MODE_OPTIONS[tradeType];
  const hedgeLabels = HEDGE_LABEL[tradeType];
  const canHedge = hedgeLabels !== null;
  const isAnyBuying = isBuying || isBuyingHedge;

  return (
    <div className="space-y-2 sm:space-y-4">
      {/* Contract mode toggle — hidden when hedge is active (both sides implied) */}
      {!hedgeMode && (
        <ToggleGroup
          type="single"
          value={contractMode}
          onValueChange={value => {
            if (value) onContractModeChange(value as ContractMode);
          }}
          className="w-full gap-0 rounded-full bg-muted p-1"
        >
          {modeOptions.map(opt => (
            <ToggleGroupItem
              key={opt.value}
              value={opt.value}
              className="flex-1 rounded-full text-sm font-medium text-muted-foreground data-[state=on]:bg-background data-[state=on]:text-primary data-[state=on]:font-bold data-[state=on]:shadow-sm hover:text-foreground"
            >
              {opt.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}

      {/* Hedge toggle — only for Over/Under and Even/Odd */}
      {canHedge && (
        <button
          type="button"
          onClick={() => onHedgeModeChange(!hedgeMode)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
            hedgeMode
              ? 'bg-primary/10 border-primary text-primary'
              : 'bg-muted/30 border-border text-muted-foreground hover:text-foreground hover:border-foreground/30'
          }`}
        >
          <span className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${hedgeMode ? 'bg-primary' : 'bg-muted-foreground/40'}`} />
            Hedge Mode
          </span>
          <span className="text-xs opacity-70">
            {hedgeMode ? `${hedgeLabels!.a} + ${hedgeLabels!.b} simultaneously` : `Trade both sides at once`}
          </span>
        </button>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="stake" className="text-xs text-muted-foreground">
            Stake{hedgeMode ? ' (each side)' : ''}
          </Label>
          <Input
            id="stake"
            type="number"
            value={stake}
            onChange={e => onStakeChange(e.target.value)}
            onKeyDown={e => {
              if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault();
            }}
            min={0}
            step="0.01"
            labelRight="USD"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="duration" className="text-xs text-muted-foreground">
            Duration
          </Label>
          <Input
            id="duration"
            type="number"
            value={duration}
            onChange={e => {
              const val = parseInt(e.target.value, 10);
              if (!isNaN(val)) onDurationChange(val);
            }}
            min={durationLimits.min}
            max={durationLimits.max}
            step={1}
            labelRight="Ticks"
          />
        </div>
      </div>

      {/* Prediction / proposal section */}
      {hedgeMode && hedgeLabels ? (
        <div className="grid grid-cols-2 gap-2">
          {/* Side A */}
          <div className="rounded-lg border border-primary/30 p-2 sm:p-3 bg-primary/5 space-y-1 sm:space-y-1.5">
            <p className="text-[10px] sm:text-xs text-primary font-semibold">{hedgeLabels.a}</p>
            <p className="text-xs font-medium">
              Last digit will{' '}
              <span className="text-primary font-bold">{getPredictionText(contractMode)}</span>
              {showDigitInPrediction(contractMode) && (
                <>
                  {' '}
                  <span className="inline-flex w-4 h-4 rounded-full bg-primary text-primary-foreground items-center justify-center text-[10px] font-bold">
                    {selectedDigit}
                  </span>
                </>
              )}
            </p>
            {(proposal || isProposalLoading) && (
              <div className="flex items-center justify-between pt-1 border-t border-primary/20">
                <span className="text-[10px] sm:text-xs text-muted-foreground">Payout</span>
                {isProposalLoading ? (
                  <Skeleton className="h-3 w-16" />
                ) : (
                  <span className="text-xs font-bold text-foreground">
                    {proposal!.payout.toFixed(2)} USD
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Side B */}
          <div className="rounded-lg border border-blue-500/30 p-2 sm:p-3 bg-blue-500/5 space-y-1 sm:space-y-1.5">
            <p className="text-[10px] sm:text-xs text-blue-500 font-semibold">{hedgeLabels.b}</p>
            <p className="text-xs font-medium">
              Last digit will{' '}
              <span className="text-blue-500 font-bold">
                {hedgeLabels.b === 'Under' ? 'be under' : hedgeLabels.b === 'Odd' ? 'be odd' : `be ${hedgeLabels.b.toLowerCase()}`}
              </span>
              {showDigitInPrediction(contractMode) && (
                <>
                  {' '}
                  <span className="inline-flex w-4 h-4 rounded-full bg-blue-500 text-white items-center justify-center text-[10px] font-bold">
                    {selectedDigit}
                  </span>
                </>
              )}
            </p>
            {(hedgeProposal || isHedgeProposalLoading) && (
              <div className="flex items-center justify-between pt-1 border-t border-blue-500/20">
                <span className="text-[10px] sm:text-xs text-muted-foreground">Payout</span>
                {isHedgeProposalLoading ? (
                  <Skeleton className="h-3 w-16" />
                ) : (
                  <span className="text-xs font-bold text-foreground">
                    {hedgeProposal!.payout.toFixed(2)} USD
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-border p-2 sm:p-3 bg-muted/20 space-y-1.5 sm:space-y-2">
          <p className="text-[11px] sm:text-xs text-muted-foreground mb-0 sm:mb-1">Prediction</p>
          <p className="text-xs sm:text-sm font-medium">
            Last digit of the price will{' '}
            <span className="text-primary font-bold">{getPredictionText(contractMode)}</span>
            {showDigitInPrediction(contractMode) && (
              <>
                {' '}
                <span className="inline-flex w-5 h-5 rounded-full bg-primary text-primary-foreground items-center justify-center text-xs font-bold">
                  {selectedDigit}
                </span>
              </>
            )}
          </p>
          {(proposal || isProposalLoading) && (
            <div className="flex items-center justify-between pt-1 border-t border-border">
              <span className="text-xs text-muted-foreground">Payout</span>
              {isProposalLoading ? (
                <Skeleton className="h-4 w-24" />
              ) : (
                <span className="text-sm font-bold text-foreground">
                  {proposal!.payout.toFixed(2)} USD
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Hedge total cost summary */}
      {hedgeMode && proposal && hedgeProposal && (
        <div className="rounded-lg border border-border p-2 bg-muted/10 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Total stake</span>
          <span className="text-xs font-semibold text-foreground">
            {(parseFloat(stake) * 2).toFixed(2)} USD
          </span>
        </div>
      )}

      {/* Buy button — fixed above footer on mobile, inline on desktop */}
      <div className="max-lg:fixed max-lg:bottom-[calc(env(safe-area-inset-bottom)+2.5rem)] max-lg:left-3 max-lg:right-3 lg:static">
        {hedgeMode ? (
          <Button
            className="w-full h-10 rounded-full px-6 sm:h-11 sm:px-8 bg-gradient-to-r from-primary to-blue-500 hover:from-primary/90 hover:to-blue-500/90"
            disabled={!isConnected || !proposal || !hedgeProposal || isAnyBuying}
            onClick={onBuyHedge}
          >
            {isAnyBuying
              ? 'Purchasing hedge...'
              : proposal && hedgeProposal
                ? `Buy Hedge @ ${(proposal.askPrice + hedgeProposal.askPrice).toFixed(2)} USD`
                : 'Buy Hedge'}
          </Button>
        ) : (
          <Button
            className="w-full h-10 rounded-full px-6 sm:h-11 sm:px-8"
            disabled={!isConnected || !proposal || isBuying}
            onClick={onBuy}
          >
            {isBuying
              ? 'Purchasing...'
              : proposal
                ? `Buy @ ${proposal.askPrice.toFixed(2)} USD`
                : 'Buy Contract'}
          </Button>
        )}
      </div>

      {isAuthenticated && (
        <Button asChild variant="ghost" className="w-full text-sm text-muted-foreground hover:text-foreground">
          <Link href="/reports">View your positions →</Link>
        </Button>
      )}
    </div>
  );
}
