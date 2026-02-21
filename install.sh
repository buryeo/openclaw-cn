#!/bin/bash
# ============================================================
# OpenClaw 中文版 - 一键安装脚本
# 支持 macOS / Linux / Windows(WSL2)
# ============================================================
set -e

# 颜色
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

OPENCLAW_CN_VERSION="1.0.0"
REPO_URL="https://github.com/YOUR_USERNAME/openclaw-cn"  # 替换为你的 fork

log()    { echo -e "${CYAN}[openclaw-cn]${NC} $1"; }
ok()     { echo -e "${GREEN}✓${NC} $1"; }
warn()   { echo -e "${YELLOW}⚠${NC}  $1"; }
err()    { echo -e "${RED}✗${NC} $1"; exit 1; }
header() { echo -e "\n${BOLD}$1${NC}"; }

echo -e "${BOLD}${CYAN}"
cat << 'EOF'
   ___                  ____ _               
  / _ \ _ __   ___ _ __|  _ \ | __ ___      __
 | | | | '_ \ / _ \ '_ \ |_) | |/ _` \ \ /\ / /
 | |_| | |_) |  __/ | | |  __/| | (_| |\ V  V / 
  \___/| .__/ \___|_| |_|_|  |_|_|\__,_| \_/\_/  
       |_|    中文版 v1.0.0  🦞
EOF
echo -e "${NC}"

# ============================================================
# 1. 检查系统环境
# ============================================================
header "🔍 检查环境..."

OS="unknown"
case "$(uname -s)" in
  Darwin) OS="macos"; ok "操作系统: macOS" ;;
  Linux)  OS="linux"; ok "操作系统: Linux" ;;
  CYGWIN*|MINGW*|MSYS*) OS="windows"; ok "操作系统: Windows (Git Bash)" ;;
esac

# 检查 Node.js
if command -v node &>/dev/null; then
  NODE_VER=$(node -e "process.stdout.write(process.version)")
  NODE_MAJOR=$(echo "$NODE_VER" | sed 's/v\([0-9]*\).*/\1/')
  if [ "$NODE_MAJOR" -ge 22 ]; then
    ok "Node.js $NODE_VER (>= v22 ✓)"
  else
    warn "Node.js $NODE_VER 版本过低，需要 >= v22"
    install_node
  fi
else
  warn "未检测到 Node.js，准备安装..."
  install_node
fi

install_node() {
  log "安装 Node.js v22..."
  if [ "$OS" = "macos" ]; then
    if command -v brew &>/dev/null; then
      brew install node@22
    else
      log "安装 Homebrew..."
      /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
      brew install node@22
    fi
  elif [ "$OS" = "linux" ]; then
    curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
    sudo apt-get install -y nodejs
  fi
  ok "Node.js 安装完成: $(node -v)"
}

# 检查 npm/pnpm
if command -v pnpm &>/dev/null; then
  ok "pnpm $(pnpm -v)"
elif command -v npm &>/dev/null; then
  ok "npm $(npm -v)"
  log "建议安装 pnpm 以加速..."
  npm install -g pnpm 2>/dev/null && ok "pnpm 安装完成" || warn "pnpm 安装失败，继续使用 npm"
fi

PKG_MGR="npm"
command -v pnpm &>/dev/null && PKG_MGR="pnpm"

# ============================================================
# 2. 安装 OpenClaw 核心
# ============================================================
header "📦 安装 OpenClaw..."

if command -v openclaw &>/dev/null; then
  CURRENT_VER=$(openclaw --version 2>/dev/null | head -1 || echo "unknown")
  ok "OpenClaw 已安装: $CURRENT_VER"
  read -p "   是否更新到最新版本? [y/N] " -n 1 -r; echo
  [[ $REPLY =~ ^[Yy]$ ]] && $PKG_MGR install -g openclaw@latest && ok "OpenClaw 已更新"
else
  log "安装 OpenClaw (这可能需要几分钟)..."
  $PKG_MGR install -g openclaw@latest
  ok "OpenClaw 安装完成: $(openclaw --version 2>/dev/null | head -1)"
fi

# ============================================================
# 3. 构建并替换中文 UI
# ============================================================
header "🎨 安装中文界面..."

OPENCLAW_CN_DIR="$HOME/.openclaw-cn"
SCRIPT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

# 检查是否已有项目文件（开发者模式）或需要下载
if [ -f "$SCRIPT_DIR/package.json" ] && grep -q "openclaw-cn" "$SCRIPT_DIR/package.json" 2>/dev/null; then
  log "检测到本地项目文件，使用本地构建..."
  BUILD_DIR="$SCRIPT_DIR"
else
  log "下载中文界面源码..."
  rm -rf "$OPENCLAW_CN_DIR"
  git clone --depth 1 "$REPO_URL" "$OPENCLAW_CN_DIR" 2>/dev/null || {
    warn "无法通过 git 克隆，尝试通过 npm 安装..."
    mkdir -p "$OPENCLAW_CN_DIR"
    cd "$OPENCLAW_CN_DIR"
  }
  BUILD_DIR="$OPENCLAW_CN_DIR"
fi

log "安装 UI 依赖..."
cd "$BUILD_DIR"
$PKG_MGR install

log "构建中文界面..."
$PKG_MGR run build

# 找到 OpenClaw 的 dist 目录
OPENCLAW_DIST=$(node -e "
const path = require('path');
try {
  const pkg = require.resolve('openclaw/package.json', {paths: [require('os').homedir() + '/.npm-global', '/usr/local/lib/node_modules', require('os').homedir() + '/.local/share/pnpm/global/5/node_modules']});
  console.log(path.join(path.dirname(pkg), 'dist/control-ui'));
} catch(e) {
  // 尝试全局路径
  const {execSync} = require('child_process');
  try {
    const p = execSync('npm root -g', {encoding:'utf8'}).trim();
    console.log(path.join(p, 'openclaw/dist/control-ui'));
  } catch(e2) { process.exit(1); }
}" 2>/dev/null)

if [ -z "$OPENCLAW_DIST" ]; then
  # 备用查找方式
  OPENCLAW_DIST=$(find /usr/local/lib/node_modules /usr/lib/node_modules "$HOME/.npm-global/lib/node_modules" "$HOME/.local/share/pnpm/global" -name "control-ui" -path "*/openclaw/dist/*" 2>/dev/null | head -1)
fi

if [ -n "$OPENCLAW_DIST" ] && [ -d "$(dirname "$OPENCLAW_DIST")" ]; then
  log "找到 OpenClaw UI 目录: $OPENCLAW_DIST"
  # 备份原版
  if [ -d "$OPENCLAW_DIST" ] && [ ! -d "${OPENCLAW_DIST}.original" ]; then
    log "备份原版 UI..."
    cp -r "$OPENCLAW_DIST" "${OPENCLAW_DIST}.original"
    ok "原版 UI 已备份到 ${OPENCLAW_DIST}.original"
  fi
  # 替换为中文版
  rm -rf "$OPENCLAW_DIST"
  cp -r "$BUILD_DIR/dist" "$OPENCLAW_DIST"
  ok "中文界面已部署到 OpenClaw"
else
  warn "未能自动定位 OpenClaw 安装目录"
  warn "请手动将 $BUILD_DIR/dist 复制到 OpenClaw 的 dist/control-ui 目录"
fi

# ============================================================
# 4. 首次配置向导
# ============================================================
header "⚙️  首次配置..."

OPENCLAW_CONFIG="$HOME/.openclaw/openclaw.json"
mkdir -p "$HOME/.openclaw"

if [ ! -f "$OPENCLAW_CONFIG" ]; then
  log "未检测到配置文件，启动配置向导..."
  
  echo ""
  echo -e "  ${BOLD}选择 AI 提供商:${NC}"
  echo "  1) Anthropic Claude (推荐，支持 OAuth 免 API Key)"
  echo "  2) OpenAI GPT"
  echo "  3) DeepSeek (国内推荐)"
  echo "  4) 本地 Ollama"
  echo "  5) 稍后手动配置"
  echo ""
  read -p "  请选择 [1-5]: " -n 1 PROVIDER_CHOICE; echo

  case $PROVIDER_CHOICE in
    1)
      PROVIDER="anthropic/claude-opus-4-6"
      warn "将通过 OAuth 授权，无需 API Key"
      ;;
    2)
      PROVIDER="openai/gpt-4o"
      read -p "  请输入 OpenAI API Key: " API_KEY
      ;;
    3)
      PROVIDER="deepseek/deepseek-chat"
      read -p "  请输入 DeepSeek API Key: " API_KEY
      ;;
    4)
      PROVIDER="ollama/llama3.2"
      API_KEY="ollama"
      ;;
    *)
      ok "稍后可通过界面配置"
      ;;
  esac

  if [ -n "$PROVIDER" ]; then
    if [ -n "$API_KEY" ] && [ "$API_KEY" != "ollama" ]; then
      cat > "$OPENCLAW_CONFIG" << EOF
{
  "agent": {
    "model": "$PROVIDER"
  },
  "providers": {
    "apiKeys": {
      "$(echo $PROVIDER | cut -d'/' -f1)": "$API_KEY"
    }
  }
}
EOF
    else
      cat > "$OPENCLAW_CONFIG" << EOF
{
  "agent": {
    "model": "$PROVIDER"
  }
}
EOF
    fi
    ok "配置文件已创建: $OPENCLAW_CONFIG"
  fi
fi

# ============================================================
# 5. 安装 Gateway 守护进程
# ============================================================
header "🚀 配置开机自启..."

read -p "  是否安装 Gateway 开机自启守护进程? [Y/n] " -n 1 -r; echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then
  openclaw gateway --install-daemon 2>/dev/null && ok "守护进程安装成功" || warn "守护进程安装失败，可手动运行 'openclaw gateway'"
fi

# ============================================================
# 6. 完成
# ============================================================
echo ""
echo -e "${GREEN}${BOLD}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}${BOLD}║   🦞 OpenClaw 中文版安装完成！          ║${NC}"
echo -e "${GREEN}${BOLD}╚════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${CYAN}启动 Gateway:${NC}  openclaw gateway"
echo -e "  ${CYAN}打开界面:${NC}     http://127.0.0.1:18789"
echo -e "  ${CYAN}配置向导:${NC}     openclaw onboard"
echo -e "  ${CYAN}健康检查:${NC}     openclaw doctor"
echo ""

read -p "  是否现在启动 Gateway 并打开界面? [Y/n] " -n 1 -r; echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then
  log "启动 Gateway..."
  openclaw gateway &
  sleep 2
  
  # 打开浏览器
  URL="http://127.0.0.1:18789"
  if [ "$OS" = "macos" ]; then
    open "$URL"
  elif [ "$OS" = "linux" ]; then
    xdg-open "$URL" 2>/dev/null || echo -e "  请手动打开: ${CYAN}$URL${NC}"
  fi
  ok "Gateway 已启动，界面已在浏览器中打开"
fi
