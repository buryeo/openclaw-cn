# OpenClaw 中文版 - Windows 一键安装脚本 (PowerShell)
# 以管理员身份运行: Set-ExecutionPolicy Bypass -Scope Process -Force; .\scripts\install.ps1

$ErrorActionPreference = "Stop"
$VERSION = "1.0.0"

function Write-Header { param($msg) Write-Host "`n$msg" -ForegroundColor Cyan -NoNewline; Write-Host "" }
function Write-Ok     { param($msg) Write-Host "✓ $msg" -ForegroundColor Green }
function Write-Warn   { param($msg) Write-Host "⚠ $msg" -ForegroundColor Yellow }
function Write-Log    { param($msg) Write-Host "[openclaw-cn] $msg" -ForegroundColor Cyan }

Write-Host @"
   ___                  ____ _               
  / _ \ _ __   ___ _ __|  _ \ | __ ___      __
 | | | | '_ \ / _ \ '_ \ |_) | |/ _`  \ \ /\ / /
 | |_| | |_) |  __/ | | |  __/| | (_| |\ V  V / 
  \___/| .__/ \___|_| |_|_|  |_|_|\__,_| \_/\_/  
       |_|    中文版 v$VERSION  🦞
"@ -ForegroundColor Cyan

# 检查 Node.js
Write-Header "🔍 检查环境..."
try {
    $nodeVer = node --version
    $nodeMajor = [int]($nodeVer -replace 'v(\d+).*', '$1')
    if ($nodeMajor -ge 22) {
        Write-Ok "Node.js $nodeVer (>= v22 ✓)"
    } else {
        Write-Warn "Node.js $nodeVer 版本过低，需要 >= v22，正在安装..."
        winget install OpenJS.NodeJS.LTS
    }
} catch {
    Write-Warn "未检测到 Node.js，正在安装..."
    winget install OpenJS.NodeJS.LTS
    $env:PATH = [System.Environment]::GetEnvironmentVariable("PATH", "Machine")
}

# 安装 pnpm
try {
    $pnpmVer = pnpm --version
    Write-Ok "pnpm $pnpmVer"
    $PKG = "pnpm"
} catch {
    Write-Log "安装 pnpm..."
    npm install -g pnpm
    $PKG = "pnpm"
}

# 安装 OpenClaw
Write-Header "📦 安装 OpenClaw..."
try {
    $ocVer = openclaw --version
    Write-Ok "OpenClaw 已安装: $ocVer"
    $update = Read-Host "是否更新到最新版本? [y/N]"
    if ($update -eq 'y') { & $PKG install -g openclaw@latest }
} catch {
    Write-Log "安装 OpenClaw (请稍候)..."
    & $PKG install -g openclaw@latest
    Write-Ok "OpenClaw 安装完成"
}

# 构建并替换 UI
Write-Header "🎨 安装中文界面..."
$scriptDir = Split-Path -Parent $PSScriptRoot
Set-Location $scriptDir

Write-Log "安装依赖..."
& $PKG install

Write-Log "构建中文界面..."
& $PKG run build

# 查找 OpenClaw 安装目录
$ocDist = node -e @"
const path = require('path');
const {execSync} = require('child_process');
const npmRoot = execSync('npm root -g', {encoding:'utf8'}).trim();
const p = path.join(npmRoot, 'openclaw', 'dist', 'control-ui');
const fs = require('fs');
if (fs.existsSync(path.dirname(p))) { process.stdout.write(p); }
"@

if ($ocDist -and (Test-Path (Split-Path $ocDist))) {
    Write-Log "找到 OpenClaw UI 目录: $ocDist"
    if ((Test-Path $ocDist) -and -not (Test-Path "${ocDist}.original")) {
        Copy-Item $ocDist "${ocDist}.original" -Recurse
        Write-Ok "原版 UI 已备份"
    }
    Remove-Item $ocDist -Recurse -Force -ErrorAction SilentlyContinue
    Copy-Item "$scriptDir\dist" $ocDist -Recurse
    Write-Ok "中文界面已部署"
} else {
    Write-Warn "未能自动定位 OpenClaw 目录，请手动复制 dist\ 到 OpenClaw 的 dist\control-ui\"
}

# 配置向导
Write-Header "⚙️  首次配置..."
$configPath = "$env:USERPROFILE\.openclaw\openclaw.json"
if (-not (Test-Path $configPath)) {
    New-Item -ItemType Directory -Path "$env:USERPROFILE\.openclaw" -Force | Out-Null
    Write-Host "`n  选择 AI 提供商:"
    Write-Host "  1) Anthropic Claude (推荐)"
    Write-Host "  2) OpenAI GPT"  
    Write-Host "  3) DeepSeek (国内推荐)"
    Write-Host "  4) 稍后配置"
    $choice = Read-Host "  请选择 [1-4]"
    
    $model = switch ($choice) {
        "1" { "anthropic/claude-opus-4-6" }
        "2" { "openai/gpt-4o" }
        "3" { "deepseek/deepseek-chat" }
        default { $null }
    }
    
    if ($model) {
        @{ agent = @{ model = $model } } | ConvertTo-Json | Set-Content $configPath
        Write-Ok "配置文件已创建"
    }
}

# 启动
Write-Host "`n" 
Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║   🦞 OpenClaw 中文版安装完成！          ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Green
Write-Host "`n  启动界面: openclaw gateway" -ForegroundColor Cyan
Write-Host "  浏览器地址: http://127.0.0.1:18789`n" -ForegroundColor Cyan

$start = Read-Host "是否现在启动? [Y/n]"
if ($start -ne 'n') {
    Start-Process "openclaw" -ArgumentList "gateway" -WindowStyle Minimized
    Start-Sleep 2
    Start-Process "http://127.0.0.1:18789"
    Write-Ok "已启动！"
}
