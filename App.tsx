import { useState, useEffect, useRef, useCallback } from 'react'
import { useGateway, GatewayStatus } from './hooks/useGateway'

// ─── 全局样式 ────────────────────────────────────────────────
const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600&family=Noto+Sans+SC:wght@300;400;500;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:       #080b10;
  --surface:  #0d1117;
  --elevated: #131920;
  --hover:    #1a2332;
  --border:   #1c2a3a;
  --borderB:  #243447;
  --accent:   #00c8f0;
  --aD:       rgba(0,200,240,.12);
  --aG:       rgba(0,200,240,.22);
  --green:    #00dda8;
  --gD:       rgba(0,221,168,.12);
  --yellow:   #ffc947;
  --yD:       rgba(255,201,71,.12);
  --red:      #ff4560;
  --rD:       rgba(255,69,96,.12);
  --t1:       #dde5f0;
  --t2:       #6e8099;
  --t3:       #344a62;
  --mono:     'JetBrains Mono',monospace;
  --sans:     'Noto Sans SC',sans-serif;
  --r:        8px;
  --rL:       12px;
  --sw:       220px;
  --th:       38px;
  --ease:     .16s cubic-bezier(.4,0,.2,1);
}
body{font-family:var(--sans);background:var(--bg);color:var(--t1);font-size:14px;line-height:1.6;height:100vh;overflow:hidden}
::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:var(--borderB);border-radius:2px}
@keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes glow{0%,100%{box-shadow:0 0 6px var(--aG)}50%{box-shadow:0 0 18px var(--aG),0 0 32px rgba(0,200,240,.1)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
.fadeUp{animation:fadeUp .25s ease both}
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:var(--r);border:none;font-family:var(--sans);font-size:13px;font-weight:500;cursor:pointer;transition:all var(--ease);white-space:nowrap}
.btn-p{background:var(--accent);color:#000}.btn-p:hover{filter:brightness(1.12);transform:translateY(-1px)}
.btn-g{background:transparent;color:var(--t2);border:1px solid var(--border)}.btn-g:hover{background:var(--hover);color:var(--t1);border-color:var(--borderB)}
.btn-d{background:var(--rD);color:var(--red);border:1px solid rgba(255,69,96,.2)}.btn-d:hover{background:rgba(255,69,96,.2)}
.btn:disabled{opacity:.4;cursor:not-allowed;transform:none}
.tag{display:inline-flex;align-items:center;gap:3px;padding:2px 8px;border-radius:20px;font-size:11px;font-weight:500;font-family:var(--mono)}
.tg{background:var(--gD);color:var(--green)}.ty{background:var(--yD);color:var(--yellow)}.tr{background:var(--rD);color:var(--red)}.tb{background:var(--aD);color:var(--accent)}.tm{background:rgba(255,255,255,.04);color:var(--t3)}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--rL);transition:border-color var(--ease)}.card:hover{border-color:var(--borderB)}
.input{background:var(--elevated);border:1px solid var(--border);color:var(--t1);border-radius:var(--r);padding:8px 12px;font-family:var(--sans);font-size:13px;outline:none;transition:all var(--ease);width:100%}
.input:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--aD)}.input::placeholder{color:var(--t3)}
.sdot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
.sdot.on{background:var(--green);animation:glow 2.2s ease-in-out infinite}
.sdot.off{background:var(--t3)}
.sdot.co{background:var(--yellow);animation:pulse 1s ease-in-out infinite}
.toggle{position:relative;width:36px;height:20px;flex-shrink:0}
.toggle input{opacity:0;width:0;height:0}
.track{position:absolute;inset:0;border-radius:20px;background:var(--hover);border:1px solid var(--border);cursor:pointer;transition:all var(--ease)}
.track::after{content:'';position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--t2);transition:all var(--ease)}
.toggle input:checked+.track{background:var(--aD);border-color:var(--accent)}
.toggle input:checked+.track::after{transform:translateX(16px);background:var(--accent)}
.navItem{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:var(--r);cursor:pointer;transition:all var(--ease);color:var(--t2);font-size:13px;border:1px solid transparent;user-select:none}
.navItem:hover{background:var(--hover);color:var(--t1)}
.navItem.act{background:var(--aD);color:var(--accent);border-color:rgba(0,200,240,.15)}
.progress{height:4px;background:var(--hover);border-radius:2px;overflow:hidden}
.pFill{height:100%;border-radius:2px;background:var(--accent);transition:width .5s ease}
.divider{height:1px;background:var(--border);margin:14px 0}
.modal{position:fixed;inset:0;background:rgba(0,0,0,.72);backdrop-filter:blur(4px);z-index:100;display:flex;align-items:center;justify-content:center;animation:fadeUp .18s ease}
.modalBox{background:var(--surface);border:1px solid var(--borderB);border-radius:16px;padding:26px;min-width:400px;max-width:540px;animation:fadeUp .22s ease}
.toast{position:fixed;bottom:22px;right:22px;z-index:200;background:var(--elevated);border:1px solid var(--borderB);border-radius:var(--r);padding:11px 16px;display:flex;align-items:center;gap:9px;font-size:13px;box-shadow:0 8px 28px rgba(0,0,0,.45);animation:fadeUp .18s ease}
.msgUser{max-width:74%;padding:10px 14px;border-radius:var(--rL);font-size:13.5px;line-height:1.68;background:var(--aD);border:1px solid rgba(0,200,240,.18);margin-left:auto}
.msgBot{max-width:74%;padding:10px 14px;border-radius:var(--rL);font-size:13.5px;line-height:1.68;background:var(--elevated);border:1px solid var(--border)}
.codeBlock{background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px 14px;font-family:var(--mono);font-size:12px;color:#a8c5da;white-space:pre-wrap;word-break:break-all;margin:6px 0}
.spin{animation:spin .7s linear infinite}
.cursor{display:inline-block;width:8px;height:15px;background:var(--accent);border-radius:1px;animation:blink 1s step-end infinite;margin-left:2px;vertical-align:middle}
`

// ─── 图标 ────────────────────────────────────────────────────
const I = ({ n, s = 15, c = 'currentColor' }: { n: string; s?: number; c?: string }) => {
  const icons: Record<string, React.ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    chat: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>,
    skills: <><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M19.07 19.07l-1.41-1.41M4.93 19.07l1.41-1.41M21 12h-2M5 12H3M12 21v-2M12 5V3"/></>,
    key: <><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></>,
    zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>,
    wifi: <><path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/></>,
    wifioff: <><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 12.55a10.94 10.94 0 0 1 5.17-2.39M10.71 5.05A16 16 0 0 1 22.56 9M1.42 9a15.91 15.91 0 0 1 4.7-2.88M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/></>,
    check: <polyline points="20 6 9 17 4 12"/>,
    close: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    refresh: <><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    eyeoff: <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
    send: <><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></>,
    cpu: <><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></>,
    info: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></>,
    bell: <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    chevron: <polyline points="9 18 15 12 9 6"/>,
    link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></>,
    terminal: <><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></>,
    cron: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    log: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></>,
  }
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {icons[n]}
    </svg>
  )
}

// ─── Toast ────────────────────────────────────────────────────
interface ToastData { msg: string; type: 'green' | 'yellow' | 'blue' | 'red'; id: number }
const Toast = ({ data, onClose }: { data: ToastData; onClose: () => void }) => {
  useEffect(() => { const t = setTimeout(onClose, 3200); return () => clearTimeout(t) }, [onClose])
  const c = { green: 'var(--green)', yellow: 'var(--yellow)', blue: 'var(--accent)', red: 'var(--red)' }[data.type]
  return (
    <div className="toast">
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: c, flexShrink: 0 }} />
      <span>{data.msg}</span>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', marginLeft: 4 }}>
        <I n="close" s={12} />
      </button>
    </div>
  )
}

// ─── 连接状态覆盖层 ───────────────────────────────────────────
const ConnectionOverlay = ({ status, config, onUpdateConfig }: {
  status: GatewayStatus
  config: { url: string; token: string }
  onUpdateConfig: (c: Partial<typeof config>) => void
}) => {
  const [url, setUrl] = useState(config.url)
  const [token, setToken] = useState(config.token)
  const [showToken, setShowToken] = useState(false)

  if (status === 'connected') return null

  const msgs: Record<GatewayStatus, { icon: string; title: string; desc: string; color: string }> = {
    connecting: { icon: '⏳', title: '正在连接 Gateway...', desc: `连接到 ${config.url}`, color: 'var(--yellow)' },
    disconnected: { icon: '🔌', title: 'Gateway 未连接', desc: '请确保已运行 openclaw gateway', color: 'var(--red)' },
    pairing: { icon: '🔐', title: '需要设备配对', desc: '请运行: openclaw devices approve <requestId>', color: 'var(--yellow)' },
    connected: { icon: '', title: '', desc: '', color: '' },
  }
  const m = msgs[status]

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.85)', backdropFilter: 'blur(6px)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card fadeUp" style={{ padding: '32px 36px', maxWidth: 480, width: '90%', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>{m.icon}</div>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: m.color }}>{m.title}</h2>
        <p style={{ fontSize: 13, color: 'var(--t2)', marginBottom: 24, lineHeight: 1.7 }}>{m.desc}</p>

        {status === 'disconnected' && (
          <>
            <div style={{ background: 'var(--elevated)', borderRadius: 'var(--r)', padding: '14px 16px', textAlign: 'left', marginBottom: 20, border: '1px solid var(--border)' }}>
              <p style={{ fontSize: 12, color: 'var(--t2)', marginBottom: 8 }}>📋 启动命令</p>
              <code className="codeBlock" style={{ display: 'block', margin: 0 }}>openclaw gateway</code>
              <p style={{ fontSize: 12, color: 'var(--t3)', marginTop: 8 }}>首次安装：npm install -g openclaw@latest</p>
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--t2)', marginBottom: 6, textAlign: 'left' }}>Gateway 地址</label>
              <input className="input" value={url} onChange={e => setUrl(e.target.value)} placeholder="ws://127.0.0.1:18789" style={{ fontFamily: 'var(--mono)', fontSize: 12 }} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--t2)', marginBottom: 6, textAlign: 'left' }}>
                认证 Token（可选，本地连接不需要）
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input" type={showToken ? 'text' : 'password'} value={token} onChange={e => setToken(e.target.value)} placeholder="留空本地连接" style={{ fontFamily: 'var(--mono)', fontSize: 12 }} />
                <button className="btn btn-g" style={{ padding: '7px 10px' }} onClick={() => setShowToken(v => !v)}>
                  <I n={showToken ? 'eyeoff' : 'eye'} s={13} />
                </button>
              </div>
            </div>
            <button className="btn btn-p" style={{ width: '100%' }} onClick={() => onUpdateConfig({ url, token })}>
              <I n="refresh" s={13} /> 连接
            </button>
          </>
        )}

        {status === 'pairing' && (
          <div className="codeBlock" style={{ display: 'block', textAlign: 'left' }}>
            {`# 在终端执行：\nopenclaw devices list\nopenclaw devices approve <requestId>`}
          </div>
        )}

        {status === 'connecting' && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="spin" style={{ width: 32, height: 32, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%' }} />
          </div>
        )}
      </div>
    </div>
  )
}

