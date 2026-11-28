# PS AI Image Hub v1.1.1

Photoshop CEP 插件稳定更新，沿用 CMD 安装方式。

## 下载与安装

下载 **PSAIHub-Compat.zip**，完整解压后双击 **PSAIHub-Setup.cmd**。不要在 ZIP 内直接运行，不要只复制 CMD；Installer 文件夹必须保留在旁边。排查启动问题可使用 Debug/PSAIHub-Debug.cmd，手动安装文件位于 Manual。

PSAIHub-Compat.sha256.txt 用于校验 ZIP。GitHub 自动生成的 Source code 是源码包，普通用户请下载 PSAIHub-Compat.zip。

## 更新内容

- 修复自定义 OpenAI-Compatible 服务无法选择主图、画布、选区和参考图的问题；有输入图片时使用标准 multipart 图片编辑接口。
- 新增可配置的图片编辑 Endpoint 及问号帮助；没有输入图片时保持原文生图请求。
- 修复 Base URL 已含 /v1 时路径重复拼接的问题。
- 自定义 OpenAI-Compatible 服务支持跟随主图、参考图和当前画布（请求 size auto）；导入时匹配主图尺寸仍由独立设置控制。
- 同步图片生成等待时限由连接默认的 25 秒调整为 10 分钟，支持取消；失败时显示实际状态码及脱敏后的服务错误。
- 4Router 的选区上传、生成和导入已由用户在 Photoshop 2024 实测成功。其他平台仍需支持标准图片编辑协议；Generic REST 和 Async Task 不自动新增图片上传能力。
- 不包含特效实验室；保留原有 API 服务、Key、历史和预设。用户数据不进入安装包。

## 验证

- 自动化回归、CEP 兼容检查及发布隐私扫描通过。
- 4Router 图片编辑流程已由用户实测成功。
- 不同平台需支持所配置的图片编辑协议，不能仅凭 OpenAI 兼容声明保证全部模型可用。

## 兼容与升级

Windows 10/11；Photoshop 25.0 已经用户实机验证。Photoshop 23.x、24.x 为静态和模拟兼容，未完成对应版本实机验证。25.0–25.11 为当前 CEP 11 声明范围；25.12+ 属于 CEP 12 边界，未声明验证通过。Photoshop 26.x 及更高版本不支持。

沿用正式 Compat Extension ID、存储键和 PSAIImageHubCompat 数据目录，保留已有 API 服务、密钥、预设和历史；不会读取实验版数据。升级前建议自行备份本机插件数据。API 调用可能由服务商收费，插件不内置模型或免费额度。

## 校验

ZIP SHA-256：

{{ZIP_SHA256}}
