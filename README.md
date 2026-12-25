<p align="center">
  <strong>English</strong> · <a href="README_ZH.md">简体中文</a> · <a href="docs/README.md">Docs</a> · <a href="https://github.com/ccch1mneyyy/dsh-TUI/releases">Releases</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/hero-en-dark.webp">
    <img src="docs/assets/readme/hero-en-light.webp" alt="dsh-TUI: A craft terminal UI for DeepSeek Harness" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@deepseek-harness-tui/dsh-tui"><img alt="npm" src="https://img.shields.io/npm/v/@deepseek-harness-tui/dsh-tui?style=flat-square&color=4b6fff&labelColor=263146"></a>
  <a href="https://github.com/ccch1mneyyy/dsh-TUI/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ccch1mneyyy/dsh-TUI/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-4b6fff?style=flat-square&labelColor=263146"></a>
  <a href="https://github.com/ccch1mneyyy/dsh-TUI/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ccch1mneyyy/dsh-TUI?style=flat-square&color=4b6fff&labelColor=263146"></a>
  <a href="https://www.npmjs.com/package/@deepseek-harness-tui/dsh-tui"><img alt="npm downloads" src="https://img.shields.io/npm/dm/@deepseek-harness-tui/dsh-tui?style=flat-square&color=4b6fff&labelColor=263146"></a>
</p>

## Quick Start

