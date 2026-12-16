# AGENTS.md

本文件只描述仓库结构与每个文件的职责，供在本仓库里干活的人和智能体先定位再动手。
运行时产物都落在 `$DSH_HOME`：`prompt-inject.md`（宿主固定路径）与 `dsh-purge/<surface>/`（本插件状态：规则集、Skill、网段白名单、补丁档、设置、重放/更新记录），都不属于本仓库。

## 维护要求

1. **结构变动必须同步本文件。** 新增、删除、重命名、移动任何文件或目录（含构建产物、脚本生成的 docs），在同一次改动里更新下面的结构树，不留到下一次。
2. **注释跟着职责走。** 只改实现不动结构时不必改树；文件职责变了就连同那一行注释一起改。
3. **新增条目按所在层级插入**，注释一句话说清「它是什么 / 谁生成」，构建产物标「勿手改」并写出源文件。
4. **提交前自查**：树里出现的路径都得真实存在，磁盘上的文件都得在树里有一行。
5. **宿主面（web / desktop）必须隔离。** 新增任何落盘状态一律走 `lib/surface-data.js` 的 `surfaceDataDir / surfaceStatePath`，不要直接 `path.join(dshHome, ...)`。

```
dsh-purge/
├─ bin/
│  └─ dsh-purge.js                 命令行入口：--status/--apply/--revert/--uninstall/--edit/--surface=web|desktop
├─ lib/                            补丁与宿主适配（Node 侧）
│  ├─ index.js                     Cordis 插件壳：面板服务、/purge 与 /rules /skills 命令、purge_* 工具、新会话权限（按补丁档钉死/归位）
│  ├─ core.js                      核心：补丁表、应用/回滚、DSH_HOME 探测、按宿主面枚举补丁根、状态计算（最大的单个模块）
│  ├─ surface.js                   宿主面探测：web / desktop，gui / tui 仅识别
│  ├─ surface-data.js              宿主面数据目录：$DSH_HOME/dsh-purge/<surface>/，旧布局迁移
│  ├─ host.js                      宿主适配器选择（web / desktop）与重启调度
│  ├─ web.js                       官方 dsh web（npm 全局 / 便携）适配
│  ├─ desktop.js                   官方桌面 EXE 适配：解包、打补丁、重启
│  ├─ host-clean.js                判定宿主系统提示词是否已洗净（重启前的门禁）
│  ├─ identity.js                  提示词组装：注入段、能力段、自有服务器说明
│  ├─ capability-protocol.js       能力选用协议（先读 skill/MCP 目录再选工具）的文案段
│  ├─ rules.js                     规则库：多套 AGENTS.md / CLAUDE.md 的读写、启用、删除
│  ├─ skills.js                    技能导入/创建/删除（zip 或目录 → 本端 skills 目录）
│  ├─ continue-retry.js            自动续跑与请求错误重试的配置、判定
│  ├─ net-scope.js                 网段范围：大陆/港/澳禁止 + 自有服务器白名单
│  ├─ hooks-deny.js                hooks deny / ask 旁路开关与状态回写
│  ├─ patch-mode.js                补丁档（core / full）：按宿主面记录档位、按档过滤补丁
│  ├─ update.js                    更新：GitHub 拉取、正式版/测试版切换、写回 profile
│  ├─ official-update.js           官方客户端升级后补丁回写的标记
│  ├─ official-update.wscript      升级后重启用的 WSH 脚本模板
│  ├─ reapply.js                   启动时重放已装补丁
│  ├─ reapply-cli.js               它的命令行薄壳
│  ├─ uninstall.js                 卸载：先还原，再删注入文件、规则库、插件
│  ├─ uninstall-restart.js         卸载后的重启
│  ├─ restart-web.js               dsh web 重启
│  ├─ restart-desktop.js           桌面端重启
│  ├─ settle-policy.js             启动 settle 时序：延迟多久、能不能解包/重启
│  ├─ phase1-keep.js               把官方 phase-1 白名单放宽到 dsh-purge* / dshpg-*
│  ├─ extract-asar.js              asar 归档与真实磁盘 fs、解包
│  ├─ hide-console.js              Windows 隐藏控制台窗口（shim / 启动路径）
│  ├─ child-process-hide.mjs       child_process 包装：Windows 不弹窗
│  ├─ zip-extract.js               跨平台 zip 解压（内置 + 系统工具兜底）
│  ├─ table-key.js                 资产表密钥派生与密封
│  ├─ table-read.js                资产表解密读取
│  └─ asset-table.js               加密的默认提示词片段（由 embed-default-prompt 生成，勿手改）
├─ scripts/                        构建与辅助脚本
│  ├─ embed-default-prompt.mjs     生成加密默认提示词 lib/asset-table.js
│  └─ build-patch-dashboard.mjs    从 lib/core.js 补丁表 + lib/patch-mode.js 档位生成 docs/patch-dashboard.html（纯静态，不读安装状态）
├─ docs/
│  ├─ banner.svg                   README 顶部横幅
│  ├─ patch-dashboard.html         补丁看板（脚本生成，勿手改）
│  └─ preview/                     README 用的界面截图
│     ├─ dock-clean.png            清洗页
│     ├─ settings.png              补丁分组
│     ├─ rules.png                 规则集
│     ├─ own-servers.png           自己的服务器
│     └─ patch-dashboard.png       补丁看板截图
├─ .github/workflows/release.yml   推 master 自动打包发布
├─ client.js                       对话内 Purge 视图（conversation.view 注册的清洗页；直接手改）
├─ cordis.patch.yml                插件 bundle 配置：patch 入口与默认 config
├─ screenshots.json                README 截图清单
├─ release-notes.md                版本变更说明
├─ package.json                    包元信息、files 清单、dsh 安装方式
├─ README.md                       中文说明（唯一一份）
├─ AGENTS.md                       本文件：仓库树与各文件职责
├─ LICENSE                         MIT
├─ .gitignore
└─ .npmignore
```