// ─── 仪表盘页面 ───────────────────────────────────────────────
interface StatusData {
  model?: string
  uptime?: number
  tokensToday?: number
  tokensLimit?: number
  channels?: Array<{ name: string; enabled: boolean; messagesDay?: number }>
  sessions?: Array<{ key: string; model?: string; active?: boolean }>
}

const Dashboard = ({ rpc, status }: { rpc: <T>(m: string, p?: unknown) => Promise<T>; status: GatewayStatus }) => {
  const [data, setData] = useState<StatusData>({})
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (status !== 'connected') return
    try {
      const [gatewayStatus, sessionList] = await Promise.all([
        rpc<{model?: string; uptime?: number}>('status').catch(() => ({})),
        rpc<{sessions?: Array<{key:string; model?:string; active?:boolean}>}>('sessions.list').catch(() => ({})),
      ])
      setData({ ...gatewayStatus, ...(sessionList as object) })
    } catch { /* ignore */ }
    finally { setLoading(false) }
  }, [rpc, status])

  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t) }, [load])

  const cards = [
    { label: '网关状态', value: status === 'connected' ? '在线' : '离线', icon: 'wifi', color: status === 'connected' ? 'var(--green)' : 'var(--red)' },
    { label: '当前模型', value: data.model?.split('/').pop() || '未知', icon: 'cpu', color: 'var(--accent)' },
    { label: '活跃会话', value: String(data.sessions?.length ?? 0), icon: 'chat', color: 'var(--yellow)' },
    { label: '运行时长', value: data.uptime ? `${Math.floor(data.uptime / 3600)}h` : '--', icon: 'activity', color: 'var(--t2)' },
  ]

  return (
    <div className="fadeUp" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 13 }}>
        {cards.map((c, i) => (
          <div key={i} className="card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontSize: 11, color: 'var(--t2)', fontWeight: 500 }}>{c.label}</span>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: `${c.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <I n={c.icon} s={13} c={c.color} />
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--mono)', color: c.color }}>{loading ? '...' : c.value}</div>
          </div>
        ))}
      </div>

      {/* 会话列表 */}
      <div className="card" style={{ padding: '18px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span style={{ fontWeight: 600 }}>活跃会话</span>
          <button className="btn btn-g" style={{ fontSize: 11, padding: '4px 10px' }} onClick={load}>
            <I n="refresh" s={11} /> 刷新
          </button>
        </div>
        {data.sessions?.length ? (
          <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['会话 Key', '模型', '状态'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', letterSpacing: '.06em', borderBottom: '1px solid var(--border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.sessions.map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(28,42,58,.5)' }}>
                  <td style={{ padding: '11px 12px', fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent)' }}>{s.key}</td>
                  <td style={{ padding: '11px 12px', fontSize: 12, color: 'var(--t2)' }}>{s.model?.split('/').pop() || '--'}</td>
                  <td style={{ padding: '11px 12px' }}>
                    <span className={`tag ${s.active ? 'tg' : 'tm'}`}>{s.active ? '活跃' : '空闲'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--t3)', fontSize: 13 }}>
            {loading ? '加载中...' : '暂无活跃会话'}
          </div>
        )}
      </div>

      {/* 快速开始提示 */}
      {status === 'connected' && !data.sessions?.length && !loading && (
        <div style={{ padding: '14px 18px', background: 'var(--aD)', border: '1px solid rgba(0,200,240,.2)', borderRadius: 'var(--r)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <I n="info" s={14} c="var(--accent)" />
          <div style={{ fontSize: 12, color: 'var(--accent)', lineHeight: 1.7 }}>
            Gateway 已连接！在终端发送第一条消息开始使用：
            <code className="codeBlock" style={{ display: 'block', marginTop: 6, color: 'var(--t1)' }}>openclaw agent --message "你好" --thinking medium</code>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── 聊天页面 ─────────────────────────────────────────────────
interface ChatMsg { role: 'user' | 'assistant'; content: string; ts?: number }
interface ChatSession { key: string; messages: ChatMsg[]; model?: string }

const ChatPage = ({ rpc, messages: wsMessages }: { rpc: <T>(m: string, p?: unknown) => Promise<T>; messages: Array<{type:string;[k:string]:unknown}> }) => {
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [activeKey, setActiveKey] = useState<string>('')
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const loadSessions = useCallback(async () => {
    try {
      const res = await rpc<{ sessions?: Array<{ key: string; model?: string }> }>('sessions.list')
      if (res.sessions?.length) {
        setSessions(res.sessions.map(s => ({ ...s, messages: [] })))
        if (!activeKey && res.sessions[0]) setActiveKey(res.sessions[0].key)
      }
    } catch { /* ignore */ }
  }, [rpc, activeKey])

  const loadHistory = useCallback(async (key: string) => {
    try {
      const res = await rpc<{ messages?: ChatMsg[] }>('chat.history', { sessionKey: key })
      if (res.messages) {
        setSessions(prev => prev.map(s => s.key === key ? { ...s, messages: res.messages! } : s))
      }
    } catch { /* ignore */ }
  }, [rpc])

  useEffect(() => { loadSessions() }, [loadSessions])
  useEffect(() => { if (activeKey) loadHistory(activeKey) }, [activeKey, loadHistory])

  // 监听实时消息
  useEffect(() => {
    const last = wsMessages[wsMessages.length - 1]
    if (!last || last.type !== 'chat') return
    const ev = last as { sessionKey?: string; delta?: string; message?: ChatMsg }
    if (ev.sessionKey === activeKey && ev.message) {
      setSessions(prev => prev.map(s => s.key === activeKey ? { ...s, messages: [...s.messages, ev.message!] } : s))
    }
  }, [wsMessages, activeKey])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [sessions, activeKey])

  const send = async () => {
    if (!input.trim() || sending || !activeKey) return
    setSending(true)
    const userMsg: ChatMsg = { role: 'user', content: input, ts: Date.now() }
    setSessions(prev => prev.map(s => s.key === activeKey ? { ...s, messages: [...s.messages, userMsg] } : s))
    setInput('')
    try {
      await rpc('chat.send', { sessionKey: activeKey, message: input })
    } catch (e) {
      setSessions(prev => prev.map(s => s.key === activeKey ? { ...s, messages: [...s.messages, { role: 'assistant', content: `错误：${(e as Error).message}` }] } : s))
    }
    setSending(false)
  }

  const activeSession = sessions.find(s => s.key === activeKey)

  return (
    <div className="fadeUp" style={{ display: 'flex', gap: 14, height: '100%' }}>
      {/* 会话列表 */}
      <div style={{ width: 220, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button className="btn btn-p" style={{ width: '100%', fontSize: 12 }} onClick={loadSessions}>
          <I n="refresh" s={12} /> 刷新会话
        </button>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
          {sessions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--t3)', fontSize: 12 }}>暂无会话<br />通过终端发消息开始</div>
          ) : sessions.map(s => (
            <div key={s.key} onClick={() => setActiveKey(s.key)} style={{
              padding: '10px 12px', borderRadius: 'var(--r)', cursor: 'pointer',
              background: activeKey === s.key ? 'var(--aD)' : 'var(--surface)',
              border: `1px solid ${activeKey === s.key ? 'rgba(0,200,240,.2)' : 'var(--border)'}`,
              transition: 'all var(--ease)'
            }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: activeKey === s.key ? 'var(--accent)' : 'var(--t2)', marginBottom: 3 }}>{s.key}</div>
              <div style={{ fontSize: 11, color: 'var(--t3)' }}>{s.model?.split('/').pop() || '--'} · {s.messages.length} 条</div>
            </div>
          ))}
        </div>
      </div>

      {/* 聊天区域 */}
      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {activeSession ? (
          <>
            <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="tag tb" style={{ fontFamily: 'var(--mono)', fontSize: 10 }}>{activeSession.key}</span>
                {activeSession.model && <span style={{ fontSize: 11, color: 'var(--t3)' }}>{activeSession.model.split('/').pop()}</span>}
              </div>
              <button className="btn btn-g" style={{ fontSize: 11, padding: '4px 9px' }} onClick={() => rpc('chat.abort', { sessionKey: activeKey })}>
                停止
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {activeSession.messages.map((msg, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: 3 }}>
                  <span style={{ fontSize: 11, color: 'var(--t3)', paddingInline: 4 }}>{msg.role === 'user' ? '你' : '🦞 OpenClaw'}</span>
                  <div className={msg.role === 'user' ? 'msgUser' : 'msgBot'} style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                </div>
              ))}
              {sending && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
                  <span style={{ fontSize: 11, color: 'var(--t3)' }}>🦞 OpenClaw</span>
                  <div className="msgBot"><span className="cursor" /></div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div style={{ padding: '14px 18px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
              <input className="input" value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
                placeholder="输入消息... (Enter 发送，Shift+Enter 换行)" disabled={sending} />
              <button className="btn btn-p" onClick={send} disabled={sending || !input.trim()}>
                <I n="send" s={13} />
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--t3)' }}>
            <I n="chat" s={40} />
            <span style={{ fontSize: 13 }}>选择一个会话或在终端发起对话</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── 技能管理页面 ─────────────────────────────────────────────
interface Skill { name: string; enabled: boolean; description?: string; version?: string; category?: string; hasApiKey?: boolean }

const SkillsPage = ({ rpc, showToast }: { rpc: <T>(m: string, p?: unknown) => Promise<T>; showToast: (msg: string, type?: ToastData['type']) => void }) => {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await rpc<{ skills?: Skill[] }>('skills.list')
      if (res.skills) setSkills(res.skills)
    } catch { /* ignore */ }
    finally { setLoading(false) }
  }, [rpc])

  useEffect(() => { load() }, [load])

  const toggle = async (name: string, enabled: boolean) => {
    try {
      await rpc('skills.toggle', { name, enabled })
      setSkills(prev => prev.map(s => s.name === name ? { ...s, enabled } : s))
      showToast(enabled ? `已启用「${name}」` : `已禁用「${name}」`, enabled ? 'green' : 'yellow')
    } catch (e) {
      showToast(`操作失败：${(e as Error).message}`, 'red')
    }
  }

  const filtered = skills.filter(s =>
    search === '' || s.name.toLowerCase().includes(search.toLowerCase()) || s.description?.includes(search)
  )

  return (
    <div className="fadeUp" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <input className="input" placeholder="搜索技能..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 34 }} />
          <I n="search" s={13} c="var(--t3)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' } as React.CSSProperties} />
        </div>
        <button className="btn btn-g" onClick={load}><I n="refresh" s={13} /> 刷新</button>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        {[
          { label: '已安装', val: skills.length, c: 'var(--t1)' },
          { label: '已启用', val: skills.filter(s => s.enabled).length, c: 'var(--green)' },
          { label: '已禁用', val: skills.filter(s => !s.enabled).length, c: 'var(--t3)' },
        ].map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px', background: 'var(--surface)', borderRadius: 'var(--r)', border: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700, color: item.c }}>{item.val}</span>
            <span style={{ fontSize: 12, color: 'var(--t3)' }}>{item.label}</span>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--t3)' }}>加载中...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--t3)' }}>
          {skills.length === 0 ? '未找到技能数据，请检查 Gateway 连接' : '无匹配技能'}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>
          {filtered.map((skill, i) => (
            <div key={i} className="card" style={{ padding: '16px 18px', opacity: skill.enabled ? 1 : .65, transition: 'all var(--ease)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{skill.name}</span>
                    {skill.version && <span className="tag tm" style={{ fontSize: 10 }}>v{skill.version}</span>}
                  </div>
                  {skill.category && <span className="tag tm" style={{ fontSize: 10 }}>{skill.category}</span>}
                </div>
                <label className="toggle">
                  <input type="checkbox" checked={skill.enabled} onChange={e => toggle(skill.name, e.target.checked)} />
                  <span className="track" />
                </label>
              </div>
              <p style={{ fontSize: 12, color: 'var(--t2)', lineHeight: 1.6 }}>{skill.description || '暂无描述'}</p>
              {skill.hasApiKey && <div style={{ marginTop: 10 }}><span className="tag ty" style={{ fontSize: 10 }}>需要 API Key</span></div>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── 设置页面 ─────────────────────────────────────────────────
const SettingsPage = ({ config, onUpdateConfig, rpc, showToast }: {
  config: { url: string; token: string }
  onUpdateConfig: (c: Partial<typeof config>) => void
  rpc: <T>(m: string, p?: unknown) => Promise<T>
  showToast: (msg: string, type?: ToastData['type']) => void
}) => {
  const [url, setUrl] = useState(config.url)
  const [token, setToken] = useState(config.token)
  const [showToken, setShowToken] = useState(false)
  const [rawConfig, setRawConfig] = useState('')
  const [loadingCfg, setLoadingCfg] = useState(false)
  const [savingCfg, setSavingCfg] = useState(false)

  const loadConfig = useCallback(async () => {
    setLoadingCfg(true)
    try {
      const res = await rpc<{ config?: unknown }>('config.get')
      if (res.config) setRawConfig(JSON.stringify(res.config, null, 2))
    } catch { showToast('加载配置失败', 'red') }
    finally { setLoadingCfg(false) }
  }, [rpc, showToast])

  useEffect(() => { loadConfig() }, [loadConfig])

  const saveConfig = async () => {
    setSavingCfg(true)
    try {
      const parsed = JSON.parse(rawConfig)
      await rpc('config.set', { config: parsed })
      showToast('配置已保存，重启 Gateway 后生效', 'green')
    } catch (e) {
      showToast(`保存失败：${(e as Error).message}`, 'red')
    }
    setSavingCfg(false)
  }

  const restart = async () => {
    try {
      await rpc('update.run', { restart: true })
      showToast('Gateway 正在重启...', 'yellow')
    } catch { showToast('重启失败，请手动重启', 'red') }
  }

  return (
    <div className="fadeUp" style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 660 }}>
      {/* 连接设置 */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Gateway 连接</h3>
        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--t2)', marginBottom: 6 }}>WebSocket 地址</label>
          <input className="input" value={url} onChange={e => setUrl(e.target.value)} style={{ fontFamily: 'var(--mono)', fontSize: 12 }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--t2)', marginBottom: 6 }}>认证 Token（本地连接可留空）</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="input" type={showToken ? 'text' : 'password'} value={token} onChange={e => setToken(e.target.value)} style={{ fontFamily: 'var(--mono)', fontSize: 12 }} />
            <button className="btn btn-g" style={{ padding: '7px 10px' }} onClick={() => setShowToken(v => !v)}><I n={showToken ? 'eyeoff' : 'eye'} s={13} /></button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-p" onClick={() => { onUpdateConfig({ url, token }); showToast('连接配置已更新', 'green') }}>
            <I n="refresh" s={12} /> 应用并重连
          </button>
          <button className="btn btn-g" onClick={() => { setUrl('ws://127.0.0.1:18789'); setToken('') }}>恢复默认</button>
          <button className="btn btn-d" onClick={restart}><I n="refresh" s={12} /> 重启 Gateway</button>
        </div>
      </div>

      {/* 配置文件编辑器 */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600 }}>配置文件 (~/.openclaw/openclaw.json)</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-g" style={{ fontSize: 12 }} onClick={loadConfig}><I n="refresh" s={11} /> 重新加载</button>
            <button className="btn btn-p" style={{ fontSize: 12 }} onClick={saveConfig} disabled={savingCfg}>
              {savingCfg ? '保存中...' : '保存配置'}
            </button>
          </div>
        </div>
        <textarea
          value={loadingCfg ? '加载中...' : rawConfig}
          onChange={e => setRawConfig(e.target.value)}
          disabled={loadingCfg}
          style={{
            width: '100%', minHeight: 280, background: 'var(--bg)', border: '1px solid var(--border)',
            color: '#a8c5da', borderRadius: 'var(--r)', padding: '12px 14px',
            fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.6, outline: 'none', resize: 'vertical',
            transition: 'border-color var(--ease)'
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--accent)' }}
          onBlur={e => { e.target.style.borderColor = 'var(--border)' }}
        />
        <p style={{ fontSize: 11, color: 'var(--t3)', marginTop: 8 }}>
          保存后运行「重启 Gateway」使配置生效。完整配置文档：docs.openclaw.ai/gateway/configuration
        </p>
      </div>

      {/* 关于 */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 28 }}>🦞</span>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>OpenClaw 中文版</div>
            <div style={{ fontSize: 11, color: 'var(--t3)', fontFamily: 'var(--mono)' }}>v1.0.0 · 基于官方 Control UI 增强</div>
          </div>
        </div>
        <a href="https://github.com/openclaw/openclaw" target="_blank" rel="noreferrer" className="btn btn-g" style={{ fontSize: 12 }}>
          <I n="link" s={12} /> 官方仓库
        </a>
      </div>
    </div>
  )
}

// ─── 日志页面 ─────────────────────────────────────────────────
const LogsPage = ({ rpc }: { rpc: <T>(m: string, p?: unknown) => Promise<T> }) => {
  const [logs, setLogs] = useState<string[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await rpc<{ lines?: string[] }>('logs.tail', { lines: 200 })
      if (res.lines) setLogs(res.lines)
    } catch { setLogs(['无法获取日志，请检查 Gateway 连接']) }
    finally { setLoading(false) }
  }, [rpc])

  useEffect(() => { load() }, [load])
  useEffect(() => { bottomRef.current?.scrollIntoView() }, [logs])

  const filtered = filter ? logs.filter(l => l.toLowerCase().includes(filter.toLowerCase())) : logs
  const getColor = (line: string) => {
    if (/error|err|fail/i.test(line)) return 'var(--red)'
    if (/warn|warning/i.test(line)) return 'var(--yellow)'
    if (/info|connect|start/i.test(line)) return 'var(--accent)'
    return 'var(--t2)'
  }

  return (
    <div className="fadeUp" style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <input className="input" placeholder="过滤日志..." value={filter} onChange={e => setFilter(e.target.value)} style={{ paddingLeft: 34 }} />
          <I n="search" s={13} c="var(--t3)" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' } as React.CSSProperties} />
        </div>
        <button className="btn btn-g" onClick={load} disabled={loading}><I n="refresh" s={13} /> {loading ? '加载中' : '刷新'}</button>
        <button className="btn btn-g" onClick={() => { const t = filtered.join('\n'); navigator.clipboard?.writeText(t) }}>
          <I n="download" s={13} /> 复制
        </button>
      </div>
      <div className="card" style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.7 }}>
        {filtered.map((line, i) => (
          <div key={i} style={{ color: getColor(line), padding: '1px 0', borderBottom: '1px solid rgba(28,42,58,.3)' }}>{line}</div>
        ))}
        <div ref={bottomRef} />
        {filtered.length === 0 && <div style={{ color: 'var(--t3)', textAlign: 'center', padding: '30px 0' }}>暂无日志</div>}
      </div>
    </div>
  )
}

// ─── 主 App ───────────────────────────────────────────────────
export default function App() {
  const { status, messages, config, rpc, connect, updateConfig } = useGateway()
  const [page, setPage] = useState('dashboard')
  const [toast, setToast] = useState<ToastData | null>(null)

  const showToast = useCallback((msg: string, type: ToastData['type'] = 'blue') => {
    setToast({ msg, type, id: Date.now() })
  }, [])

  const nav = [
    { id: 'dashboard', label: '仪表盘', icon: 'dashboard' },
    { id: 'chat', label: '对话', icon: 'chat' },
    { id: 'skills', label: '技能', icon: 'skills' },
    { id: 'logs', label: '日志', icon: 'log' },
    { id: 'settings', label: '设置', icon: 'settings' },
  ]

  const statusMap: Record<GatewayStatus, { label: string; cls: string }> = {
    connected:    { label: '已连接', cls: 'on' },
    connecting:   { label: '连接中', cls: 'co' },
    disconnected: { label: '未连接', cls: 'off' },
    pairing:      { label: '待配对', cls: 'co' },
  }
  const st = statusMap[status]

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: STYLE }} />
      <ConnectionOverlay status={status} config={config} onUpdateConfig={updateConfig} />

      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* 标题栏 */}
        <div style={{ height: 'var(--th)', background: 'var(--bg)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 16px', flexShrink: 0, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 18 }}>🦞</span>
            <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '.02em' }}>OpenClaw</span>
            <span style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'var(--mono)', background: 'var(--aD)', padding: '1px 7px', borderRadius: 20 }}>中文版</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className={`sdot ${st.cls}`} />
            <span style={{ fontSize: 12, color: 'var(--t2)', fontFamily: 'var(--mono)' }}>{st.label}</span>
            {status === 'disconnected' && (
              <button className="btn btn-g" style={{ fontSize: 11, padding: '4px 9px' }} onClick={connect}>
                <I n="refresh" s={11} /> 重连
              </button>
            )}
          </div>
        </div>

        {/* 主体 */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* 侧边栏 */}
          <div style={{ width: 'var(--sw)', flexShrink: 0, background: 'var(--surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', padding: '10px 8px' }}>
            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {nav.map(item => (
                <div key={item.id} className={`navItem ${page === item.id ? 'act' : ''}`} onClick={() => setPage(item.id)}>
                  <I n={item.icon} s={15} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                </div>
              ))}
            </nav>

            {/* 底部连接状态 */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <div style={{
                padding: '8px 10px', borderRadius: 'var(--r)', display: 'flex', alignItems: 'center', gap: 8,
                background: status === 'connected' ? 'var(--gD)' : 'rgba(255,255,255,.02)',
                border: `1px solid ${status === 'connected' ? 'rgba(0,221,168,.15)' : 'var(--border)'}`,
              }}>
                <I n={status === 'connected' ? 'wifi' : 'wifioff'} s={12} c={status === 'connected' ? 'var(--green)' : 'var(--t3)'} />
                <span style={{ fontSize: 11, color: status === 'connected' ? 'var(--green)' : 'var(--t3)' }}>
                  {config.url.replace('ws://', '').replace('wss://', '')}
                </span>
              </div>
            </div>
          </div>

          {/* 内容区 */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ height: 50, borderBottom: '1px solid var(--border)', padding: '0 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <I n={nav.find(n => n.id === page)?.icon || 'dashboard'} s={16} c="var(--accent)" />
                <span style={{ fontWeight: 600, fontSize: 15 }}>{nav.find(n => n.id === page)?.label}</span>
              </div>
              <span style={{ fontSize: 11, color: 'var(--t3)', fontFamily: 'var(--mono)' }}>{new Date().toLocaleString('zh-CN')}</span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: page === 'chat' ? '14px 20px' : '18px 22px', display: 'flex', flexDirection: 'column' }}>
              {page === 'dashboard' && <Dashboard rpc={rpc} status={status} />}
              {page === 'chat'      && <ChatPage rpc={rpc} messages={messages} />}
              {page === 'skills'    && <SkillsPage rpc={rpc} showToast={showToast} />}
              {page === 'logs'      && <LogsPage rpc={rpc} />}
              {page === 'settings'  && <SettingsPage config={config} onUpdateConfig={updateConfig} rpc={rpc} showToast={showToast} />}
            </div>
          </div>
        </div>
      </div>

      {toast && <Toast key={toast.id} data={toast} onClose={() => setToast(null)} />}
    </>
  )
}
