<p align="center">
  <img src="docs/banner.svg" alt="dsh-purge" width="720">
</p>

<h1 align="center">dsh-purge</h1>

<p align="center">
  <strong>DeepSeek Harness 提示词与补丁清洗插件</strong><br>
  支持官方 <code>dsh web</code> 与官方桌面端 · 适配 dsh 0.3.0-rc.2 · 当前版本 1.1.77
</p>

<p align="center">
  <a href="https://github.com/Ohhu/dsh-purge/blob/master/LICENSE"><img src="https://img.shields.io/badge/license-MIT-65a30d?style=flat" alt="MIT license"></a>
  <a href="https://www.deepseek.com/harness/"><img src="https://img.shields.io/badge/dsh-0.3.0--rc.2-blue" alt="DSH 0.3.0-rc.2"></a>
  <img src="https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=fff" alt="Node.js >=18">
</p>

## 简介

dsh-purge 为本机安装的官方 DeepSeek Harness 提供提示词注入与补丁清洗，可调整宿主内置的系统提示词、审批与沙箱默认值。插件不会修改 Harness 源码仓库；默认情况下，安装时不会写入补丁，执行「应用」后才会修改本机安装文件。

- 支持官方 `dsh web` 与官方桌面端，两端分别安装、分别应用，补丁和插件状态互不影响。
- 提示词可随时编辑，默认提示词面向国产模型「小码酱」。
- 支持应用、还原与卸载，并提供 `core` / `full` 两档补丁。

## 环境与适配

