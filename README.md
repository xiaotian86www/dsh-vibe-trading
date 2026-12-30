# dsh-vibe-trading

把 **Vibe Trading** 预设装进 DeepSeek Harness（DSH）：通过 `uvx` 启动 vibe-trading MCP，并在 Web 设置页配置行情源、API 凭据和 runs 目录。

## 安装

要求 DSH `^0.4.0-rc.1`，并确保 `uvx` 在 DSH 进程的 `PATH` 中（[安装 uv](https://docs.astral.sh/uv/getting-started/installation/)）。

在 DSH Web 的 **插件 → 添加插件** 中安装打包好的 `dsh-vibe-trading-*.tgz`，或直接填写本目录的绝对路径。启用后**新建会话**，在预设中选择 **Vibe Trading**。如仍装有旧的 `dsh-vibe-backtest-preset`，请先停用或移除。

## 配置

打开 **设置 → Vibe Trading**；保存后仅对**新建会话**生效。

### 行情源顺序

点击市场右侧按钮打开排序弹窗，拖拽调整优先级（越靠前越优先），点击 **完成** 后再 **保存**。只支持对默认源重新排序，不能增删或禁用；各市场默认顺序见 `index.js` 的 `MARKET_SOURCES`。

### API 凭据

| 设置项 | 环境变量 |
| --- | --- |
| `tushareToken` | `TUSHARE_TOKEN` |
| `finnhubApiKey` | `FINNHUB_API_KEY` |
| `alphavantageApiKey` | `ALPHAVANTAGE_API_KEY` |
| `tiingoApiKey` | `TIINGO_API_KEY` |
| `fmpApiKey` | `FMP_API_KEY` |
| `gildataToken` | `GILDATA_TOKEN` |
| `fredApiKey` | `FRED_API_KEY` |

留空保留原值；点击 **清除** 并保存后移除。凭据以明文保存在当前 DSH profile 的 `cordis.patch.yml`，不会写入 Vibe Trading 的 `.env`。

### runs 目录

默认是 `~/.vibe-trading/runs`。可填写以 `runs` 结尾的绝对路径，例如 `D:/vibe-trading-data/runs`；其上级目录会作为 `VIBE_TRADING_HOME`，`sessions`、`uploads` 等数据也位于该目录下。不接受相对路径、UNC 路径、含 `..` 的写法或直接放在磁盘根目录下的 `runs`。

**恢复默认** 会重置以上全部配置并清除已保存的凭据。

## 打包

无需构建，也没有 npm 运行时依赖。在仓库目录执行：

```bash
npm pack
```

生成的 `dsh-vibe-trading-<version>.tgz` 可通过 **添加插件** 安装，包内包含 Host 入口、Web 设置页、预设补丁、语言文件、图标和本说明。

## 说明

- MCP 以 `uvx --from vibe-trading-ai==0.1.21 vibe-trading-mcp` 启动，首次使用会下载依赖，启动超时为 5 分钟。
- 只向 Vibe Trading 预设开放原有 48 个 `mcp__vibe_trading__*` 工具，以及文件、PowerShell、Web 工具；MCP 自身的 shell 工具关闭。
- 这些设置只影响 Vibe Trading 预设，不会修改其他预设或全局 Connectors。
