# dsh-vibe-trading

一个可安装到 DeepSeek Harness（DSH）的插件包：注册 **Vibe Trading** 预设（`vibe-trading`），在预设中通过 stdio 连接由 `uvx` 按需启动的 vibe-trading MCP 服务，并在 DSH Web 的 **设置 → Vibe Trading** 页面配置该 MCP 使用的**行情源优先级、数据源凭据和 runs 目录**。

## 功能

- **Vibe Trading 预设**：内置中文量化研究与回测助手提示词，强调先读技能、真实回测、防止未来函数、样本外验证和仅研究不实盘。
- **预设级 MCP 连接**：`serverName: vibe_trading`，固定执行 `uvx --from vibe-trading-ai==0.1.21 vibe-trading-mcp`，关闭 MCP 自身的 shell 工具并启用数据缓存。该连接不会暴露给其他预设。
- **Web 业务配置页**：在 **设置 → Vibe Trading** 中用排序弹窗调整各市场的行情源查询顺序、填写或清除数据源凭据、指定 runs 目录，保存后应用到 Vibe Trading 预设，也可恢复默认。
- **使用范围**：保留原有的 48 个 `mcp__vibe_trading__*` 工具白名单、本地文件 / PowerShell / Web 工具，以及结果裁剪和上下文压缩配置。
- 英文与中文显示标题、描述及原创图标；插件没有 npm 运行时依赖、构建步骤、安装脚本，也不包含 Python 运行时或 Python 依赖。

## 前置条件

