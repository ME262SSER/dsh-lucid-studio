# DSH Lucid Studio (`dsh-lucid-studio`)

简体中文 | [English](./README.en.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Sister Project: agy-lucid-studio](https://img.shields.io/badge/Sister%20Project-agy--lucid--studio-0ea5e9)](https://github.com/ME262SSER/agy-lucid-studio)

极简全画布动态视频 / 静态图片壁纸扩展包（`dsh.bundle`），适用于 **DeepSeek Harness Desktop**。融合 **Liquid Glass SVG 液态玻璃折射**、**左下角上下文 / 速率 / 余额状态卡** 与 **4 视图 Token 与费用监控台**，无需修改官方 `app.asar`。

> 姊妹项目：如果你同时使用 **Google Antigravity 2.x**，欢迎查看视觉与交互 100% 对齐、共用本地壁纸库的 **[agy-lucid-studio](https://github.com/ME262SSER/agy-lucid-studio)**。

> [!IMPORTANT]
> **强烈建议开启夜间 / 深色模式（Dark Mode）使用**：当前版本（v1.0.0）的**浅色模式（Light Mode）**适配不佳（DeepSeek Harness 端尤为明显），容易出现观感与对比度问题。请优先在 DeepSeek Harness 设置中切换为**夜间 / 深色模式**使用。

---

## 核心特性

- **零修改外部扩展包（`dsh.bundle`）**：基于标准 Cordis 外部插件规范运行，官方 `app.asar` 与安装包完全不受影响。
- **可视化壁纸库与 HTTP 206 流式播放**：拖拽或一次多选导入壁纸至 `$DSH_HOME/dsh-lucid-studio/media`（默认 `~/.dsh/dsh-lucid-studio/media`），支持 16:9 缩略图画廊、下一张/随机切换、一键删除及本地回环 HTTP `206 Partial Content` 字节范围流式加载。
- **Liquid Glass SVG 液态玻璃光学质感**：静态侧栏、底部输入框与状态卡配备 Chromium 原生 SVG `feDisplacementMap` 边缘折射、斜向反光与镜面棱边；滚动消息流、代码块与终端保持零模糊清晰呈现，针对夜间 / 深色模式深度调校（当前版本浅色模式尚不完善，建议开启深色模式）。
- **播放、调色、构图与自动轮播**：支持 `0.25x` – `2.00x` 倍速、定格画面、静音与音量调节，亮度 / 对比度 / 饱和度、焦点（`posX` / `posY`）与缩放（`mediaScale`），以及启动 / 定时自动轮播（顺序或随机）。
- **左下角状态卡 + 快捷控制台**：嵌入左侧栏底部账号上方，实时显示上下文占比、可拖动自动压缩阈值滑块、一键压缩、自动压缩开关、解码速率与余额；支持收起为单行胶囊，点击表盘按钮弹出液态玻璃快捷控制台。
- **4 视图 Token 与费用监控台**：包含「总览」「调用明细」「工具与耗时」「全部会话」四个视图，支持今日 / 近 7 天 / 近 30 天 / 全部时间筛选与 **人民币（`¥`）/ 美元（`$`）** 切换；数据来自本地只读会话日志。
- **设置面板实时预览**：拖动滑块时可在半透明设置遮罩后方实时观察背景与玻璃质感变化。

---

## 效果预览

> 演示壁纸仅用于界面效果展示，本仓库不包含任何第三方受版权保护的壁纸视频素材。

### 动态效果演示（雪林壁纸 + 液态玻璃侧栏 + 状态卡展开 / 收起）
![Live Demo](./docs/assets/preview-demo.webp)

### 1. 主界面（海上日落动态壁纸 + 液态玻璃输入框）
![Main UI - Ocean Sunset](./docs/assets/preview-home-sunset.jpg)

### 2. 主界面（太空海浪 + SVG 液态玻璃边缘折射）
![Main UI - Space Waves Liquid Glass Refraction](./docs/assets/preview-home-space.jpg)

### 3. 4 视图 Token 与费用监控台
![Monitor Dashboard](./docs/assets/preview-monitor.jpg)

### 4. 设置页壁纸画廊与半透明实时预览
![Settings Live Preview](./docs/assets/preview-settings.jpg)

---

## 安装与使用

### 1. 克隆到本地

```bash
git clone https://github.com/ME262SSER/dsh-lucid-studio.git
```

### 2. 作为本地 Bundle 安装到 DeepSeek Harness Desktop

```bash
dsh plugin --profile desktop add file:/path/to/dsh-lucid-studio
```

> Windows PowerShell 示例：
> ```powershell
> dsh plugin --profile desktop add file:C:/path/to/dsh-lucid-studio
> ```

### 3. 重启并导入壁纸

重启 DeepSeek Harness Desktop 后，打开 **设置 → DSH Lucid Studio** 拖入或选择你的本地视频 / 图片即可生效。

### 支持格式

- **视频**：`.mp4`、`.webm`、`.mov`、`.m4v`
- **图片**：`.png`、`.jpg`、`.jpeg`、`.webp`、`.gif`、`.avif`

---

## 配置项一览

所有设置可在 **设置 → DSH Lucid Studio** 中可视化修改，持久化保存至 `$DSH_HOME/dsh-lucid-studio/settings.json`（默认 `~/.dsh/dsh-lucid-studio/settings.json`），也可通过 Cordis `config:` 指定初始默认值：

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 是否启用动态背景主题 |
| `mediaPath` | `""` | 当前激活的壁纸文件绝对路径 |
| `dimOpacity` | `0.18` | 画布背景压暗遮罩透明度（`0.00` – `0.85`） |
| `cardOpacity` | `0.20` | AI 回复与步骤卡片不透明度（`0.04` – `0.90`） |
| `bubbleOpacity` | `0.24` | 用户消息气泡不透明度（`0.04` – `0.92`） |
| `sidebarOpacity` | `0.20` | 左侧栏磨砂不透明度（`0.04` – `0.92`） |
| `composerOpacity` | `0.22` | 底部输入框磨砂不透明度（`0.04` – `0.92`） |
| `blurPx` | `8` | 磨砂模糊半径（`0` – `32` px） |
| `borderRadiusPx` | `20` | 悬浮圆角大小（`8` – `28` px） |
| `pauseOnModal` | `false` | 打开弹窗时暂停背景视频 |
| `playbackRate` | `1.0` | 视频播放倍速（`0.25` – `2.00`） |
| `videoPaused` | `false` | 定格 / 暂停背景视频 |
| `muted` | `true` | 静音播放 |
| `volume` | `0.30` | 背景视频音量（`0.00` – `1.00`） |
| `brightness` | `1.00` | 画面亮度（`0.30` – `1.80`） |
| `contrast` | `1.00` | 画面对比度（`0.50` – `1.80`） |
| `saturate` | `1.00` | 画面饱和度（`0.00` – `2.00`） |
| `posX` | `50` | 水平焦点百分比（`0` – `100`） |
| `posY` | `50` | 垂直焦点百分比（`0` – `100`） |
| `mediaScale` | `1.00` | 画面缩放倍率（`1.00` – `2.00`） |
| `rotateOnStartup` | `false` | 启动时自动切换壁纸 |
| `rotateIntervalMin` | `0` | 定时轮播间隔分钟数（`0` 关闭，最大 `240`） |
| `rotateOrder` | `"sequential"` | 轮播顺序（`"sequential"` / `"random"`） |
| `liquidGlass` | `true` | 是否启用 SVG 边缘折射与镜面高光 |
| `refractionStrength` | `14` | 液态边缘折射强度（`0` – `40`） |
| `specularIntensity` | `0.72` | 镜面棱边高光强度（`0.00` – `1.00`） |
| `dockEnabled` | `true` | 是否显示左下角状态卡 |
| `dockCollapsed` | `false` | 左下角状态卡是否折叠为单行胶囊 |
| `autoCompactEnabled` | `false` | 是否启用自动触发上下文压缩 |
| `autoCompactThreshold` | `80` | 自动压缩触发阈值百分比（`40` – `95`） |
| `monitorEnabled` | `true` | 是否显示左侧栏「监控台」入口 |
| `monitorCurrency` | `"cny"` | 监控台默认币种（`"cny"` / `"usd"`） |

---

## 致谢与开源来源

左下角上下文状态卡与 4 视图监控台的交互与视觉设计参考 / 改编自开源项目 **[hongyanmo/agy-beautify](https://github.com/hongyanmo/agy-beautify)**（MIT License，`Copyright (c) 2026 Kaora (hongyanmo)`）。

完整溯源说明与原版 MIT 许可全文见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

---

## 免责声明

- **本项目为非官方社区插件，与 DeepSeek 及 Google / Antigravity 无官方关联。**
- 本插件以标准 Cordis 外部扩展包（`dsh.bundle`）形式运行，不修改官方 `app.asar` 文件。
- 本仓库**不包含**任何第三方受版权保护的壁纸视频或官方品牌商标素材；用户需自行导入合法获得的本地媒体文件。

---

## 许可证

本项目基于 [MIT License](./LICENSE) 开源。
