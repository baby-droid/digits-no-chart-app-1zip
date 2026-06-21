'use client';

import { useDigitsTrading } from '../../hooks/use-digits-trading';
import { useDerivWSContext } from '@/components/custom/deriv-ws-provider';
import { useLogoSrc } from '@/components/custom/logo-src-provider';
import { DigitsView } from '../../components/digits-view';

export default function DTraderPage() {
  const logoSrc = useLogoSrc();
  const { ws, isConnected, isExhausted, auth } = useDerivWSContext();
  const { authState, accounts, activeAccount, login, signUp, logout, switchAccount } = auth;

  const trading = useDigitsTrading({
    ws,
    isConnected,
    isExhausted,
    isAuthenticated: !!auth.wsUrl,
    onAuthWSFailed: logout,
  });

  return (
    <div className="min-h-screen" style={{ background: '#030712' }}>
      <div className="px-4 pt-4 pb-2 border-b" style={{ borderColor: 'rgba(0,200,150,0.12)' }}>
        <h1 className="text-white font-bold tracking-wider text-sm">
          <span className="text-[#00c896]">📈</span> DTRADER · Digit Trading
        </h1>
      </div>
      <DigitsView
        authState={authState}
        accounts={accounts}
        activeAccount={activeAccount}
        onLogin={login}
        onSignUp={signUp}
        onLogout={logout}
        onSwitchAccount={switchAccount}
        logoSrc={logoSrc}
        isConnected={trading.isConnected}
        isLoading={trading.isLoading}
        error={trading.error}
        symbols={trading.symbols}
        activeSymbol={trading.activeSymbol}
        selectSymbol={trading.selectSymbol}
        currentTick={trading.currentTick}
        lastDigit={trading.lastDigit}
        digitStats={trading.digitStats}
        pipSize={trading.pipSize}
        tradeType={trading.tradeType}
        setTradeType={trading.setTradeType}
        contractMode={trading.contractMode}
        setContractMode={trading.setContractMode}
        selectedDigit={trading.selectedDigit}
        setSelectedDigit={trading.setSelectedDigit}
        stake={trading.stake}
        setStake={trading.setStake}
        duration={trading.duration}
        setDuration={trading.setDuration}
        durationLimits={trading.durationLimits}
        proposal={trading.proposal}
        isProposalLoading={trading.isProposalLoading}
        buyContract={trading.buyContract}
        isBuying={trading.isBuying}
        buyResult={trading.buyResult}
        buyError={trading.buyError}
        clearBuyResult={trading.clearBuyResult}
        hedgeMode={trading.hedgeMode}
        setHedgeMode={trading.setHedgeMode}
        hedgeProposal={trading.hedgeProposal}
        isHedgeProposalLoading={trading.isHedgeProposalLoading}
        buyHedge={trading.buyHedge}
        isBuyingHedge={trading.isBuyingHedge}
        hedgeBuyResult={trading.hedgeBuyResult}
        hedgeBuyError={trading.hedgeBuyError}
        clearHedgeBuyResult={trading.clearHedgeBuyResult}
      />
    </div>
  );
}