- DSH `0.4.0-rc.1` 或同一小版本的兼容版本；低于该版本的 DSH 可能拒绝加载。
- 需要 **uv**（同时提供 `uvx` 命令），且启动 DSH 的进程能在 `PATH` 中找到它。安装方法见 [uv 官方文档](https://docs.astral.sh/uv/getting-started/installation/)。本插件不会自动安装 `uv`。
- 首次启动 MCP 时需要联网：`uvx` 会在自己的缓存目录中按需获取兼容的 Python 和 `vibe-trading-ai==0.1.21` 的依赖。首次下载可能较慢；启动超时为 5 分钟，成功启动后由 uv 缓存复用。
- 在页面保存的 API 凭据会作为 MCP 启动环境传入，不需要另外写 `.env`。

## 在 Web 页面配置

安装并启用本插件后：

1. 打开 DSH Web 左侧的 **设置（Settings）**。
2. 选择 **Vibe Trading**，或从 **插件（Plugins）** 中本插件的设置入口打开同一页面。
3. 按需修改以下三组配置，然后点击底部的 **保存**。只有配置发生变化时 **保存** 才可用。

页面只配置 MCP 的业务参数；启动命令仍固定为 `uvx --from vibe-trading-ai==0.1.21 vibe-trading-mcp`（5 分钟启动超时），不是启动命令编辑器。

### runs 目录

- 默认使用当前用户主目录下的 `.vibe-trading/runs`（本机示例 `C:/Users/<用户名>/.vibe-trading/runs`）。页面直接显示当前使用的绝对路径；清空后保存也会回退到这个默认目录。
- 修改时填写一个以 `runs` 结尾的**绝对路径**，例如 `D:/vibe-trading-data/runs`。
- Vibe Trading `0.1.21` 通过 `VIBE_TRADING_HOME` 决定运行根目录，runs 固定为 `<根目录>/runs`。因此插件会把该路径的**上级目录**写入 MCP 的 `VIBE_TRADING_HOME`；`sessions`、`uploads`、策略与目标存储等其他运行数据也会落在同一个根目录下。例如填写 `D:/vibe-trading-data/runs`，根目录为 `D:/vibe-trading-data`。
- 不接受相对路径、UNC 路径（`\\server\share`）、名称不是 `runs` 的目录，或直接放在磁盘根目录下的 `runs`（如 `D:/runs`）；页面也拒绝包含 `..` 的写法。

### 行情源优先级

- 页面列出 `vibe-trading-ai 0.1.21` 支持的 19 个市场，每行显示当前顺序（靠前的优先），自定义顺序带 **已自定义** 标记。
- 点击某市场右侧的展开按钮打开弹窗，**拖动条目**调整优先级；最上方优先。弹窗中的 **恢复默认** 会还原该市场的默认链，**完成** 才把顺序写入页面的未保存草稿，**取消** 或 Esc 丢弃该市场的本次调整。页面底部点击 **保存** 后才会写入配置。
- Vibe Trading 只支持对默认链做**重新排序**：必须完整包含该市场的默认源，不能增加、删除或改名。上游不支持禁用单个行情源，弹窗因此不提供复选框。留空或非法顺序在 Host 端回退到默认链。
- 插件把结果写入 MCP 的 `MARKET_DATA_ORDER_<市场大写名称>` 环境变量，例如 `MARKET_DATA_ORDER_US_EQUITY`、`MARKET_DATA_ORDER_A_SHARE`、`MARKET_DATA_ORDER_CRYPTO`；留空的项写入空字符串表示使用默认顺序。
- 可用源取决于市场及本机依赖/凭据。默认链如下（左侧为市场，右侧为按顺序的源）：

```text
a_share:        tencent,eastmoney,baostock,yahoo,akshare,tushare,local
us_equity:      yahoo,sina,eastmoney,yfinance,tiingo,fmp,finnhub,alphavantage,longbridge,akshare,local
hk_equity:      tencent,eastmoney,yahoo,futu,akshare,yfinance,tushare,longbridge,local
india_equity:   yahoo,yfinance,india_broker,local
jp_equity:      yahoo,yfinance,local
kr_equity:      pykrx,yahoo,yfinance,local
ca_equity:      yahoo,yfinance,local
ar_equity:      yahoo,yfinance,local
br_equity:      yahoo,yfinance,b3_cotahist,local
uk_equity:      yahoo,yfinance,local
vietnam_equity: yahoo,yfinance,local
taiwan_equity:  yahoo,yfinance,local
europe_equity:  yahoo,yfinance,local
crypto:         okx,binance,ccxt,yfinance,local
futures:        akshare,local
fund:           tushare,akshare,local
macro:          akshare,tushare,local
forex:          mt5,akshare,yfinance,local
index:          yahoo,yfinance,local
```

例如想优先使用 Tiingo 的美股行情，可打开“美股”的排序弹窗，将 `tiingo` 拖到第一位并点击 **完成**，再填写对应的 `tiingoApiKey` 并保存。实际传给 MCP 的美股顺序为 `tiingo,yahoo,sina,eastmoney,yfinance,fmp,finnhub,alphavantage,longbridge,akshare,local`。

### 数据源凭据

页面提供以下 7 个密码输入框，保存时分别作为同名环境变量传给 MCP：

| 页面字段 | MCP 环境变量 |
| --- | --- |
| `tushareToken` | `TUSHARE_TOKEN` |
| `finnhubApiKey` | `FINNHUB_API_KEY` |
| `alphavantageApiKey` | `ALPHAVANTAGE_API_KEY` |
| `tiingoApiKey` | `TIINGO_API_KEY` |
| `fmpApiKey` | `FMP_API_KEY` |
| `gildataToken` | `GILDATA_TOKEN` |
| `fredApiKey` | `FRED_API_KEY` |

- 凭据输入框不会回显已保存的密钥。**留空保存会保留原有凭据**，只有填写新值才会覆盖。
- 需要移除密钥时，点击该项右侧的 **清除**；输入框会替换为“将清除”的待清除提示，可点击 **撤销** 恢复。**保存** 后才会真正移除该环境变量（`unset`）。
- 密钥以明文保存在当前 DSH profile 的用户配置文件（`cordis.patch.yml`）中，请限制该目录的访问权限；它们不会写入 Vibe Trading 自己的 `.env`。
- 其他数据源设置（例如 `CCXT_EXCHANGE`、长桥、Futu 等）没有放到本页面；如需管理，可在 `index.js` 的 `buildEnvironment` 中扩展映射并重新打包。

### 何时生效

- 点击 **保存** 后插件立即重新注册预设；**新建的 Vibe Trading 会话**会启动新的 MCP 进程并读取更新后的环境变量。
- 已经打开的会话保留创建时的配置与 MCP 进程，如需切换请新建会话。
- 点击 **恢复默认** 会清除以上 9 个字段的用户配置并删除本插件已保存的凭据，runs 回到默认路径，所有市场回到默认顺序。
- 这些设置只影响 Vibe Trading 预设，不会修改其他预设或全局 Connectors。

首次启动下载超时或网络失败时，可先在终端预热 uv 缓存，再新建会话：

```powershell
uvx --from "vibe-trading-ai==0.1.21" python -c "import mcp_server; print('vibe-trading MCP dependencies are ready')"
```

Bash / macOS / Linux 可使用同一条命令（或去掉版本号两侧的双引号）。

## 安装

在 DSH Web 打开 **Plugins（插件）** > **Add plugin（添加插件）**，填写以下任一项：

- 本目录的绝对路径（适合本地开发）；
- 打包后 tarball 的绝对路径，例如 `dsh-vibe-trading-1.5.0.tgz`；
- 发布到 npm 后的包名 `dsh-vibe-trading`（或带版本号）。

安装并启用后，**新建会话**，在预设选择器中选择 **Vibe Trading**。预设只影响之后创建的会话。

从旧版本升级时，请安装新的 tarball 覆盖旧版本；升级后请在设置页确认原来的行情源、凭据和 runs 目录。若已安装旧的 `dsh-vibe-backtest-preset` / **Vibe Backtest**，请先停用或移除它，再启用本插件，避免两个预设同时存在。

## 打包与分发

本包没有运行时 npm 依赖，也不需要构建。在工作区执行：

```bash
npm pack
```

会生成 `dsh-vibe-trading-1.5.0.tgz`，其中包含 `package.json`、`index.js`（Host 入口）、`client.js`（Web 设置页）、`cordis.patch.yml`、`README.md`、`locale/en.json`、`locale/zh.json` 和 `icon.svg`。该 tarball 可通过 **Add plugin** 的 tarball 方式安装。

分发时请告知使用方：

- 需要预装 `uv` 并让 `uvx` 位于 DSH 进程的 `PATH` 中；Python 环境和 `vibe-trading-ai` 依赖会在首次使用时由 `uvx` 自动准备，不包含在 tarball 内。
- 启动命令不由本插件设置页修改；如需使用本机已安装的 MCP，可修改 `index.js` 顶部的 `COMMAND` / `DEFAULT_ARGS` 后重新打包。
- 使用方安装后可在 Web 设置页自行修改行情源顺序、数据源凭据与 runs 目录，无需再次打包。
- `@deepseek-ai/cordis` 和 `@deepseek-ai/schemastery` 由 DSH 运行时提供，不随本包重复安装。

如需通过 npm 分发，请在确认包名可用、完成 `npm login` 且已选定许可证后执行 `npm publish`。本仓库不会自动发布。

## 使用提示

- 需要使用 MCP 回测时，调用 `mcp__vibe_trading__backtest`，并在读取真实 artifacts、指标和日志后再得出结论。
- 工具白名单还包含 `trading_quote` 和 `trading_history`；未经明确要求，不要调用可能改变账户状态的操作。
- 预设有意保留原有的 48 个 MCP 工具白名单。实测 vibe-trading MCP `0.1.21` 暴露 76 个工具，其余新工具（例如研究目标、模拟交易和交易连接管理）不会自动开放；如需启用，请先确认其权限与风险，再修改 `index.js` 中 `ALLOWED_TOOLS` 并重新打包安装。
- 要跟进更新版本的 `vibe-trading-ai`，请先确认新工具、默认行情源链和参数兼容，再更新 `index.js` 及 `client.js` 中的默认版本/市场链并重新打包。页面保存的值优先于包内默认值；升级后应检查旧覆盖是否仍兼容。
- MCP 工具可能访问网络行情源；API 凭据仅注入该预设的 MCP 子进程，不会传给其他预设或命令行工具。

## 开发校验

本包不需要构建。可用 `npm pack --dry-run` 检查打包清单，并在隔离配置中安装后新建会话，确认预设出现、设置页能保存 / 清除 / 恢复默认，并核对保存后的行情源顺序、凭据与 runs 目录是否传给 Vibe Trading。
