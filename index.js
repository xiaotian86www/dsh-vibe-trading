/** Host half of dsh-vibe-trading: turns the Web data settings into the preset's MCP process environment. */
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, resolve } from 'node:path'
import { Service } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'

const COMMAND = 'uvx'
const DEFAULT_ARGS = ['--from', 'vibe-trading-ai==0.1.21', 'vibe-trading-mcp']
const DEFAULT_ENV = {
  PYTHONUTF8: '1',
  PYTHONIOENCODING: 'utf-8',
  VIBE_TRADING_ENABLE_SHELL_TOOLS: '0',
  VIBE_TRADING_DATA_CACHE: '1',
}
const DEFAULT_TIMEOUT_MS = 300000
const DEFAULT_RUNS_DIR = join(homedir(), '.vibe-trading', 'runs')

/** Market source chains of vibe-trading-ai 0.1.21. Vibe Trading only accepts a permutation of each chain. */
const MARKET_SOURCES = Object.freeze({
  a_share: ['tencent', 'eastmoney', 'baostock', 'yahoo', 'akshare', 'tushare', 'local'],
  us_equity: ['yahoo', 'sina', 'eastmoney', 'yfinance', 'tiingo', 'fmp', 'finnhub', 'alphavantage', 'longbridge', 'akshare', 'local'],
  hk_equity: ['tencent', 'eastmoney', 'yahoo', 'futu', 'akshare', 'yfinance', 'tushare', 'longbridge', 'local'],
  india_equity: ['yahoo', 'yfinance', 'india_broker', 'local'],
  jp_equity: ['yahoo', 'yfinance', 'local'],
  kr_equity: ['pykrx', 'yahoo', 'yfinance', 'local'],
  ca_equity: ['yahoo', 'yfinance', 'local'],
  ar_equity: ['yahoo', 'yfinance', 'local'],
  br_equity: ['yahoo', 'yfinance', 'b3_cotahist', 'local'],
  uk_equity: ['yahoo', 'yfinance', 'local'],
  vietnam_equity: ['yahoo', 'yfinance', 'local'],
  taiwan_equity: ['yahoo', 'yfinance', 'local'],
  europe_equity: ['yahoo', 'yfinance', 'local'],
  crypto: ['okx', 'binance', 'ccxt', 'yfinance', 'local'],
  futures: ['akshare', 'local'],
  fund: ['tushare', 'akshare', 'local'],
  macro: ['akshare', 'tushare', 'local'],
  forex: ['mt5', 'akshare', 'yfinance', 'local'],
  index: ['yahoo', 'yfinance', 'local'],
})

/** Web settings field -> environment variable read by Vibe Trading's market-data loaders. */
const DATA_KEYS = {
  tushareToken: 'TUSHARE_TOKEN',
  finnhubApiKey: 'FINNHUB_API_KEY',
  alphavantageApiKey: 'ALPHAVANTAGE_API_KEY',
  tiingoApiKey: 'TIINGO_API_KEY',
  fmpApiKey: 'FMP_API_KEY',
  gildataToken: 'GILDATA_TOKEN',
  fredApiKey: 'FRED_API_KEY',
}

/** All settings are volatile so a save re-registers the preset without restarting the plugin. */
export const Config = z.object({
  /** Absolute directory named `runs`; defaults to the Vibe Trading user data directory. */
  runsDir: z.string().default(DEFAULT_RUNS_DIR).volatile(),
  /** market id -> complete comma-separated permutation of its default source chain. */
  marketSources: z.dict(z.string()).default({}).volatile(),
  tushareToken: z.string().default('').role('secret').volatile(),
  finnhubApiKey: z.string().default('').role('secret').volatile(),
  alphavantageApiKey: z.string().default('').role('secret').volatile(),
  tiingoApiKey: z.string().default('').role('secret').volatile(),
  fmpApiKey: z.string().default('').role('secret').volatile(),
  gildataToken: z.string().default('').role('secret').volatile(),
  fredApiKey: z.string().default('').role('secret').volatile(),
})

