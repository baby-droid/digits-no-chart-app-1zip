export interface BotConfig {
  name: string;
  symbol: string;
  tradeType: string;
  barrier: string;
  duration: number;
  durationUnit: string;
  stake: number;
  stakeType: string;
  martingale: boolean;
  martingaleMultiplier: number;
  stopLoss: number;
  takeProfit: number;
  maxRuns: number;
  contractTypes: string[];
}

const SYMBOL_TO_MARKET: Record<string, { market: string; submarket: string }> = {
  R_10:    { market: 'synthetic_index', submarket: 'random_daily' },
  R_25:    { market: 'synthetic_index', submarket: 'random_daily' },
  R_50:    { market: 'synthetic_index', submarket: 'random_daily' },
  R_75:    { market: 'synthetic_index', submarket: 'random_daily' },
  R_100:   { market: 'synthetic_index', submarket: 'random_daily' },
  '1HZ10V':  { market: 'synthetic_index', submarket: 'random_index' },
  '1HZ25V':  { market: 'synthetic_index', submarket: 'random_index' },
  '1HZ50V':  { market: 'synthetic_index', submarket: 'random_index' },
  '1HZ75V':  { market: 'synthetic_index', submarket: 'random_index' },
  '1HZ100V': { market: 'synthetic_index', submarket: 'random_index' },
  STPRNG:  { market: 'synthetic_index', submarket: 'random_index' },
};

const TRADETYPE_MUTATION: Record<string, string> = {
  DIGITOVER:  'has_first_barrier="1" has_second_barrier="0" has_prediction="0" has_tick_count="1" has_date_range="0" has_duration="0" has_amount="1" has_growth_rate="0" has_multiplier="0" has_cancellation="0" has_accumulator="0"',
  DIGITUNDER: 'has_first_barrier="1" has_second_barrier="0" has_prediction="0" has_tick_count="1" has_date_range="0" has_duration="0" has_amount="1" has_growth_rate="0" has_multiplier="0" has_cancellation="0" has_accumulator="0"',
  DIGITMATCH: 'has_first_barrier="0" has_second_barrier="0" has_prediction="1" has_tick_count="1" has_date_range="0" has_duration="0" has_amount="1" has_growth_rate="0" has_multiplier="0" has_cancellation="0" has_accumulator="0"',
  DIGITDIFF:  'has_first_barrier="0" has_second_barrier="0" has_prediction="1" has_tick_count="1" has_date_range="0" has_duration="0" has_amount="1" has_growth_rate="0" has_multiplier="0" has_cancellation="0" has_accumulator="0"',
  DIGITEVEN:  'has_first_barrier="0" has_second_barrier="0" has_prediction="0" has_tick_count="1" has_date_range="0" has_duration="0" has_amount="1" has_growth_rate="0" has_multiplier="0" has_cancellation="0" has_accumulator="0"',
  DIGITODD:   'has_first_barrier="0" has_second_barrier="0" has_prediction="0" has_tick_count="1" has_date_range="0" has_duration="0" has_amount="1" has_growth_rate="0" has_multiplier="0" has_cancellation="0" has_accumulator="0"',
  CALL:       'has_first_barrier="0" has_second_barrier="0" has_prediction="0" has_tick_count="0" has_date_range="0" has_duration="1" has_amount="1" has_growth_rate="0" has_multiplier="0" has_cancellation="0" has_accumulator="0"',
  PUT:        'has_first_barrier="0" has_second_barrier="0" has_prediction="0" has_tick_count="0" has_date_range="0" has_duration="1" has_amount="1" has_growth_rate="0" has_multiplier="0" has_cancellation="0" has_accumulator="0"',
};

function escapeXml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function hasBarrier(tradeType: string): boolean {
  return ['DIGITOVER', 'DIGITUNDER'].includes(tradeType);
}

function hasPrediction(tradeType: string): boolean {
  return ['DIGITMATCH', 'DIGITDIFF'].includes(tradeType);
}

