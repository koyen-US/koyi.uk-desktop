# Koyi 桌面版

koyi.uk 站点装进一个桌面 App，左侧边栏切换：☀ 天气 · ⚓ 口岸 · 🖨 驱动 · ⚿ 验证码 · 💬 聊天（edge）。
每站独立页面，切换不重载；账号与网页版共用。Built with Muse (Meta AI).

## 下载
到 Releases 下载：`Koyi-x64.exe` / `Koyi-ia32.exe`（Windows 单文件，首次 SmartScreen 点「仍要运行」）、`Koyi-mac-x64.dmg`（macOS Intel，右键打开）、`Koyi-linux.AppImage`（Linux，chmod +x 后运行）。

## 早期系统兼容
用 Electron 22.3.27（支持 Win7 的最后一版 Chromium 108）：
- Windows 7 / 8 / 8.1 / 10 / 11（x64 与 ia32 32 位）
- macOS 10.13+（Intel；Apple Silicon 走 Rosetta）。10.11/10.12 的 Chromium 太旧，edge 聊天等现代站点跑不动，故不硬凑。
- Linux x64（glibc 较新的发行版）

## 构建
GitHub Actions 三平台打包并发布到 Releases（tag `koyi-desktop-latest`）。
本地：`npm install && npm run dist`。
