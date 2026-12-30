# 媛的生日小宇宙

为朱梦媛 24 岁生日制作的本地互动网页。使用 React、TypeScript、Vite、SVG、Canvas 和 Web Audio。星空、插画、字体和手势模型均在本地加载。

## 启动

需要 Node.js 20.19+ 或 22.12+。

```sh
pnpm install
pnpm dev
```

打开终端显示的地址。指定本次开发使用的端口可执行 `pnpm exec vite --host 127.0.0.1 --port 5174`。生产构建使用 `pnpm build`，预览使用 `pnpm preview`。

麦克风和摄像头需要 localhost 或 HTTPS。手机通过普通局域网 HTTP 访问时可能无法开启设备。每次设备使用都需要主动授权，视频和声音仅在本地分析，不保存、不上传。权限被拒绝时仍可用按钮完成流程。

## 替换照片

1. 将照片放到 `public/photos/`，例如 `memory-02.webp`。
2. 直接替换同名文件，或在 `src/data/content.ts` 的 `photos` 数组中修改对应的 `src`。
3. 图片加载失败时显示插画。照片不需要标题或备注。

当前使用五张照片，按数组顺序显示。建议保留五张，以匹配拼贴和心形的位置。照片无需填写标题或备注。使用有展示许可的照片。

## 修改祝福和音乐

- 祝福墙、信件和照片标题在 `src/data/content.ts`。祝福墙目前按 44 条计算布局，增加或减少数量时请同步调整 `src/App.tsx` 中的布局计算。
- 音符、节拍和音色在 `src/hooks/useBirthdayAudio.ts`。旋律依据 1893 年出版的 *Good Morning to All*，通过 Web Audio 本地合成。右上角音符可开关音乐，默认音量在该文件的 `volume` 初始值处调整。
- 如需使用自己的合法音频，可放进 `public/audio/` 并修改音频钩子的播放实现。

## 字体与插画

- 中文使用本地 LXGW WenKai，英文使用 Nerd Fonts 的 ComicShanns 字体子集。首页英文使用 [ACSF Adorable](https://github.com/pbaudin/ACSF) 十字绣字体，倒计时使用 Bodoni Moda 数字子集。许可证在 `public/fonts/`。
- 生日标题和许愿标题使用本地 Great Vibes 斜体花体。信封封面的百合拼贴来自提供的参考图，处理脚本为 `scripts/prepare-lilies.mjs`。
- Font Awesome 的 SVG 图标包用于照片弹窗关闭按钮。其余装饰使用本地 SVG 或本地图片。Nerd Fonts 和 Font Awesome 是字体与图标资源库，项目直接集成所需资源。
- 字体原文件在 `assets/fonts/`。运行 `node scripts/build-handwriting.mjs` 可重新生成字体子集。
- 蛋糕、打开的信封和果树使用用户提供的参考图片加工后的本地素材。蛋糕和信封的处理脚本为 `scripts/prepare-birthday-art.mjs`，接受蛋糕 JPG 和信封 PNG 的路径参数。闭合信封及学士帽为 SVG 绘制。
- 主要视觉调整位于 `src/styles/handwritten.css`，此前的基础样式位于同目录其他 CSS 文件。

## 互动与验证

开启邀请后依次进入倒计时、烟花、蛋糕、祝福墙、相册、信件、果树和学士帽。倒计时与部分动画可以跳过。系统开启减少动态效果时，页面会缩减动画。照片弹窗支持 Escape。

手势识别使用 `public/vision/` 中的 MediaPipe 模型和 WebAssembly。摄像头仅在相册使用，离开时释放。识别受光线和手部姿态影响，始终提供按钮替代。

```sh
pnpm build
pnpm test:e2e
```

端到端测试会启动 5184 端口的临时服务器，使用本机 Edge。其他环境可用 `BROWSER_PATH` 指定 Chromium 可执行文件。测试覆盖桌面和手机视口、设备拒绝、相册、信件、苹果和重播，并使用模拟摄像头检查本地模型初始化与资源释放。截图保存在 `.test-artifacts/`。
