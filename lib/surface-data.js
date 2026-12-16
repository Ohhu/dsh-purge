// 宿主面隔离：桌面端与 dsh web 常共用同一个 $DSH_HOME。
// 插件自己的状态（规则集、技能、网段白名单、设置、补丁档、提示词覆盖记录）
// 一律落在 $DSH_HOME/dsh-purge/<surface>/，一端改动不会写进另一端的目录。
// 唯一例外是 $DSH_HOME/prompt-inject.md —— 宿主固定从这里读注入，位置不可改。
import fs from "node:fs";
import path from "node:path";
import { detectSurface } from "./surface.js";

/** 当前宿主面，探测失败时按 web 处理。 */
export function currentSurface() {
  try {
    return detectSurface() === "desktop" ? "desktop" : "web";
  } catch {
    return "web";
  }
}

export function purgeRootDir(dshHome) {
  return path.join(dshHome, "dsh-purge");
}

/** 按宿主面分开的插件数据目录：$DSH_HOME/dsh-purge/<surface>/ */
export function surfaceDataDir(dshHome, surface = currentSurface()) {
  const key = surface === "desktop" ? "desktop" : "web";
  return path.join(purgeRootDir(dshHome), key);
}

export function surfaceStatePath(dshHome, file, surface) {
  return path.join(surfaceDataDir(dshHome, surface), file);
}

/**
 * 新路径没有、旧路径有时，把旧路径整体搬到新路径一次（旧版本布局 → 分面布局）。
 * 迁移失败不抛：读侧各自有兜底，写侧继续写新路径。
 */
export function adoptLegacyPath(legacyPath, nextPath) {
  try {
    if (fs.existsSync(nextPath)) return nextPath;
    if (legacyPath && legacyPath !== nextPath && fs.existsSync(legacyPath)) {
      fs.mkdirSync(path.dirname(nextPath), { recursive: true });
      fs.renameSync(legacyPath, nextPath);
    }
  } catch {
    /* 跨设备或占用时放弃迁移 */
  }
  return nextPath;
}
