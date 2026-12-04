# NBA顶级1教练app

中文篮球教练学习 PWA（独立篮球教学应用，与 NBA、FIBA 及任何球队无隶属关系）。纯静态、无构建、无密钥。

## 本地启动
```
node tools/server.js 8765
```
打开 http://localhost:8765

## 结构
- `index.html` / `styles.css` / `sw.js`（离线缓存）/ `manifest.webmanifest`
- `js/data-plays.js` 9 组攻防回合（坐标、口令、线索）
- `js/data-lessons.js` 3 条路径 8 节课 + 代表课交互配置
- `js/data-library.js` 资料馆、术语扩展表、视频定义
- `js/board.js` 交互战术板；`js/app.js` 页面与流程
- `tools/record.html` 从战术板数据录制视频与字幕（需 `node tools/server.js` 运行）

联网搜索使用 OpenAlex 公共 API（无需密钥）。如以后接入需要密钥的服务，请用环境变量/托管平台的 Secret，不要写进仓库。