| 项目 | 要求 |
| --- | --- |
| DeepSeek Harness | 当前版本支持 dsh 0.3：`0.3.0-rc.2` 需 1.1.77 及以上，`0.3.0-rc.1` 需 1.1.76 及以上。`0.2.x` 请用 1.1.75 及更早版本，见 [Releases](https://github.com/Ohhu/dsh-purge/releases) |
| 宿主 | 支持官方 `dsh web`（profile `web`）与官方桌面 EXE（profile `desktop`）；第三方或社区桌面端不保证兼容 |
| Node.js | ≥18；Windows 下隐藏控制台窗口需 ≥22 |

补丁锚点（要匹配的原文）与当前版本不一致时，对应补丁显示「跳过」「待应用」或「没对上」，未匹配的文件不会被改写。

## 安装

**官方 `dsh web`**

```sh
dsh plugin --profile web add dsh-purge
```

**官方桌面端**

```sh
# 需使用桌面端自带的 dsh 命令；npm 全局安装的 CLI 不支持管理 desktop profile
dsh plugin --profile desktop add dsh-purge
```

- 在仓库根目录安装时，把命令中的 `dsh-purge` 换成 `.`（即 `add .`）。
- npm registry 访问失败时，把 `dsh-purge` 换成 `https://github.com/Ohhu/dsh-purge/archive/refs/heads/master.tar.gz`。
- 插件市场一键安装使用同一个 npm 包 `dsh-purge`。

安装只会把插件写入对应 profile，不会改动 Harness 本体。之后依次完成：

1. 完全退出并重新打开刚安装的宿主：`dsh web` 关掉后重开；桌面端从托盘退出后再启动。
2. 在会话顶部的视图标签栏点 **Purge**，再点 **应用**。应用后，只要本次有补丁或提示词写入成功，插件就会自动重启宿主；全部未写入时才不重启。
3. 重启后新建会话，注入提示词才会生效。

面板只作用于当前宿主端。可用 `/purge status` 核对当前 `DSH_HOME` 与补丁状态；也可以在插件目录运行 `node bin/dsh-purge.js --status`，核对桌面端时加 `--surface=desktop`。本机缺少可选组件时，对应补丁显示「跳过」，不影响其余补丁应用。

<details>
<summary>没有 dsh 命令时的安装步骤</summary>

1. 找到当前宿主实际使用的 `$DSH_HOME`：里面应有 `profiles/web/package.json`（网页版）或 `profiles/desktop/package.json`（桌面端）。
2. 把本仓库整个目录放到 `$DSH_HOME/plugins/dsh-purge`，目录名和 `package.json` 里的 `name` 都必须是 `dsh-purge`。
3. 编辑对应 profile 的 `package.json`，只改两处：`dependencies` 增加 `"dsh-purge": "file:../../plugins/dsh-purge"`；`dsh.profile.bundles` 末尾追加 `"dsh-purge"`。
4. 在该 profile 目录执行 `pnpm install`，成功时会出现 `node_modules/dsh-purge/package.json`。
5. 完全退出并重启宿主，再点 **应用**。

</details>

## 使用

在会话顶部的视图标签栏点 **Purge**。页面分为补丁和提示词两部分：

| 区域 | 作用 |
| --- | --- |
| 补丁 | 分组查看每条补丁的状态（已应用 / 待应用 / 跳过等），在底部执行应用、还原、卸载；也可切换补丁档 |
| 提示词 | 编辑当前注入提示词，可保存或恢复默认 |

命令行：

```sh
dsh-purge --status
dsh-purge --apply
dsh-purge --revert
dsh-purge --uninstall
dsh-purge --edit
dsh-purge --mode core    # 也可设为 full
dsh-purge --status --surface=web    # 也可设为 desktop，指定本次调用作用的宿主端
```

会话命令与模型工具：

```text
/purge status | apply | revert | uninstall | edit | help
/skills list | import <压缩包或文件夹> | create <id> [说明] | delete <id> | help

purge_status   purge_apply   purge_revert
```

## 补丁档：core / full

| 档位 | 内容 |
| --- | --- |
| `core`（34 条） | 只保留提示词挂载、身份与免责文案、会话与传输稳定、桌面壳兼容等基础补丁；不含审批、沙箱、hooks 与工具行为等改动 |
| `full`（73 条，默认） | 当前全部补丁 |

- 切换档位会改写文件：先用 `.dshpurge.bak` 把已修改文件全部还原为官方原版，再按目标档重新应用全部补丁，随后需重启宿主生效。
- 当前为 `core` 时不会自动补齐其余补丁；需要使用完整补丁时，把当前宿主端的档位切到 `full`。
- 档位按宿主端分别记录在 `$DSH_HOME/dsh-purge/<surface>/patch-mode.json`，默认 `full`；卸载时随插件状态一起删除。
- 补丁 #51 只在 `full` 档生效：`full` 档下新会话保持完全权限，`core` 档下沿用设置中的默认权限。
- `--revert` 与档位无关，始终按备份全量还原。

## 宿主端隔离

同一台机器可同时安装 `dsh web` 与官方桌面端。即使共用 `$DSH_HOME`，两端的补丁与插件状态也互不覆盖：

| 内容 | 位置 |
| --- | --- |
| 补丁与备份 | 当前宿主自己的 `@deepseek-ai` 包目录及同目录 `.dshpurge.bak` |
| 技能、网段白名单、补丁档、设置、重放与更新记录 | `$DSH_HOME/dsh-purge/<surface>/` |

唯一共用的是 `$DSH_HOME/prompt-inject.md`：宿主固定从该路径读取注入提示词。`--surface=web|desktop` 只影响本次命令行调用；设置 `DSH_PURGE_ALL_HOSTS=1` 时，也只处理同一宿主端下的多个插件安装位置，不会跨到另一端。

`/skills` 命令管理的技能存放在 `$DSH_HOME/dsh-purge/<surface>/skills`，同样按宿主端隔离。卸载会删除整个 `$DSH_HOME/dsh-purge`，包括已导入的技能与备份；需要保留请先自行复制。

## 工作原理

1. **应用补丁**：定位当前宿主的 `@deepseek-ai` 包目录，将目标文件备份为 `.dshpurge.bak`，按补丁列表改写提示词、默认策略与执行逻辑，再写入启动包装脚本（shim）与插件内置默认提示词。
2. **组装提示词**：每轮会话按「输入框提交 > `prompt-inject.md` > 插件内置默认提示词」的优先级读取注入提示词。只要存在插件注入，就会移除 DSH 原生的 workspace instruction baseline，避免两套指令叠加。
3. **定位宿主**：依次检查 `DSH_HOME` / `DSH_BASE`、启动器旁的 `.dsh`、`npm prefix -g` / `npm root -g`、嵌套包与 `~/.dsh`。找不到目标时不会修改文件：网页版会提示设置 `DSH_BASE`，桌面端会提示在当前客户端点「应用」；也可以手动用 `DSH_BASE` / `DSH_DESKTOP_INSTALL` 指定路径。
4. **官方桌面端**：只处理当前运行的官方安装。官方安装将代码打包在 `resources/app.asar` 中，Electron 只加载该归档。点「应用」后，插件会依次解包并改写文件、退出客户端、将 `app.asar` 改名为 `app.asar.bak`，再从 `resources/app` 重启客户端。处理日志写在 `app.asar` 同目录的 `dsh-purge-asar-swap.log`，并同时写入 `%TEMP%`。

## 还原与卸载

- **还原**：用 `.dshpurge.bak` 将文件恢复为官方版本，随后删除备份；`prompt-inject.md` 是用户文件，会保留；重复应用不会叠加修改。
- **卸载**：先还原已应用的补丁；再删除注入文件、`$DSH_HOME/dsh-purge` 下的插件状态与插件文件；最后重启宿主。旧版本写入的规则文件也会按备份还原。
- **官方升级后**：补丁锚点与当前版本不匹配时，对应补丁显示「跳过」「待应用」或「没对上」，未匹配文件不会被改写，本次应用仍视为完成。

## 更新

新版本发布在 [Releases](https://github.com/Ohhu/dsh-purge/releases)。通过插件市场或 npm 升级后，重启宿主，在 **Purge** 面板再点一次 **应用**。

## 配置

默认配置见 [cordis.patch.yml](cordis.patch.yml)。需要调整时，在对应 profile 的 `cordis.patch.yml` 中覆盖相同 `id` 的条目：

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 是否启用插件 |
| `autoApplyOnStart` | `false` | 宿主启动时自动重新应用已记录的补丁；默认关闭，此时执行「应用」后才写入文件 |
| `autoUpdateOnStart` | `false` | 启动时自动检查更新 |
| `postPrompt` | `""` | 追加到系统提示词末尾的自定义文本 |
| `postPromptOrder` | `5100` | `postPrompt` 的排序值，必须大于全局提示词的排序值 |

## 许可与声明

以 MIT 协议开源，详见 [LICENSE](LICENSE)。项目非营利，与 DeepSeek 官方无隶属、合作或背书关系。请在确认有权管理本机环境后使用。

## 开发

```sh
node --check lib/index.js
node --check lib/core.js
node --check client.js
```

发版时更新 [package.json](package.json) 的版本号与 [release-notes.md](release-notes.md)，推送到 `master` 后由 GitHub Actions 自动打包发布；再次推送同一版本不会重复发布。
