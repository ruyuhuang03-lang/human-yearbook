# 离线邀测码

扫码得到三行提示词和一行公开 GitHub 仓库地址。复制全文，发给自己常聊的 AI。扫码只解出文字，二维码不包含报告、姓名、行为数字、设备信息或追踪参数。口令请 Agent 按仓库中的 SKILL.md 生成报告。能生成文件时，优先交付一份可保存长图的动态 HTML。其他环境用短卡，证据少时标片段版。普通聊天能看到的历史取决于其原有权限。

- invite.json 包含固定口令 text、提示词 lines、仓库地址 repo、边长 size（57）以及 57 行由 0、1 组成的 rows。1 画黑，0 画白。方阵数据不包含留白。
- invite.svg 是黑白二维码，已含四周各 4 模块白边。内置 390 × 390 像素，视口 65 × 65。
- 将 SVG 放在 HTML 中时建议宽高均为 195 CSS 像素。生成长图建议总边长 260、325 或 390 像素。直接画方阵时，令模块宽度为整数，画满白色正方形后从第 4 个模块的偏移开始画黑块。不要让其他图形侵入白边。
- 若设备识码器不支持纯文本，HTML 可用按钮复制同一段 text，另保留一句人眼可读的邀请。

## 维护者再生成

仅需在更新口令时执行。无需将 node_modules 或二维码生成库嵌入报告。用 Node.js 20 或以上，在 make-invite.cjs 同级目录安装依赖。npm 包清单与锁文件齐备时直接运行 npm ci。仅保留脚本时，先在专用目录内执行以下命令。

```sh
npm init -y
npm install --save-exact qrcode@1.5.4 jsqr@1.4.0 @zxing/library@0.21.3 @resvg/resvg-js@2.6.2
node make-invite.cjs
node check-invite.cjs
```

修改 make-invite.cjs 中的 lines 和 repo，重新生成并核对 README、测试、合照和整份长图。二维码采用 UTF-8 字节模式、版本 10、M 级纠错。本版 197 字节。改长后若超过容量，优先精简，改变 QR 版本会影响模块尺寸和验证脚本。

二维码由 [node-qrcode 1.5.4](https://github.com/soldair/node-qrcode) 生成。校验时用 [resvg-js](https://github.com/thx/resvg-js) 将 SVG 栅格化，分别用 [jsQR](https://github.com/cozmo/jsQR) 和 [ZXing](https://github.com/zxing-js/library) 解码，并逐字符比较。已测试 130、195、260、325、390、455 像素，两种软件均能还原完整中文口令。小图或非整数倍缩放可能降低识别率。没有做相机、微信长按或社交平台压缩后的实机验证。
