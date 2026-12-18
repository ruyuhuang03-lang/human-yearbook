# fzstd 0.1.1

仅在 Node.js 缺少原生 Zstandard 解压器时载入。运行时无需安装、联网或调用外部程序。代码和许可文件来自 [fzstd](https://github.com/101arrowz/fzstd) 的 [npm 发行包 0.1.1](https://registry.npmjs.org/fzstd/-/fzstd-0.1.1.tgz)，原样保留 `package/esm/index.mjs` 和 `package/LICENSE`。作者 Arjun Barrett，采用 [MIT 许可](LICENSE)。

发行包完整性校验值为 `sha512-dkuVSOKKwh3eas5VkJy1AW1vFpet8TA/fGmVA5krThl8YcOVE/8ZIoEA1+U1vEn5ckxxhLirSdY837azmbaNHA==`。

帧边界由 [src/chunks.mjs](../../src/chunks.mjs) 按 [RFC 8878](https://www.rfc-editor.org/rfc/rfc8878.html#section-3.1) 处理，限制窗口为 64 MiB。回退解压器不验证 Zstandard 可选的内容校验和。
