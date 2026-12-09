# @local/dsh-notes

DeepSeek Harness 的便签插件：记录每天要做的工作，标记完成，设置截止日期和子任务，到期前 3 天每天在应用内提醒；支持置顶和实时天气。

- 页面：左侧导航的「便签」入口，打开主区域整页。
- 视图：默认是**本周**，列出周一到周日里有记录的那几天，按天分组；点日历里的某一天可以只看那天，标题旁有「看整周」返回。
- 置顶：置顶的便签常驻中间栏顶部，不随日期、视图、搜索变化；最多 5 条，完成后仍保留到取消置顶。
- 报告：顶栏「报告」可生成周报（周一到周五）、月报（自然月）、年报（自然年），文本可复制或下载为 .md。
- 天气：左栏日历上方的实时天气卡片，每 15 分钟自动更新；优先用 wttr.in，不可用时改用 Open-Meteo；点城市名可搜索切换城市或使用当前位置。
- 数据：保存在 DSH 的 KV 存储里（`$DSH_HOME/storages`），全局一份，跨浏览器共享。
- Agent 工具：`notes`（list / add / update / complete / reopen / pin / unpin / delete）。

## 开发

```sh
node --test test/host.test.mjs     # Host 侧逻辑
node --test test/weather.test.mjs  # 天气服务（用假的请求，不联网）
node --test test/client.test.mjs   # Client 侧逻辑（极简 React 替身，不验证样式）
node --test test/report.test.mjs  # 报告生成（纯函数）
```

## 目录

| 文件 | 作用 |
|---|---|
| `index.js` | Host 侧：存储、HTTP 路由、Agent 工具 |
| `weather.js` | Host 侧：向 wttr.in 取天气并缓存，失败时改用 Open-Meteo；城市搜索 |
| `report.js` | Host 与页面共用：把一段时间的便签整理成周报 / 月报 / 年报 |
| `client.js` | Client 侧：整页、侧栏入口、提醒浮层、置顶区、天气卡片 |
| `cordis.patch.yml` | 插件行 |
| `locale/*.json` | 插件标题和说明 |
| `icon.svg` | 插件图标 |
