/** Browser half of dsh-vibe-trading: business settings for market-data sources, credentials and the runs directory. */
window.__ModuleLoader__.load({
  id: 'dsh-vibe-trading',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState } = React
    const NS = 'vibe-trading'

    /** Market chains of vibe-trading-ai 0.1.21; Vibe Trading requires a complete permutation. */
    const MARKETS = [
      { id: 'a_share', defaults: ['tencent', 'eastmoney', 'baostock', 'yahoo', 'akshare', 'tushare', 'local'] },
      { id: 'us_equity', defaults: ['yahoo', 'sina', 'eastmoney', 'yfinance', 'tiingo', 'fmp', 'finnhub', 'alphavantage', 'longbridge', 'akshare', 'local'] },
      { id: 'hk_equity', defaults: ['tencent', 'eastmoney', 'yahoo', 'futu', 'akshare', 'yfinance', 'tushare', 'longbridge', 'local'] },
      { id: 'india_equity', defaults: ['yahoo', 'yfinance', 'india_broker', 'local'] },
      { id: 'jp_equity', defaults: ['yahoo', 'yfinance', 'local'] },
      { id: 'kr_equity', defaults: ['pykrx', 'yahoo', 'yfinance', 'local'] },
      { id: 'ca_equity', defaults: ['yahoo', 'yfinance', 'local'] },
      { id: 'ar_equity', defaults: ['yahoo', 'yfinance', 'local'] },
      { id: 'br_equity', defaults: ['yahoo', 'yfinance', 'b3_cotahist', 'local'] },
      { id: 'uk_equity', defaults: ['yahoo', 'yfinance', 'local'] },
      { id: 'vietnam_equity', defaults: ['yahoo', 'yfinance', 'local'] },
      { id: 'taiwan_equity', defaults: ['yahoo', 'yfinance', 'local'] },
      { id: 'europe_equity', defaults: ['yahoo', 'yfinance', 'local'] },
      { id: 'crypto', defaults: ['okx', 'binance', 'ccxt', 'yfinance', 'local'] },
      { id: 'futures', defaults: ['akshare', 'local'] },
      { id: 'fund', defaults: ['tushare', 'akshare', 'local'] },
      { id: 'macro', defaults: ['akshare', 'tushare', 'local'] },
      { id: 'forex', defaults: ['mt5', 'akshare', 'yfinance', 'local'] },
      { id: 'index', defaults: ['yahoo', 'yfinance', 'local'] },
    ]
    const CREDENTIALS = [
      { field: 'tushareToken', env: 'TUSHARE_TOKEN' },
      { field: 'finnhubApiKey', env: 'FINNHUB_API_KEY' },
      { field: 'alphavantageApiKey', env: 'ALPHAVANTAGE_API_KEY' },
      { field: 'tiingoApiKey', env: 'TIINGO_API_KEY' },
      { field: 'fmpApiKey', env: 'FMP_API_KEY' },
      { field: 'gildataToken', env: 'GILDATA_TOKEN' },
      { field: 'fredApiKey', env: 'FRED_API_KEY' },
    ]

    const zh = {
      nav: 'Vibe Trading', heading: 'Vibe Trading',
      runsTitle: 'Runs 目录',
      runsAbsolute: '请输入绝对路径',
      runsUnc: '不支持 UNC 路径',
      runsRelative: '路径不能包含 . 或 ..',
      runsName: '目录名须为 runs',
      runsRoot: '不能放在磁盘根目录，请使用子目录',
      sourcesTitle: '行情源', sourceCustom: '已自定义', adjust: '调整顺序',
      invalidMarket: '行情源顺序无效',
      modalTitle: '{market} · 行情源',
      modalReset: '恢复默认', modalCancel: '取消', modalDone: '完成',
      dragHandle: '拖动排序',
      credentialsTitle: 'API 密钥', credentialsHint: '留空保持不变',
      key_tushareToken: 'Tushare Token', key_finnhubApiKey: 'Finnhub API Key',
      key_alphavantageApiKey: 'Alpha Vantage API Key', key_tiingoApiKey: 'Tiingo API Key',
      key_fmpApiKey: 'FMP API Key', key_gildataToken: 'Gildata Token', key_fredApiKey: 'FRED API Key',
      clearKey: '清除', clearAria: '清除 {name}', willClear: '将清除', undo: '撤销',
      save: '保存', saving: '保存中…', restore: '恢复默认', restoring: '恢复中…',
      loading: '加载中…', unavailable: '无法加载设置', readOnly: '只读',
      saved: '已保存', restored: '已恢复默认',
      refused: '保存失败', failed: '保存失败：无法连接 Host',
      'market_a_share': 'A 股', 'market_us_equity': '美股', 'market_hk_equity': '港股', 'market_india_equity': '印度股票',
      'market_jp_equity': '日股', 'market_kr_equity': '韩股', 'market_ca_equity': '加股', 'market_ar_equity': '阿根廷股票',
      'market_br_equity': '巴西股票', 'market_uk_equity': '英股', 'market_vietnam_equity': '越南股票', 'market_taiwan_equity': '台股',
      'market_europe_equity': '欧股', 'market_crypto': '加密货币', 'market_futures': '期货', 'market_fund': '基金',
      'market_macro': '宏观', 'market_forex': '外汇', 'market_index': '指数',
    }
    const en = {
      nav: 'Vibe Trading', heading: 'Vibe Trading',
      runsTitle: 'Runs directory',
      runsAbsolute: 'Enter an absolute path',
      runsUnc: 'UNC paths are not supported',
      runsRelative: 'Path cannot contain . or ..',
      runsName: 'Directory must be named runs',
      runsRoot: 'Use a subdirectory, not a disk root',
      sourcesTitle: 'Market data', sourceCustom: 'Custom', adjust: 'Reorder',
      invalidMarket: 'Invalid source order',
      modalTitle: '{market} · Market data',
      modalReset: 'Defaults', modalCancel: 'Cancel', modalDone: 'Done',
      dragHandle: 'Drag to reorder',
      credentialsTitle: 'API keys', credentialsHint: 'Leave blank to keep',
      key_tushareToken: 'Tushare Token', key_finnhubApiKey: 'Finnhub API Key',
      key_alphavantageApiKey: 'Alpha Vantage API Key', key_tiingoApiKey: 'Tiingo API Key',
      key_fmpApiKey: 'FMP API Key', key_gildataToken: 'Gildata Token', key_fredApiKey: 'FRED API Key',
      clearKey: 'Clear', clearAria: 'Clear {name}', willClear: 'Will clear', undo: 'Undo',
      save: 'Save', saving: 'Saving…', restore: 'Reset', restoring: 'Resetting…',
      loading: 'Loading…', unavailable: 'Unable to load settings', readOnly: 'Read-only',
      saved: 'Saved', restored: 'Defaults restored',
      refused: 'Save failed', failed: 'Save failed: Host unavailable',
      'market_a_share': 'A-shares', 'market_us_equity': 'US equities', 'market_hk_equity': 'HK equities', 'market_india_equity': 'Indian equities',
      'market_jp_equity': 'Japanese equities', 'market_kr_equity': 'Korean equities', 'market_ca_equity': 'Canadian equities', 'market_ar_equity': 'Argentine equities',
      'market_br_equity': 'Brazilian equities', 'market_uk_equity': 'UK equities', 'market_vietnam_equity': 'Vietnamese equities', 'market_taiwan_equity': 'Taiwan equities',
      'market_europe_equity': 'European equities', 'market_crypto': 'Crypto', 'market_futures': 'Futures', 'market_fund': 'Funds',
      'market_macro': 'Macro', 'market_forex': 'Forex', 'market_index': 'Indices',
    }

    const CSS = [
      '.dvt-page{display:flex;flex-direction:column;gap:16px;max-width:860px;color:var(--dsw-alias-label-primary);font-size:13px}',
      '.dvt-page *{box-sizing:border-box}',
      '.dvt-head h3{margin:0;font-size:16px;font-weight:600;line-height:1.4}',
      '.dvt-card{padding:18px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-module-platform);display:flex;flex-direction:column;gap:18px}',
      '.dvt-card-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:12px}',
      '.dvt-card h4{margin:0;font-size:14px;font-weight:600;line-height:1.5}',
      '.dvt-section-hint{color:var(--dsw-alias-label-tertiary);font-size:12px}',
      '.dvt-label{display:block;margin:0 0 6px;font-weight:500;line-height:1.5}',
      '.dvt-input{width:100%;min-width:0;min-height:34px;padding:7px 10px;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.5}',
      '.dvt-input:focus-visible,.dvt-btn:focus-visible,.dvt-dialog:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}',
      '.dvt-input::placeholder{color:var(--dsw-alias-label-tertiary)}',
      '.dvt-error{margin:6px 0 0;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:1.6}',
      '.dvt-btn{flex:none;min-height:30px;padding:0 11px;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:1.5;white-space:nowrap;cursor:pointer}',
      '.dvt-btn:disabled{opacity:.5;cursor:not-allowed}',
      '.dvt-btn-primary{border-color:transparent;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);font-weight:500}',
      '.dvt-chevron{width:30px;padding:0;font-size:18px;line-height:1;color:var(--dsw-alias-label-secondary)}',
      '.dvt-danger{color:var(--dsw-alias-state-error-primary)}',
      '.dvt-sources{display:flex;flex-direction:column}',
      '.dvt-source{display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 0;border-top:.5px solid var(--dsw-alias-border-l2)}',
      '.dvt-source:first-child{border-top:0}',
      '.dvt-source-main{flex:1;min-width:0}',
      '.dvt-source-title{display:flex;flex-wrap:wrap;align-items:center;gap:6px}',
      '.dvt-source-name{font-weight:500}',
      '.dvt-source-path{margin-top:2px;color:var(--dsw-alias-label-secondary);font-family:var(--dsw-font-mono);font-size:11px;line-height:1.6;overflow-wrap:anywhere}',
      '.dvt-badge{display:inline-flex;align-items:center;padding:0 6px;border:.5px solid var(--dsw-alias-border-l4);border-radius:999px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:18px}',
      '.dvt-badge-custom{border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-state-business-primary)}',
      '.dvt-cred{display:flex;flex-direction:column;gap:7px;padding-top:14px;border-top:.5px solid var(--dsw-alias-border-l2)}',
      '.dvt-cred:first-of-type{padding-top:0;border-top:0}',
      '.dvt-cred-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px}',
      '.dvt-cred-label{font-weight:500;line-height:1.5}',
      '.dvt-env{color:var(--dsw-alias-label-tertiary);font-family:var(--dsw-font-mono);font-size:11px}',
      '.dvt-secret-row{display:flex;align-items:center;gap:8px}',
      '.dvt-secret-row>span{flex:1;min-width:0}',
      '.dvt-clear-state{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:34px;color:var(--dsw-alias-state-error-primary);font-size:12px}',
      '.dvt-footer{position:sticky;bottom:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 0;border-top:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base)}',
      '.dvt-footer .dvt-spacer{flex:1}',
      '.dvt-notice{margin:0;font-size:12px;line-height:1.6}',
      '.dvt-notice-success{color:var(--dsw-alias-state-business-primary)}',
      '.dvt-notice-error{color:var(--dsw-alias-state-error-primary)}',
      '.dvt-muted{margin:0;color:var(--dsw-alias-label-secondary);line-height:1.6}',
      '.dvt-dialog{width:min(620px,calc(100vw - 32px));max-height:min(82vh,760px);padding:0;border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent);overflow:hidden}',
      '.dvt-dialog[open]{display:flex;flex-direction:column}',
      '.dvt-dialog::backdrop{background:rgba(0,0,0,.35)}',
      '.dvt-dialog-head{flex:none;padding:18px 20px 14px}',
      '.dvt-dialog-head h3{margin:0;font-size:15px;font-weight:600;line-height:1.5}',
      '.dvt-dialog-body{flex:1;min-height:0;overflow:auto;padding:4px 20px 14px}',
      '.dvt-order{list-style:none;display:flex;flex-direction:column;gap:6px;margin:0;padding:0}',
      '.dvt-order-item{display:flex;align-items:center;gap:8px;min-height:42px;padding:6px 8px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);cursor:grab;user-select:none}',
      '.dvt-order-item[data-dragging=true]{opacity:.45}',
      '.dvt-order-index{flex:none;width:20px;text-align:center;color:var(--dsw-alias-label-tertiary);font-size:11px;font-variant-numeric:tabular-nums}',
      '.dvt-order-grip{flex:none;color:var(--dsw-alias-label-tertiary);font-size:14px;letter-spacing:-2px}',
      '.dvt-order-name{flex:1;min-width:0;font-family:var(--dsw-font-mono);font-size:12px;overflow-wrap:anywhere}',
      '.dvt-dialog-foot{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 20px;border-top:.5px solid var(--dsw-alias-border-l2)}',
      '.dvt-dialog-foot .dvt-spacer{flex:1}',
      '@media (hover:hover){.dvt-btn:not(:disabled):hover{background:var(--dsw-alias-interactive-bg-hover)}.dvt-btn-primary:not(:disabled):hover{background:var(--dsw-alias-label-primary);opacity:.88}}',
      '@media (max-width:560px){.dvt-card{padding:14px}.dvt-source{align-items:flex-start}.dvt-secret-row{flex-wrap:wrap}}',
    ].join('\n')

    function normalizeOrder(raw) {
      const result = []
      for (const source of String(raw || '').split(',')) {
        const name = source.trim().toLowerCase()
        if (name && !result.includes(name)) result.push(name)
      }
      return result
    }

    function sanitizeOrder(raw, defaults) {
      const result = normalizeOrder(raw).filter((source) => defaults.includes(source))
      for (const source of defaults) if (!result.includes(source)) result.push(source)
      return result
    }

    function runsPaths(raw) {
      const text = String(raw || '').trim()
      if (text === '') return null
      if (/^\/\//.test(text) || /^\\\\/.test(text)) return { error: 'runsUnc' }
      if (!(/^[A-Za-z]:[\\/]/.test(text) || text.startsWith('/'))) return { error: 'runsAbsolute' }
      if (/(^|[\\/])\.\.([\\/]|$)/.test(text)) return { error: 'runsRelative' }
      const cleaned = text.replace(/[\\/]+$/, '')
      const parts = cleaned.split(/[\\/]/)
      const base = parts[parts.length - 1]
      if (base.toLowerCase() !== 'runs') return { error: 'runsName' }
      const parent = cleaned.slice(0, cleaned.length - base.length - 1)
      if (parent === '' || parent === '/' || /^[A-Za-z]:$/.test(parent)) return { error: 'runsRoot' }
      return { runs: cleaned, home: parent }
    }

    function VibeTradingSettings(props) {
      const { t, useForm, save, restore } = props
      const snapshot = useForm((current) => current)
      const [runsDir, setRunsDir] = useState('')
      const [marketDrafts, setMarketDrafts] = useState({})
      const [keyDrafts, setKeyDrafts] = useState({})
      const [clearKeys, setClearKeys] = useState({})
      const [editingMarket, setEditingMarket] = useState(null)
      const [orderDraft, setOrderDraft] = useState([])
      const [dragging, setDragging] = useState(null)
      const [touched, setTouched] = useState(false)
      const [saving, setSaving] = useState(false)
      const [restoring, setRestoring] = useState(false)
      const [notice, setNotice] = useState(null)
      const dialogRef = useRef(null)
      const dragIndex = useRef(null)
      const value = snapshot.value
      const baseRuns = String((snapshot.base && snapshot.base.runsDir) || '').trim()
      const defaultRuns = baseRuns || '~/.vibe-trading/runs'

      useEffect(() => {
        if (touched || value === undefined) return
        setRunsDir(String(value.runsDir || defaultRuns))
        const sources = {}
        for (const market of MARKETS) sources[market.id] = String((value.marketSources || {})[market.id] || '')
        setMarketDrafts(sources)
        setKeyDrafts({})
        setClearKeys({})
      }, [value, touched])

      useEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return
        if (editingMarket !== null) {
          if (!dialog.open) { if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '') }
        } else if (dialog.open) {
          if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open')
        }
      }, [editingMarket])

      if (value === undefined) {
        return h('section', { className: 'dvt-page', 'aria-labelledby': 'vibe-trading-settings-title' },
          h('div', { className: 'dvt-head' }, h('h3', { id: 'vibe-trading-settings-title' }, t('heading'))),
          h('p', { className: 'dvt-muted' }, snapshot.status === 'loading' ? t('loading') : t('unavailable')),
        )
      }

      const savedRuns = String(value.runsDir || '')
      const effectiveRuns = runsDir.trim() || defaultRuns
      const derived = runsPaths(runsDir)
      const runsError = derived && derived.error ? derived.error : null
      const disabled = !snapshot.writable || saving || restoring
      const comparable = (path) => path.replace(/[\\/]+$/, '')
      const runsDirty = comparable(effectiveRuns) !== comparable(savedRuns || defaultRuns)
      const sourcesDirty = MARKETS.some((market) => sanitizeOrder(marketDrafts[market.id], market.defaults).join(',') !== sanitizeOrder((value.marketSources || {})[market.id], market.defaults).join(','))
      const keysDirty = CREDENTIALS.some((entry) => String(keyDrafts[entry.field] || '').trim() !== '') || Object.keys(clearKeys).some((field) => clearKeys[field])
      const dirty = runsDirty || sourcesDirty || keysDirty
      const markets = MARKETS.map((market) => ({
        ...market,
        order: sanitizeOrder(marketDrafts[market.id], market.defaults),
        isCustom: sanitizeOrder(marketDrafts[market.id], market.defaults).join(',') !== market.defaults.join(','),
      }))
      const activeMarket = editingMarket === null ? null : markets.find((market) => market.id === editingMarket)
      const markDirty = () => { setTouched(true); setNotice(null) }

      const openMarket = (market) => {
        setOrderDraft(market.order)
        dragIndex.current = null
        setDragging(null)
        setEditingMarket(market.id)
      }

      const closeMarket = () => {
        dragIndex.current = null
        setDragging(null)
        setEditingMarket(null)
      }

      const commitMarket = () => {
        if (editingMarket === null) return
        const changed = orderDraft.join(',') !== activeMarket.defaults.join(',')
        setMarketDrafts((previous) => ({ ...previous, [editingMarket]: changed ? orderDraft.join(',') : '' }))
        markDirty()
        closeMarket()
      }

     const onDragOverItem = (event, index) => {
        const source = dragIndex.current
        if (source === null || source === index) return
        event.preventDefault()
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
        setOrderDraft((previous) => {
          const next = [...previous]
          const [item] = next.splice(source, 1)
          next.splice(index, 0, item)
          return next
        })
        dragIndex.current = index
        setDragging(index)
      }

      const requestClear = (field) => {
        setKeyDrafts((previous) => ({ ...previous, [field]: '' }))
        setClearKeys((previous) => ({ ...previous, [field]: true }))
        markDirty()
      }

      const undoClear = (field) => {
        setClearKeys((previous) => ({ ...previous, [field]: false }))
        markDirty()
      }

      const submit = async (event) => {
        event.preventDefault()
        if (disabled || !dirty) return
        const runsCheck = runsPaths(runsDir)
        if (runsCheck && runsCheck.error) { setNotice({ kind: 'error', text: t(runsCheck.error) }); return }
        const sources = {}
        for (const market of MARKETS) {
          const order = normalizeOrder(marketDrafts[market.id])
          if (order.length === 0) continue
          if (order.length !== market.defaults.length || order.some((source) => !market.defaults.includes(source))) {
            setNotice({ kind: 'error', text: t('market_' + market.id) + ': ' + t('invalidMarket') }); return
          }
          if (order.join(',') !== market.defaults.join(',')) sources[market.id] = order.join(',')
        }
        const ops = [
          { op: 'set', path: ['runsDir'], value: effectiveRuns },
          { op: 'set', path: ['marketSources'], value: sources },
        ]
        for (const entry of CREDENTIALS) {
          if (clearKeys[entry.field]) ops.push({ op: 'unset', path: [entry.field] })
          else if (String(keyDrafts[entry.field] || '').trim() !== '') ops.push({ op: 'set', path: [entry.field], value: String(keyDrafts[entry.field]).trim() })
        }
        setSaving(true); setNotice(null)
        try {
          const ok = await save(ops)
          if (ok) {
            setKeyDrafts({}); setClearKeys({}); setTouched(false)
            setNotice({ kind: 'success', text: t('saved') })
          } else {
            setNotice({ kind: 'error', text: t('refused') })
          }
        } catch (error) {
          setNotice({ kind: 'error', text: t('failed') })
        } finally { setSaving(false) }
      }

      const restoreDefaults = async () => {
        if (disabled) return
        setRestoring(true); setNotice(null)
        const ops = [
          { op: 'unset', path: ['runsDir'] },
          { op: 'unset', path: ['marketSources'] },
          ...CREDENTIALS.map((entry) => ({ op: 'unset', path: [entry.field] })),
        ]
        try {
          const ok = await restore(ops)
          if (ok) {
            setKeyDrafts({}); setClearKeys({}); setTouched(false)
            setNotice({ kind: 'success', text: t('restored') })
          } else {
            setNotice({ kind: 'error', text: t('refused') })
          }
        } catch (error) {
          setNotice({ kind: 'error', text: t('failed') })
        } finally { setRestoring(false) }
      }

      const dialog = h('dialog', {
        ref: dialogRef, className: 'dvt-dialog', 'aria-labelledby': 'vibe-trading-order-title',
        onCancel: (event) => { event.preventDefault(); closeMarket() },
        onClick: (event) => { if (event.target === event.currentTarget) closeMarket() },
      },
        activeMarket && h(React.Fragment, null,
          h('div', { className: 'dvt-dialog-head' },
            h('h3', { id: 'vibe-trading-order-title' }, t('modalTitle').replace('{market}', t('market_' + activeMarket.id))),
          ),
          h('div', { className: 'dvt-dialog-body' },
            h('ol', { className: 'dvt-order' },
              orderDraft.map((source, index) => h('li', {
                key: source, className: 'dvt-order-item', draggable: true, 'data-dragging': dragging === index,
                onDragStart: (event) => { dragIndex.current = index; setDragging(index); if (event.dataTransfer) { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', String(index)) } },
                onDragOver: (event) => onDragOverItem(event, index),
                onDrop: (event) => { event.preventDefault(); dragIndex.current = null; setDragging(null) },
                onDragEnd: () => { dragIndex.current = null; setDragging(null) },
              },
                h('span', { className: 'dvt-order-grip', 'aria-hidden': 'true', title: t('dragHandle') }, '⋮⋮'),
                h('span', { className: 'dvt-order-index' }, index + 1),
                h('span', { className: 'dvt-order-name' }, source),
              )),
            ),
          ),
          h('div', { className: 'dvt-dialog-foot' },
            h('button', { type: 'button', className: 'dvt-btn', disabled: orderDraft.join(',') === activeMarket.defaults.join(','), onClick: () => setOrderDraft([...activeMarket.defaults]) }, t('modalReset')),
            h('span', { className: 'dvt-spacer' }),
            h('button', { type: 'button', className: 'dvt-btn', onClick: closeMarket }, t('modalCancel')),
            h('button', { type: 'button', className: 'dvt-btn dvt-btn-primary', onClick: commitMarket }, t('modalDone')),
          ),
        ),
      )

      return h(React.Fragment, null,
        h('section', { className: 'dvt-page', 'aria-labelledby': 'vibe-trading-settings-title' },
          h('div', { className: 'dvt-head' },
            h('h3', { id: 'vibe-trading-settings-title' }, t('heading')),
          ),
          h('form', { onSubmit: submit, noValidate: true },
            h('div', { className: 'dvt-card' },
              h('div', null,
                h('label', { className: 'dvt-label', htmlFor: 'vibe-trading-runs-dir' }, t('runsTitle')),
                h('input', {
                  id: 'vibe-trading-runs-dir', className: 'dvt-input', type: 'text', value: runsDir, disabled, spellCheck: false, autoComplete: 'off',
                  placeholder: defaultRuns, 'aria-invalid': runsError !== null, 'aria-describedby': runsError ? 'vibe-trading-runs-error' : undefined,
                  onChange: (event) => { setRunsDir(event.target.value); markDirty() },
                }),
                runsError !== null && h('p', { id: 'vibe-trading-runs-error', className: 'dvt-error', role: 'alert' }, t(runsError)),
              ),
              h('div', null,
                h('div', { className: 'dvt-card-head' }, h('h4', null, t('sourcesTitle'))),
                h('div', { className: 'dvt-sources' },
                  markets.map((market) => h('div', { key: market.id, className: 'dvt-source' },
                    h('div', { className: 'dvt-source-main' },
                      h('div', { className: 'dvt-source-title' },
                        h('span', { className: 'dvt-source-name' }, t('market_' + market.id)),
                        market.isCustom && h('span', { className: 'dvt-badge dvt-badge-custom' }, t('sourceCustom')),
                      ),
                      h('div', { className: 'dvt-source-path' }, market.order.join(' → ')),
                    ),
                    h('button', { type: 'button', className: 'dvt-btn dvt-chevron', disabled, 'aria-label': t('market_' + market.id) + ' · ' + t('adjust'), title: t('adjust'), onClick: () => openMarket(market) }, '›'),
                  )),
                ),
              ),
              h('div', null,
                h('div', { className: 'dvt-card-head' }, h('h4', null, t('credentialsTitle')), h('span', { className: 'dvt-section-hint' }, t('credentialsHint'))),
                ...CREDENTIALS.map((entry) => {
                  const clearPending = !!clearKeys[entry.field]
                  return h('div', { key: entry.field, className: 'dvt-cred' },
                    h('div', { className: 'dvt-cred-head' },
                      h('label', { className: 'dvt-cred-label', htmlFor: 'vibe-trading-key-' + entry.field }, t('key_' + entry.field)),
                      h('span', { className: 'dvt-env' }, entry.env),
                    ),
                    clearPending
                      ? h('div', { className: 'dvt-clear-state', role: 'status' },
                          h('span', null, t('willClear')),
                          h('button', { type: 'button', className: 'dvt-btn', disabled, onClick: () => undoClear(entry.field) }, t('undo')),
                        )
                      : h('div', { className: 'dvt-secret-row' },
                          h('span', null,
                            h('input', {
                              id: 'vibe-trading-key-' + entry.field, className: 'dvt-input', type: 'password',
                              value: keyDrafts[entry.field] || '', disabled, spellCheck: false, autoComplete: 'new-password',
                              onChange: (event) => { const next = event.target.value; setKeyDrafts((previous) => ({ ...previous, [entry.field]: next })); setClearKeys((previous) => ({ ...previous, [entry.field]: false })); markDirty() },
                            }),
                          ),
                          h('button', { type: 'button', className: 'dvt-btn dvt-danger', disabled, 'aria-label': t('clearAria').replace('{name}', t('key_' + entry.field)), onClick: () => requestClear(entry.field) }, t('clearKey')),
                        ),
                  )
                }),
              ),
            ),
            !snapshot.writable && h('p', { className: 'dvt-muted' }, t('readOnly')),
            notice !== null && h('p', { role: notice.kind === 'error' ? 'alert' : 'status', className: 'dvt-notice dvt-notice-' + notice.kind }, notice.text),
            h('div', { className: 'dvt-footer' },
              h('span', { className: 'dvt-spacer' }),
              h('button', { type: 'button', className: 'dvt-btn', disabled, onClick: restoreDefaults }, restoring ? t('restoring') : t('restore')),
              h('button', { type: 'submit', className: 'dvt-btn dvt-btn-primary', disabled: disabled || !dirty }, saving ? t('saving') : t('save')),
            ),
          ),
        ),
        dialog,
      )
    }

    return {
      inject: ['slots', 'locale', 'configForms'],
      apply(ctx) {
        const form = ctx.configForms.get('vibe-trading')
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'vibe-trading: dictionaries')
        ctx.effect(() => {
          if (typeof document === 'undefined') return
          const style = document.createElement('style')
          style.id = 'dvt-settings-styles'
          style.textContent = CSS
          document.head.appendChild(style)
          return () => style.remove()
        }, 'vibe-trading: settings styles')
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'vibe-trading',
          order: 35,
          label: () => ctx.locale.bind(NS)('nav'),
          locale: NS,
          inject: () => ({
            t: ctx.locale.bind(NS),
            hooks: { form },
            save: async (ops) => await form.mutate(ops),
            restore: async (ops) => await form.mutate(ops),
          }),
        }, VibeTradingSettings))
      },
    }
  },
})
