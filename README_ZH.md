<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong> · <a href="docs/README.md">文档索引</a> · <a href="https://github.com/ccch1mneyyy/dsh-TUI/releases">下载安装</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/hero-zh-dark.webp">
    <img src="docs/assets/readme/hero-zh-light.webp" alt="dsh-TUI：让 DeepSeek Harness 在终端里更好用" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@deepseek-harness-tui/dsh-tui"><img alt="npm" src="https://img.shields.io/npm/v/@deepseek-harness-tui/dsh-tui?style=flat-square&color=4b6fff&labelColor=263146"></a>
  <a href="https://github.com/ccch1mneyyy/dsh-TUI/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ccch1mneyyy/dsh-TUI/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-4b6fff?style=flat-square&labelColor=263146"></a>
  <a href="https://github.com/ccch1mneyyy/dsh-TUI/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ccch1mneyyy/dsh-TUI?style=flat-square&color=4b6fff&labelColor=263146"></a>
  <a href="https://www.npmjs.com/package/@deepseek-harness-tui/dsh-tui"><img alt="npm downloads" src="https://img.shields.io/npm/dm/@deepseek-harness-tui/dsh-tui?style=flat-square&color=4b6fff&labelColor=263146"></a>
  <img alt="官方收录" src="https://img.shields.io/badge/DeepSeek%20Harness%20官方公众号-收录-4b6fff?style=flat-square&labelColor=263146">
</p>

## 快速开始

