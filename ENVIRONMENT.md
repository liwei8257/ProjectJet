# P1 开发环境

基准机为 Windows、RTX 5060、驱动 32.0.16.2101、桌面 2560×1440。实测工具为 Git 2.55.0.windows.4、Node.js 26.7.0、npm 11.19.0、Chrome 159.0.8154.110。Three.js 0.188.0、Vite 8.4.5 和 playwright-core 1.66.1 用 package-lock.json 锁定。使用本机 Chrome，无需另装浏览器。

## 在项目根目录打开新的 PowerShell

```powershell
npm.cmd ci
npm.cmd run smoke
& .\tools\setup-blender.ps1
& .\.tools\blender-4.5.10-windows-x64\blender.exe -b --factory-startup --python-exit-code 1 -P tools/reference.py
```

- smoke 构建后启动临时本地预览，用无头 Chrome 检查 WebGL 的 12 个三角形、中心像素和页面错误，输出 artifacts/web.png 及 artifacts/probe.json。手动预览用 npm.cmd run dev，按 Ctrl+C 停止。
- 安装脚本将官方 Windows x64 便携版放入 .tools，首次下载后校验 SHA-256。Blender 使用自带 Python 以 Cycles CPU 渲染 artifacts/blender.png。两张图均只验证工具是否可用，材质不同，不能据此比较画质。
- .tools、node_modules、artifacts 和 dist 不入库。网页只发布 dist 内的构建产物。

## 预览与验收记录

运行 Blender 命令后用 `npm.cmd run smoke -- --glb` 完整复测。已验证 Blender 4.5.10 LTS 后台生成 640×360 Cycles 图和 blender.glb。Chrome 通过 RTX 5060 渲染，导入后测得 XYZ 各 2 米、12 三角面、1 次绘制。已切换四个视角、线框和光照，导出 artifacts/export.png。入口截图为 artifacts/viewer.png。Vite 对大于 500 kB 的预览工具脚本有非阻断警告，正式试玩需与工具分包。

本机打开 http://127.0.0.1:4185/ 。服务未启动时运行 `npm.cmd run viewer`。单文件 GLB 直接拖入或选择，支持普通未压缩静态网格和内嵌贴图，不加载外链，暂未配置 Draco、KTX2 或动画播放。默认叶轮仅为工具测试件。正视为 +Z，侧视为 +X，俯视为 +Y，按米显示轴对齐包围盒。PNG 只导出画布。

## 后续性能测试口径

规划目标为 1920×1080、像素比 1、60 FPS、冷启动至可交互 10 秒以内。启动目标暂按 50 Mbps 下行、40 ms 往返时延。用有界面的 Chrome 清除站点缓存并禁用缓存，记录导航开始至 F01 首次可接受有效输入的时间。跑完 F01–F06 至少三轮，分别记录平均 FPS、帧间隔 P50/P95 和下载总字节。目标待 P1.1 验证，不把静态测试页的首帧时间作为试玩性能。
