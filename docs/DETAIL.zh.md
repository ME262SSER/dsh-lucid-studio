# DSH Lucid Studio (`dsh-lucid-studio`)

适用于 **DeepSeek Harness Desktop** 的标准 Cordis 外部扩展包（`dsh.bundle`），以**极简全画布直出风**呈现动态视频或静态图片背景，无需修改官方 `app.asar`。

> [!IMPORTANT]
> **强烈建议开启夜间 / 深色模式（Dark Mode）使用**：当前版本（v1.0.0）的**浅色模式（Light Mode）**适配不佳（DeepSeek Harness 端尤为明显），请优先切换为夜间 / 深色模式以获得最佳观感与对比度。

## 核心特性

- **可视化壁纸库画廊**：在 **设置 → DSH Lucid Studio** 中支持拖拽或一次多选导入多个视频/图片，16:9 缩略图画廊点击即刻切换，并支持切换下一张、随机换一张及删除库内副本。
- **视频播放与声音控制**：支持 `0.25x` – `2.00x` 倍速调节、一键定格当前画面，以及静音开关与背景音量调节（对自带音轨的视频有效）。
- **实时画面调色与构图**：支持调节亮度、对比度、饱和度，以及水平/垂直焦点（`X / Y`）与画面缩放，方便微调主体构图或适配竖图。
- **启动 / 定时自动轮播**：可在设置中开启「启动时自动切换」或「每隔 5 / 15 / 30 / 60 分钟自动轮播」（支持顺序与随机模式）。
- **液态玻璃光学质感（Liquid Glass）**：静态左侧栏与底部输入框支持 Chromium 原生 SVG 边缘折射（`feDisplacementMap`，默认强度 `14`、镜面高光 `0.72`）、斜向镜面高光与双层亮棱边；滚动聊天卡片保持无模糊清晰呈现。
- **左下角状态卡 + 快捷控制台**：在左侧栏底部账号上方显示上下文占比、可拖动自动压缩阈值滑块、一键压缩、解码速率与实时余额，支持收起为单行胶囊，点击表盘图标弹出液态玻璃快捷控制台。
- **4 视图 Token 与费用监控台**：提供「总览」「调用明细」「工具与耗时」「全部会话」四个视图，支持今日 / 近 7 天 / 近 30 天 / 全部时间筛选与 **人民币（`¥`）/ 美元（`$`）** 切换。
- **设置面板实时预览**：拖动任意滑块可在半透明设置遮罩后方实时看到背景与界面变化，无需重启应用。

## 安装方式

```bash
dsh plugin --profile desktop add file:/path/to/dsh-lucid-studio
```

安装完成后重启 DeepSeek Harness Desktop，打开 **设置 → DSH Lucid Studio** 导入或管理壁纸即可生效。

## 支持格式

- **视频**：`.mp4`、`.webm`、`.mov`、`.m4v`（本地回环 HTTP `206` 字节范围流式加载）
- **图片**：`.png`、`.jpg`、`.jpeg`、`.webp`、`.gif`、`.avif`

## 致谢与免责声明

- 上下文状态卡与 4 视图监控台交互设计参考/改编自 **[hongyanmo/agy-beautify](https://github.com/hongyanmo/agy-beautify)**（MIT License，`Copyright (c) 2026 Kaora (hongyanmo)`），详见 `THIRD_PARTY_NOTICES.md`。
- 本项目为非官方社区插件，与 DeepSeek 及 Google / Antigravity 无官方关联，不含任何第三方受版权保护的壁纸视频或官方品牌商标素材。