export function generateBotXml(config: BotConfig): string {
  const mkt = SYMBOL_TO_MARKET[config.symbol] ?? { market: 'synthetic_index', submarket: 'random_daily' };
  const mutation = TRADETYPE_MUTATION[config.tradeType] ?? TRADETYPE_MUTATION['DIGITOVER'];
  const id = Date.now().toString(36);

  const barrierField = hasBarrier(config.tradeType)
    ? `\n            <field name="BARRIEROFFSET_LIST">${escapeXml(config.barrier)}</field>`
    : '';

  const predictionField = hasPrediction(config.tradeType)
    ? `\n            <field name="PREDICTION">${escapeXml(config.barrier)}</field>`
    : '';

  const purchaseBlock = config.contractTypes.map((ct) => `
          <block type="purchase" id="purch_${id}_${ct}">
            <field name="PURCHASE_LIST">${escapeXml(ct)}</field>
            <statement name="PURCHASE_CONDITIONS">
              <block type="before_purchase" id="bp_${id}_${ct}">
                <statement name="BEFORE_PURCHASE_STACK">
                  <block type="always_ask" id="ask_${id}_${ct}" />
                </statement>
              </block>
            </statement>
          </block>`).join('\n');

  const sellCondition = `
      <block type="after_purchase" id="ap_${id}">
        <statement name="AFTER_PURCHASE_STACK">
          <block type="sell_at_market" id="sell_${id}">
            <value name="CONDITION">
              <block type="logic_boolean" id="alw_${id}">
                <field name="BOOL">TRUE</field>
              </block>
            </value>
          </block>
        </statement>
      </block>`;

  const martingaleBlock = config.martingale ? `
    <block type="before_purchase" id="mg_bp_${id}">
      <statement name="BEFORE_PURCHASE_STACK">
        <block type="math_change" id="mg_${id}">
          <field name="VAR">stake</field>
          <value name="DELTA">
            <block type="math_arithmetic" id="mg_arith_${id}">
              <field name="OP">MULTIPLY</field>
              <value name="A">
                <shadow type="math_number"><field name="NUM">1</field></shadow>
                <block type="variables_get" id="mg_v_${id}">
                  <field name="VAR">stake</field>
                </block>
              </value>
              <value name="B">
                <shadow type="math_number">
                  <field name="NUM">${config.martingaleMultiplier - 1}</field>
                </shadow>
              </value>
            </block>
          </value>
        </block>
      </statement>
    </block>` : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<xml xmlns="http://www.w3.org/1999/xhtml">
  <!--
    Ahmed Syn Trader Bot: ${escapeXml(config.name)}
    Generated: ${new Date().toISOString()}
    Market: ${escapeXml(config.symbol)} | Type: ${escapeXml(config.tradeType)}
    Stake: ${config.stake} | Duration: ${config.duration}${config.durationUnit}
    Stop Loss: $${config.stopLoss} | Take Profit: $${config.takeProfit}
    Max Runs: ${config.maxRuns}
  -->
  <block type="trade_definition" id="trade_def_${id}" x="37" y="38">
    <field name="MARKET_LIST">${escapeXml(mkt.market)}</field>
    <field name="SUBMARKET_LIST">${escapeXml(mkt.submarket)}</field>
    <field name="SYMBOL_LIST">${escapeXml(config.symbol)}</field>
    <statement name="SUBMARKET">
      <block type="trade_definition_tradeoptions" id="tradeopt_${id}">
        <mutation ${mutation}/>
        <field name="DURATIONTYPE_LIST">${escapeXml(config.durationUnit)}</field>
        <field name="DURATION">${config.duration}</field>
        <field name="AMOUNT_TYPE_LIST">${escapeXml(config.stakeType)}</field>
        <field name="AMOUNT">${config.stake}</field>${barrierField}${predictionField}
        <field name="TRADETYPE_LIST">${escapeXml(config.tradeType)}</field>
        <field name="TYPE_LIST">both</field>
        <statement name="TRADE_OPTIONS">
          ${purchaseBlock}
        </statement>
      </block>
    </statement>
  </block>

  <block type="trade_definition_candleinterval" id="cand_${id}" x="37" y="200">
    <field name="CANDLEINTERVAL_LIST">60</field>
  </block>

  <block type="trade_definition_restartoptions" id="restart_${id}" x="37" y="280">
    <field name="TIME_MACHINE_ENABLED">FALSE</field>
    <statement name="RESTART_OPTIONS">
      <block type="sell_conditions_block" id="sc_${id}">
        <value name="CONDITION">
          <block type="logic_operation" id="lo_${id}">
            <field name="OP">OR</field>
            <value name="A">
              <block type="total_profit_loss" id="tp_${id}">
                <field name="PROFITTYPE_LIST">profit</field>
                <field name="OP">GT</field>
                <value name="AMOUNT">
                  <shadow type="math_number"><field name="NUM">${config.takeProfit}</field></shadow>
                </value>
              </block>
            </value>
            <value name="B">
              <block type="total_profit_loss" id="sl_${id}">
                <field name="PROFITTYPE_LIST">loss</field>
                <field name="OP">GT</field>
                <value name="AMOUNT">
                  <shadow type="math_number"><field name="NUM">${config.stopLoss}</field></shadow>
                </value>
              </block>
            </value>
          </block>
        </value>
      </block>
    </statement>
  </block>
  ${martingaleBlock}
</xml>`;
}

export function downloadBotXml(config: BotConfig): void {
  const xml = generateBotXml(config);
  const blob = new Blob([xml], { type: 'application/xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${config.name.replace(/\s+/g, '_')}_bot.xml`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