- **Windows 一键安装（x64）**：从 [Releases](https://github.com/ccch1mneyyy/dsh-TUI/releases) 下载 `dsh-tui-setup-win-x64.exe` 双击运行——免管理员、全离线，内置 Node 与 DSH。
- **命令行安装**（Node `^24.22.3 || >=26.13.1`，pnpm ≥10）：下方 npm 发布版最高支持 DSH `0.3.0-rc.2`。使用 `0.3.0-rc.5` 请从本分支源码构建。

```sh
npm install -g @deepseek-ai/dsh@0.3.0-rc.2 @deepseek-harness-tui/dsh-tui@0.21.3
dsh-tui   # 或短别名 dst
```

启动后通过 `/auth`、`/provider` 登录账号（或配置 `DEEPSEEK_API_KEY`），有更新时输入 `/update` 一键对齐整套版本。详见 [安装与快速开始](docs/getting-started.md)。

如果安装由外部工具维护，可将 `DSH_TUI_UPDATE_MANAGED_BY` 设为更新说明。`/update` 和 `dsh-tui update` 会显示这段说明，同时停用后台更新检查。启动器与配置目录中的同版本补丁不一致时，启动也会显示这段说明，两份文件保持原样。

> **Windows 安全提示**：Windows 默认 profile 策略为 `danger-full-access` 且免审批，操作敏感凭证或不可信仓库前请先收紧权限。详见 [权限与安全边界](docs/architecture.md#权限与安全边界)。

<br>

<h3 align="center">分屏工作台、分栏 Diff 与 Agent Teams</h3>

<p align="center">流式思考、双栏代码对比、<code>Ctrl+B</code> 可调宽侧栏（9 个内置面板，开启 DSH timeline 插件后另有任务时间线）、时间轴跳转、分段上下文条与实时 TPS 仪表，全部原生渲染在终端里。</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-workspace-zh-dark.webp">
    <img src="docs/assets/readme/f-workspace-zh-light.webp" alt="dsh-TUI 实机渲染分屏工作台：像素鲸鱼、流式思考、分栏 Diff、Agent Team 侧栏与状态栏" width="100%">
  </picture>
</p>

<br>

<h3 align="center">一套终端界面，连接多种编程内核</h3>

<p align="center"><code>/kernel</code> 随时切换 <strong>DSH</strong>、<strong>Claude</strong> 与 <strong>Codex</strong>，自带专属品牌主题与像素陪伴；<code>dsh-tui migrate</code> 只读无损导入多代理历史会话。</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-kernels-zh-dark.webp">
    <img src="docs/assets/readme/f-kernels-zh-light.webp" alt="dsh-TUI 三大内核实机渲染：DeepSeek 雾蓝、Claude 陶土橙、Codex 薰衣草紫与启动落地页" width="100%">
  </picture>
</p>

ACP agent 也共用这套界面：`acp-agy`、`acp-opencode`、`acp-gemini`、`acp-qwen`、`acp-pi`。先安装对应 CLI，再通过 `/kernel` 或 `dsh-tui --backend <id>` 选择；具体功能取决于 agent 声明的能力，Pi 使用社区 `pi-acp` 桥接。见 [ACP 架构与限制](docs/agent-backend-design.md#acp)。

agy 已打开会话中的 `/login` 可列出声明的登录方法，并通过主机凭据库保存 Gemini Key。无界面主机可用 `openAgyAuthentication` 在打开聊天会话前认证。首次 TUI 启动登录、Google 登录链接传往远程设备仍有边界，见 [Antigravity 登录](docs/agent-backend-design.md#antigravity-登录与主机入口)。

<br>

<h3 align="center">两族六套主题：雾蓝与樱</h3>

<p align="center"><code>/theme</code> 打开带实时预览的选择器。两族各有浅色、深色和 16 色 ANSI 回退，<code>auto</code> 跟随终端背景；在 <code>~/.dsh-tui/themes/</code> 放 JSON 文件即可自定义。</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-themes-zh-dark.webp">
    <img src="docs/assets/readme/f-themes-zh-light.webp" alt="dsh-TUI 樱族主题示意：后面是 pink-day，前面是 pink-night" width="100%">
  </picture>
</p>

<p align="center">
  <sub>详见：<a href="docs/claude-backend.md">Claude 后端</a> · <a href="docs/codex-backend.md">Codex 原生后端</a> · <a href="docs/migrate.md">会话迁移</a> · <a href="docs/agent-teams-design.md">Agent Teams</a> · <a href="docs/themes.md">主题系统</a></sub>
</p>

<br>

## 常用入口

| 入口 | 作用 |
| --- | --- |
| `dsh-tui` / `dst` · `dst -p "任务"` | 启动 TUI · 无界面自动化 CLI（[自动化 CLI](docs/cli.md)） |
| `dsh-tui update` · `doctor` · `safe` | 一键对齐版本 · 环境体检 · 只读诊断与救援 profile |
| `dsh-tui migrate [agent]` | 只读导入 Claude Code / Codex / OMP / zcode / Grok Build 对话 |
| `/model` `/kernel` `/resume` `/team` `/settings` | 模型与推理强度 · 切内核 · 统一会话管理 · Agent Teams · 设置 |
| `/copy` · `/copy N` | 复制最近一条助手回复，或从最近一条起倒数第 N 条，默认 1 |
| `Ctrl+B` · `Ctrl+O` · `Ctrl+R` · `Esc×2` · `?` | 侧栏面板 · 展开详情 · 项目历史搜索 · 时间回溯 · 全部快捷键 |

`/copy` 每轮最多计一条文本回复。回复正在输出时，`/copy` 会提示稍后重试。此时可用 `/copy 2` 复制前一条回复。

在线 ZIP 安装器面向当前 DSH 版本，并让 npm 校验 DSH 和 TUI 两个包的引擎要求。在 Windows 上，安装器会分别检查 `npm.cmd` 所在目录和全局命令目录中的 `node.exe`。哪个目录没有该文件，就用 PowerShell 解析到的 `node` 检查版本。

npm 版和便携版运行 `dsh-tui update --help` 时只显示帮助，不初始化运行环境或删除备份。`--` 之前的帮助选项优先于未知参数。其他无效参数返回退出码 2，不打印参数值。

便携版请在终端界面里输入 `/update`。直接运行 `dsh-tui update` 会显示这条指引并返回退出码 2，外部托管安装则显示维护方说明并返回退出码 1。两种情况都不会启动对话。npm 版仍支持命令行更新。

切换界面语言时，`/model` 的缓存补全项和已打开的选择器会更新 DSH 的模型标记，无需重新请求路由。每次打开选择器仍会刷新目录。标记以单行显示，缺少当前语言的译文时回退到英文。

完整命令、Mermaid / LaTeX / Kitty 与 Sixel 图像渲染（无图形协议时对话缩略图自动回退为彩色半块字符）、通知与鼠标交互见 [交互与命令](docs/interaction.md) · [使用说明](docs/user-guide.md)。

在 `/resume` 会话管理页的当前后端标签中，如果终端太窄，无法显示工作区侧栏，按 **←** 或点击 **工作区** 展开列表。用 **↑↓** 移动，按 **Enter** 或 **→** 查看所选工作区的会话。按 **m** 打开可用的工作区操作菜单，按 **Esc** 返回原列表并保留搜索内容。Windows 上的 Orca 使用 VT 输入，避免把方向键拆成多个按键。

## 插件生态

在 TUI 内直接安装与管理扩展（社区目录 [dsh-tui-ecosystem](https://github.com/dsh-tui-ecosystem)，开发见 [插件速览](docs/plugins.md) 与 [准入与开发指南](tui-profile/docs/plugin-admission-and-development.md)）：

```sh
/plugin install /path/to/repo
/plugin install https://github.com/exam/ple.git
/plugin install @scope/package@1.2.3
```

## 文档导航

| 主题 | 文档 |
| --- | --- |
| 上手与环境 | [安装与快速开始](docs/getting-started.md) · [VS Code](docs/vscode.md) · [会话迁移](docs/migrate.md) |
| 使用与定制 | [使用说明](docs/user-guide.md) · [交互与命令](docs/interaction.md) · [配置参考](docs/configuration.md) · [主题系统](docs/themes.md) |
| 多内核与 CLI | [Claude 后端](docs/claude-backend.md) · [Codex 后端](docs/codex-backend.md) · [自动化 CLI](docs/cli.md) |
| 架构与参与 | [架构与限制](docs/architecture.md) · [贡献指南](docs/contributing.md) · [路线图](docs/roadmap.md) · [全量文档索引](docs/README.md) |

## 官方收录

**DeepSeek Harness 官方负责人**推荐的首个社区插件，获官方公众号推文收录、入选 [dshfind](https://dshfind.com/ccch1mneyyy/dsh-TUI) 插件目录，并登上 [GitHub Trending](https://trendshift.io/repositories/146168) 日榜 #7（TypeScript）。

<div align="center">
  <table>
    <tr>
      <td align="center" valign="middle" width="50%">
        <img src="screenshots/wechat-official.png" alt="DeepSeek Harness 官方公众号推文收录 dsh-TUI" width="440">
      </td>
      <td align="center" valign="middle" width="50%">
        <a href="https://dshfind.com/ccch1mneyyy/dsh-TUI"><img src="https://dshfind.com/api/card/ccch1mneyyy/dsh-TUI?lang=zh" alt="dsh-TUI on dshfind" width="380"></a>
        <br><br>
        <a href="https://trendshift.io/repositories/146168" title="GitHub Trending 日榜 #7 · TypeScript"><img alt="Trendshift" src="https://trendshift.io/api/badge/trendshift/repositories/146168/daily?language=TypeScript"></a>
      </td>
    </tr>
  </table>
</div>

## 社区与致谢

- 欢迎加入生态组织 [dsh-tui-ecosystem](https://github.com/dsh-tui-ecosystem) 与交流群（参与前请阅 [行为准则](CODE_OF_CONDUCT.md)）；周边项目见 [友情链接](docs/links.md)。
- 像素鲸鱼 22 帧手绘原图与闲置动画移植自 [@lhh010](https://github.com/lhh010) 的 **[dsh-ui-whale](https://github.com/lhh010/dsh-ui-whale)**（BSD-3-Clause），感谢作者与灵感 🐋💜

| 微信交流 4 群（7 天更新，失效请走 QQ 群） | QQ 交流群（572549239） |
| :---: | :---: |
| <img src="screenshots/wechat-group.jpg" alt="dsh-TUI 社区交流 4 群微信群二维码" width="170"> | <img src="screenshots/qq-group.png" alt="dsh-TUI 社区交流群 QQ 群二维码" width="170"> |

## 维护团队与贡献者

<table>
  <tbody>
    <tr>
      <td align="center" width="150"><a href="https://github.com/ccch1mneyyy"><img src="https://github.com/ccch1mneyyy.png?size=160" width="84" height="84" alt="ccch1mneyyy"></a><br><a href="https://github.com/ccch1mneyyy"><b>ccch1mneyyy</b></a><br><sub>核心开发与维护</sub></td>
      <td align="center" width="150"><a href="https://github.com/CikeSeven"><img src="https://github.com/CikeSeven.png?size=160" width="84" height="84" alt="CikeSeven"></a><br><a href="https://github.com/CikeSeven"><b>CikeSeven / 柒月</b></a><br><sub>性能与稳定性</sub></td>
      <td align="center" width="150"><a href="https://github.com/T-Auto"><img src="https://github.com/T-Auto.png?size=160" width="84" height="84" alt="T-Auto"></a><br><a href="https://github.com/T-Auto"><b>T-Auto / 风雪</b></a><br><sub>架构与生态适配</sub></td>
      <td align="center" width="150"><a href="https://github.com/AdamPlatin123"><img src="https://github.com/AdamPlatin123.png?size=160" width="84" height="84" alt="AdamPlatin123"></a><br><a href="https://github.com/AdamPlatin123"><b>AdamPlatin123</b></a><br><sub>安全与交互体验</sub></td>
      <td align="center" width="150"><a href="https://github.com/Nagi-ovo"><img src="https://github.com/Nagi-ovo.png?size=160" width="84" height="84" alt="Nagi-ovo"></a><br><a href="https://github.com/Nagi-ovo"><b>Nagi-ovo</b></a><br><sub>测试基建与终端渲染</sub></td>
    </tr>
  </tbody>
</table>

<sub>※ 排名不分先后</sub>

[![Contributors](https://contrib.rocks/image?repo=ccch1mneyyy/dsh-TUI)](https://github.com/ccch1mneyyy/dsh-TUI)

<!-- star-history:start -->
[![Star History](https://raw.githubusercontent.com/ccch1mneyyy/dsh-TUI/bot-star-history/assets/star-history/star-history.png)](https://star-history.com/#ccch1mneyyy/dsh-TUI&Date)
<!-- star-history:end -->

## License

[MIT](LICENSE)