- **Windows one-click installer (x64)**: download `dsh-tui-setup-win-x64.exe` from [Releases](https://github.com/ccch1mneyyy/dsh-TUI/releases) — per-user, no admin, fully offline, with Node and DSH bundled.
- **CLI install** (Node `^24.22.3 || >=26.13.1`, pnpm ≥10): the npm release below supports DSH through `0.3.0-rc.2`. Build this branch from source for `0.3.0-rc.5`.

```sh
npm install -g @deepseek-ai/dsh@0.3.0-rc.2 @deepseek-harness-tui/dsh-tui@0.21.3
dsh-tui   # or short alias: dst
```

Sign in via `/auth` or `/provider` (or set `DEEPSEEK_API_KEY`), and run `/update` anytime for a one-shot aligned upgrade. Full setup and troubleshooting: [Getting started](docs/getting-started.en.md).

For externally managed installations, set `DSH_TUI_UPDATE_MANAGED_BY` to the update instructions users should see when they run `/update` or `dsh-tui update`. This also disables background update checks. If same-version launcher and profile patches differ, startup shows these instructions and leaves both copies untouched.

> **Windows security note**: the default Windows profile runs with `danger-full-access` and `never` approval. Tighten it before launching near sensitive credentials or untrusted repos — see [Permissions and security boundary](docs/architecture.en.md#permissions-and-security-boundary).

<br>

<h3 align="center">Split Workspace, Side-by-Side Diffs &amp; Agent Teams</h3>

<p align="center">Streaming thinking, split diff cards, a resizable <code>Ctrl+B</code> side panel (9 built-in panels, plus a task timeline with the DSH timeline plugin), clickable timeline rail, segmented context bar, and live TPS gauge — rendered natively in your terminal.</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-workspace-en-dark.webp">
    <img src="docs/assets/readme/f-workspace-en-light.webp" alt="Real dsh-TUI split workspace render: pixel whale header, streaming thinking, split diff card, Agent Team side panel, and status bar" width="100%">
  </picture>
</p>

<br>

<h3 align="center">One Terminal UI, Multiple Coding Kernels</h3>

<p align="center">Switch seamlessly between <strong>DSH</strong>, <strong>Claude</strong>, and <strong>Codex</strong> via <code>/kernel</code> with native brand themes &amp; companions; import existing histories read-only with <code>dsh-tui migrate</code>.</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-kernels-en-dark.webp">
    <img src="docs/assets/readme/f-kernels-en-light.webp" alt="Real dsh-TUI renders across three kernels: DeepSeek Mist Blue, Claude Terracotta, Codex Lavender, and Launchpad" width="100%">
  </picture>
</p>

ACP agents also use the shared UI: `acp-agy`, `acp-opencode`, `acp-gemini`, `acp-qwen`, and `acp-pi`. Install the corresponding CLI first, then choose it with `/kernel` or `dsh-tui --backend <id>`. Available features depend on the agent's advertised capabilities; Pi uses the community `pi-acp` bridge. See [ACP architecture and limits](docs/agent-backend-design.en.md).

For agy, an open session's `/login` offers advertised methods and saves Gemini keys through the host credential store. Headless hosts can authenticate before opening a conversation with `openAgyAuthentication`. First-start TUI login and delivery of Google sign-in links to remote devices still have the limits described in [Antigravity login](docs/agent-backend-design.en.md#antigravity-login-and-the-host-entry).

<br>

<h3 align="center">Two Theme Families: Mist Blue &amp; Sakura Pink</h3>

<p align="center"><code>/theme</code> opens a picker with a live preview. Each family ships a light, a dark, and a 16-color ANSI theme; <code>auto</code> follows your terminal background, and JSON files under <code>~/.dsh-tui/themes/</code> add your own.</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-themes-en-dark.webp">
    <img src="docs/assets/readme/f-themes-en-light.webp" alt="The dsh-TUI Sakura Pink family, illustrated: pink-day behind, pink-night in front" width="100%">
  </picture>
</p>

<p align="center">
  <sub>Guides: <a href="docs/claude-backend.en.md">Claude backend</a> · <a href="docs/codex-backend.en.md">Codex backend</a> · <a href="docs/migrate.en.md">Session migration</a> · <a href="docs/agent-teams-design.md">Agent Teams</a> · <a href="docs/themes.en.md">Themes</a></sub>
</p>

<br>

## Quick Reference

| Entry | Purpose |
| --- | --- |
| `dsh-tui` / `dst` · `dst -p "task"` | Launch TUI · headless automation CLI ([Automation CLI](docs/cli.en.md)) |
| `dsh-tui update` · `doctor` · `safe` | One-shot aligned upgrade · pre-flight checks · diagnostics & rescue |
| `dsh-tui migrate [agent]` | Read-only import from Claude Code, Codex, OMP, zcode, or Grok Build |
| `/model` `/kernel` `/resume` `/team` `/settings` | Model & effort · switch kernel · session manager · Agent Teams · settings |
| `/copy` · `/copy N` | Copy the latest assistant reply or count back N replies, starting at 1 |
| `Ctrl+B` · `Ctrl+O` · `Ctrl+R` · `Esc×2` · `?` | Side panel · toggle details · project history search · rewind · all shortcuts |

`/copy` counts at most one text reply per turn. While a reply is streaming, `/copy` asks you to try again later. Use `/copy 2` to copy the preceding reply.

The online ZIP installer targets the current DSH release and asks npm to enforce the engine requirements of DSH and the TUI. On Windows, it checks for `node.exe` beside `npm.cmd` and in the global command directory. For each missing executable, it checks the `node` command resolved by PowerShell.

Both launchers handle `dsh-tui update --help` before preparing the runtime or removing a backup. Help before `--` takes precedence over unknown arguments. Other invalid arguments exit with code 2 without printing their values.

For portable builds, run `/update` inside the TUI. A bare `dsh-tui update` prints this guidance and exits with code 2, or shows the configured manager instructions and exits with code 1. It never starts a chat. The npm launcher still supports command-line updates.

Changing the UI language updates DSH badges in cached `/model` completions and the open picker without fetching routes again. Opening the picker refreshes the catalog. Badges appear on one line and fall back to English when a translation is missing.

Full commands, Mermaid / LaTeX / Kitty & Sixel images (with colored half-block transcript thumbnails when graphics are unavailable), notifications, and mouse controls: [Interaction and commands](docs/interaction.en.md) · [User guide](docs/user-guide.en.md).

On the current backend tab in the `/resume` session manager, if the workspace sidebar does not fit, press **←** or click **Workspaces** to open the picker. Move with **↑↓** and press **Enter** or **→** to see the workspace's conversations. Press **m** for available workspace actions. **Esc** returns to the previous list and keeps the search. On Windows, Orca uses VT input to keep arrow keys intact.

## Plugin Ecosystem

Install and manage extensions directly inside the TUI (community directory at [dsh-tui-ecosystem](https://github.com/dsh-tui-ecosystem); guides at [Plugin overview](docs/plugins.en.md) and [Admission & development](tui-profile/docs/plugin-admission-and-development.md)):

```sh
/plugin install /path/to/repo
/plugin install https://github.com/exam/ple.git
/plugin install @scope/package@1.2.3
```

## Documentation

| Topic | Guides |
| --- | --- |
| Get started | [Getting started](docs/getting-started.en.md) · [VS Code](docs/vscode.en.md) · [Session migration](docs/migrate.en.md) |
| Use & customize | [User guide](docs/user-guide.en.md) · [Keys and commands](docs/interaction.en.md) · [Configuration](docs/configuration.en.md) · [Themes](docs/themes.en.md) |
| Backends & CLI | [Claude backend](docs/claude-backend.en.md) · [Codex backend](docs/codex-backend.en.md) · [Automation CLI](docs/cli.en.md) |
| Internals & contribute | [Architecture](docs/architecture.en.md) · [Contributing](docs/contributing.en.md) · [Roadmap](docs/roadmap.en.md) · [All docs (bilingual)](docs/README.md) |

## Featured & Listed

First community plugin recommended by the **official lead of DeepSeek Harness**, featured on the **official WeChat account**, listed on [dshfind](https://dshfind.com/en/plugins/ccch1mneyyy/dsh-TUI), and ranked **#7 on [GitHub Trending](https://trendshift.io/repositories/146168) daily** (TypeScript).

<div align="center">
  <table>
    <tr>
      <td align="center" valign="middle" width="50%">
        <img src="screenshots/wechat-official.png" alt="dsh-TUI featured by the DeepSeek Harness official WeChat account" width="440">
      </td>
      <td align="center" valign="middle" width="50%">
        <a href="https://dshfind.com/en/plugins/ccch1mneyyy/dsh-TUI"><img src="https://dshfind.com/api/card/ccch1mneyyy/dsh-TUI?lang=en" alt="dsh-TUI on dshfind" width="380"></a>
        <br><br>
        <a href="https://trendshift.io/repositories/146168" title="GitHub Trending Daily #7 · TypeScript"><img alt="Trendshift" src="https://trendshift.io/api/badge/trendshift/repositories/146168/daily?language=TypeScript"></a>
      </td>
    </tr>
  </table>
</div>

## Community & Acknowledgments

- Join [dsh-tui-ecosystem](https://github.com/dsh-tui-ecosystem) and our Chinese-language chat groups (please read the [Code of Conduct](CODE_OF_CONDUCT.en.md)); companion projects live on [Friends' Links](docs/links.md).
- The pixel whale's 22 hand-drawn frames and idle behaviors are ported from **[dsh-ui-whale](https://github.com/lhh010/dsh-ui-whale)** by [@lhh010](https://github.com/lhh010) (BSD-3-Clause). Thank you for the art and inspiration 🐋💜

| WeChat group 4 (refreshes every ~7 days) | QQ group (572549239) |
| :---: | :---: |
| <img src="screenshots/wechat-group.jpg" alt="dsh-TUI community WeChat group 4 QR code" width="170"> | <img src="screenshots/qq-group.png" alt="dsh-TUI community QQ group QR code" width="170"> |

## Maintainers & Contributors

<table>
  <tbody>
    <tr>
      <td align="center" width="150"><a href="https://github.com/ccch1mneyyy"><img src="https://github.com/ccch1mneyyy.png?size=160" width="84" height="84" alt="ccch1mneyyy"></a><br><a href="https://github.com/ccch1mneyyy"><b>ccch1mneyyy</b></a><br><sub>Core development &amp; maintenance</sub></td>
      <td align="center" width="150"><a href="https://github.com/CikeSeven"><img src="https://github.com/CikeSeven.png?size=160" width="84" height="84" alt="CikeSeven"></a><br><a href="https://github.com/CikeSeven"><b>CikeSeven</b></a><br><sub>Performance &amp; stability</sub></td>
      <td align="center" width="150"><a href="https://github.com/T-Auto"><img src="https://github.com/T-Auto.png?size=160" width="84" height="84" alt="T-Auto"></a><br><a href="https://github.com/T-Auto"><b>T-Auto</b></a><br><sub>Architecture &amp; ecosystem adaptation</sub></td>
      <td align="center" width="150"><a href="https://github.com/AdamPlatin123"><img src="https://github.com/AdamPlatin123.png?size=160" width="84" height="84" alt="AdamPlatin123"></a><br><a href="https://github.com/AdamPlatin123"><b>AdamPlatin123</b></a><br><sub>Security &amp; interaction</sub></td>
      <td align="center" width="150"><a href="https://github.com/Nagi-ovo"><img src="https://github.com/Nagi-ovo.png?size=160" width="84" height="84" alt="Nagi-ovo"></a><br><a href="https://github.com/Nagi-ovo"><b>Nagi-ovo</b></a><br><sub>Test infrastructure &amp; terminal rendering</sub></td>
    </tr>
  </tbody>
</table>

<sub>※ In no particular order</sub>

[![Contributors](https://contrib.rocks/image?repo=ccch1mneyyy/dsh-TUI)](https://github.com/ccch1mneyyy/dsh-TUI)

<!-- star-history:start -->
[![Star History](https://raw.githubusercontent.com/ccch1mneyyy/dsh-TUI/bot-star-history/assets/star-history/star-history.png)](https://star-history.com/#ccch1mneyyy/dsh-TUI&Date)
<!-- star-history:end -->

## License

[MIT](LICENSE)
