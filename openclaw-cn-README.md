# 🦞 OpenClaw 中文版

> OpenClaw 官方 Control UI 的中文增强版，一键安装，自动替换原版界面

## ✨ 特性

- **全中文界面** — 所有菜单、提示、状态信息均为中文
- **真实 API 对接** — 通过 WebSocket 直连 OpenClaw Gateway，非模拟数据
- **一键安装** — 新电脑运行一条命令搞定全部（安装 Node.js、OpenClaw、中文 UI）
- **保留原版功能** — 在官方 Control UI 基础上增强，不删除任何功能
- **额外功能** — 日志查看器、配置文件编辑器、实时对话、连接配置

## 📦 一键安装（推荐）

### macOS / Linux
```bash
curl -fsSL https://raw.githubusercontent.com/YOUR_USERNAME/openclaw-cn/main/scripts/install.sh | bash
```

或克隆后安装：
```bash
git clone https://github.com/YOUR_USERNAME/openclaw-cn.git
cd openclaw-cn
bash scripts/install.sh
```

### Windows
```powershell
# 以管理员身份在 PowerShell 中运行
Set-ExecutionPolicy Bypass -Scope Process -Force
irm https://raw.githubusercontent.com/YOUR_USERNAME/openclaw-cn/main/scripts/install.ps1 | iex
```

安装完成后访问：**http://127.0.0.1:18789**

---

## 🔧 手动安装（开发者）

### 前提条件
- Node.js >= 22（[下载](https://nodejs.org)）
- OpenClaw 已安装：`npm install -g openclaw@latest`

### 步骤

```bash
# 1. 克隆项目
git clone https://github.com/YOUR_USERNAME/openclaw-cn.git
cd openclaw-cn

# 2. 安装依赖
npm install
# 或 pnpm install

# 3. 构建
npm run build

# 4. 找到 OpenClaw 安装目录
npm root -g
# 输出类似: /usr/local/lib/node_modules

# 5. 备份并替换 UI
cp -r /usr/local/lib/node_modules/openclaw/dist/control-ui /usr/local/lib/node_modules/openclaw/dist/control-ui.original
cp -r dist /usr/local/lib/node_modules/openclaw/dist/control-ui

# 6. 启动 Gateway
openclaw gateway
# 访问 http://127.0.0.1:18789
```

### 开发模式（热更新）
```bash
npm run dev
# 访问 http://localhost:5173/?gatewayUrl=ws://127.0.0.1:18789
```

---

## 📱 界面功能

| 页面 | 功能 |
|------|------|
| 仪表盘 | 网关状态、会话列表、实时统计 |
| 对话 | 查看/发送消息，支持流式响应，多会话切换 |
| 技能 | 查看/启用/禁用所有已安装技能 |
| 日志 | 实时日志查看、过滤、导出 |
| 设置 | Gateway 连接配置、JSON 配置文件编辑器 |

---

## 🔌 Gateway 连接说明

界面默认连接 `ws://127.0.0.1:18789`（本地 Gateway）。

**远程连接**（如 Gateway 运行在服务器上）：

在浏览器地址栏添加参数：
```
http://127.0.0.1:18789/?gatewayUrl=wss://your-server.tailnet.ts.net&token=your-token
```

或在「设置」页面修改连接配置。

---

## 🛠️ 恢复原版 UI

```bash
# 找到 OpenClaw 安装目录
OPENCLAW_PATH=$(npm root -g)/openclaw/dist

# 恢复备份
rm -rf $OPENCLAW_PATH/control-ui
mv $OPENCLAW_PATH/control-ui.original $OPENCLAW_PATH/control-ui
```

---

## 🤝 贡献

欢迎提交 PR！本项目基于 OpenClaw MIT 许可证。

- 报告问题：[GitHub Issues](https://github.com/YOUR_USERNAME/openclaw-cn/issues)
- OpenClaw 官方：[github.com/openclaw/openclaw](https://github.com/openclaw/openclaw)
- 官方文档：[docs.openclaw.ai](https://docs.openclaw.ai)