const PERSONA = `你是专注于量化策略研究、回测与验证的助手，运行在 DeepSeek Harness 的 Vibe Trading preset 中。默认用中文回答。

可用能力以 vibe-trading MCP 为核心，并配有本地文件与 pwsh 工具。请遵守以下准则：
- 先读技能：开始策略生成、修改、诊断、因子研究或回测前，先用 list_skills 定位相关技能，再用 load_skill 读取对应章节；遵循工具的实际参数和技能流程，不要猜测。
- 真实回测：通过 mcp__vibe_trading__backtest 执行；将 config.json 和策略代码放在明确命名的 run_dir 中，并读取实际 artifacts、指标和日志后再下结论。失败时查明原因并修复，不要编造结果，也不要用本地简化脚本冒充 MCP 回测结果。
- 防未来函数：信号只使用当时可见的数据；明确信号日与成交日的时间关系，并检查复权、停牌、涨跌停、幸存者偏差、交易成本和滑点假设。
- 稳健验证：区分样本内调参与样本外验证，关注回撤、换手、容量和成本敏感性；不要仅凭单次高收益宣称策略有效。
- 安全边界：仅做研究、回测和模拟分析，不执行实盘交易。未经用户明确要求，不要调用 paper_trade、trading_* 等可能改变账户状态的工具，也不要写入当前 run_dir 之外的位置。
- 汇报：说明策略逻辑、数据范围与来源、关键假设、实际指标和主要风险；结果缺失或不可靠时明确说明。`

const ALLOWED_TOOLS = [
  'web_search', 'web_fetch', 'read', 'write', 'edit', 'apply_patch', 'pwsh',
  'compress', 'decompress', 'search_context', 'acp_status', 'acp_cache', 'acp_read_original_image',
  'mcp__vibe_trading__alpha_bench',
  'mcp__vibe_trading__alpha_zoo',
  'mcp__vibe_trading__analyze_options',
  'mcp__vibe_trading__analyze_options_payoff',
  'mcp__vibe_trading__backtest',
  'mcp__vibe_trading__etf_holdings',
  'mcp__vibe_trading__factor_analysis',
  'mcp__vibe_trading__get_block_trades',
  'mcp__vibe_trading__get_cn_announcements',
  'mcp__vibe_trading__get_cn_macro_series',
  'mcp__vibe_trading__get_dragon_tiger',
  'mcp__vibe_trading__get_financial_statements',
  'mcp__vibe_trading__get_fund_flow',
  'mcp__vibe_trading__get_fund_nav',
  'mcp__vibe_trading__get_fundamentals',
  'mcp__vibe_trading__get_institutional_holdings',
  'mcp__vibe_trading__get_lockup_expiry',
  'mcp__vibe_trading__get_macro_series',
  'mcp__vibe_trading__get_margin_trading',
  'mcp__vibe_trading__get_market_data',
  'mcp__vibe_trading__get_northbound_flow',
  'mcp__vibe_trading__get_options_chain',
  'mcp__vibe_trading__get_research_reports',
  'mcp__vibe_trading__get_sec_filings',
  'mcp__vibe_trading__get_sector_info',
  'mcp__vibe_trading__get_shareholder_count',
  'mcp__vibe_trading__get_southbound_flow',
  'mcp__vibe_trading__get_stock_news',
  'mcp__vibe_trading__get_stock_profile',
  'mcp__vibe_trading__history_data',
  'mcp__vibe_trading__iwencai_search',
  'mcp__vibe_trading__list_backtest_runs',
  'mcp__vibe_trading__list_skills',
  'mcp__vibe_trading__load_skill',
  'mcp__vibe_trading__orderbook_depth',
  'mcp__vibe_trading__pattern_recognition',
  'mcp__vibe_trading__prediction_market',
  'mcp__vibe_trading__quantlib_call',
  'mcp__vibe_trading__read_document',
  'mcp__vibe_trading__read_run_artifact',
  'mcp__vibe_trading__research_papers',
  'mcp__vibe_trading__screen_market',
  'mcp__vibe_trading__search_broker_reports',
  'mcp__vibe_trading__search_symbol',
  'mcp__vibe_trading__sentiment',
  'mcp__vibe_trading__technical_indicators',
  'mcp__vibe_trading__trading_history',
  'mcp__vibe_trading__trading_quote',
]

function read(config, field) {
  const value = config[field]
  return value !== null && typeof value === 'object' && typeof value.get === 'function' ? value.get() : value
}

/** Resolve a configured runs directory to the VIBE_TRADING_HOME that owns it. */
function resolveRuntimeHome(raw) {
  const text = String(raw ?? '').trim()
  if (text === '') return undefined
  if (text.startsWith('//') || text.startsWith('\\\\')) throw new Error('runsDir must not be a UNC path')
  if (!isAbsolute(text)) throw new Error('runsDir must be an absolute path')
  const runsDir = resolve(text)
  if (basename(runsDir).toLowerCase() !== 'runs') throw new Error('runsDir must name a directory called "runs"')
  const runtimeHome = dirname(runsDir)
  if (dirname(runtimeHome) === runtimeHome) throw new Error('runsDir must be inside a dedicated data directory, not directly under a filesystem root')
  return runtimeHome
}

/** Build the MCP child environment from the current business settings. */
function buildEnvironment(config, warn) {
  const env = { ...DEFAULT_ENV }
  const overrides = read(config, 'marketSources') ?? {}
  for (const [market, defaults] of Object.entries(MARKET_SOURCES)) {
    const key = 'MARKET_DATA_ORDER_' + market.toUpperCase()
    const raw = typeof overrides[market] === 'string' ? overrides[market] : ''
    const order = raw.split(',').map((source) => source.trim().toLowerCase()).filter(Boolean)
    if (order.length === 0) {
      env[key] = ''
    } else if (order.length === defaults.length && [...order].sort().join('\u0000') === [...defaults].sort().join('\u0000')) {
      env[key] = order.join(',')
    } else {
      warn(`ignoring invalid source order for ${market}; use a permutation of: ${defaults.join(', ')}`)
      env[key] = ''
    }
  }
  for (const [field, name] of Object.entries(DATA_KEYS)) {
    const value = String(read(config, field) ?? '').trim()
    // Omit empty keys: Vibe Trading may still read its own ~/.vibe-trading/.env.
    if (value !== '') env[name] = value
  }
  const runtimeHome = resolveRuntimeHome(read(config, 'runsDir') || DEFAULT_RUNS_DIR)
  if (runtimeHome !== undefined) env.VIBE_TRADING_HOME = runtimeHome
  return env
}

/** Build the preset from a resolved, current configuration snapshot. */
function buildPreset(config, warn) {
  const env = buildEnvironment(config, warn)
  return {
    id: 'vibe-trading',
    name: 'Vibe Trading',
    description: '以 vibe-trading MCP 为核心的量化研究、回测与策略验证环境，附带本地文件、pwsh 和上下文压缩。',
    order: 20,
    plugins: [
      { id: 'persona', name: '@deepseek-ai/dsh-persona', config: { prefix: PERSONA } },
      { id: 'time-context', name: '@deepseek-ai/dsh-time-context' },
      {
        id: 'mcp-vibe-trading',
        name: '@deepseek-ai/dsh-mcp-client',
        config: {
          serverName: 'vibe_trading',
          transport: 'stdio',
          command: COMMAND,
          args: [...DEFAULT_ARGS],
          startupTimeoutMs: DEFAULT_TIMEOUT_MS,
          env,
        },
      },
      { id: 'tool-pwsh', name: '@deepseek-ai/dsh-tool-pwsh' },
      {
        id: 'tool-fs',
        name: '@deepseek-ai/dsh-tool-fs',
        config: { read: true, readImage: false, write: true, edit: true, applyPatch: true },
      },
      { id: 'tool-web', name: '@deepseek-ai/dsh-tool-web', config: { fetch: true, searchTimeoutMs: 60000 } },
      {
        id: 'tool-registry-native',
        name: '@deepseek-ai/dsh-tool-registry-native',
        config: { allow: [...ALLOWED_TOOLS] },
      },
      {
        id: 'compaction',
        name: 'cordis:group',
        group: true,
        isolate: { compaction: true, toolResultPruner: true },
        config: [
          { id: 'compaction-basic', name: '@deepseek-ai/dsh-compaction-basic' },
          { id: 'command-compact', name: '@deepseek-ai/dsh-command-compact' },
          {
            id: 'tool-result-pruner',
            name: '@deepseek-ai/dsh-compaction-tool-result-pruner',
            config: { thresholdChars: 8192, headChars: 4096, tailChars: 1024 },
          },
        ],
      },
    ],
  }
}

/** Registers the preset and re-registers it after any settings edit without restarting the Host plugin. */
export default class VibeTradingPreset {
  static inject = ['agentPresets']
  static Config = Config

  constructor(ctx, config) {
    this.ctx = ctx
    this.config = config
  }

  async* [Service.init]() {
    let current
    let disposed = false
    let tail = Promise.resolve()
    const warn = (message) => this.ctx.logger?.warn?.('vibe-trading: ' + message)

    const sync = () => {
      tail = tail.then(async () => {
        if (disposed) return
        // Build first: a bad value must leave the previously working preset registered.
        const preset = buildPreset(this.config, warn)
        if (current !== undefined) {
          const unregister = current
          current = undefined
          await unregister()
        }
        const next = await this.ctx.agentPresets.register(preset)
        if (disposed) await next()
        else current = next
      }).catch((error) => {
        this.ctx.logger?.warn?.('vibe-trading: failed to refresh the preset: ' + (error instanceof Error ? error.message : String(error)))
      })
      return tail
    }

    this.ctx.on('loader/volatile-update', () => { void sync() })
    this.ctx.logger?.info?.('vibe-trading: registering the preset from data settings')
    await sync()
    yield async () => {
      disposed = true
      await tail
      if (current !== undefined) {
        const unregister = current
        current = undefined
        await unregister()
      }
    }
  }
}
