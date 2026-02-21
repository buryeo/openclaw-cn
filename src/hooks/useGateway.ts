import { useState, useEffect, useRef, useCallback } from 'react'

export type GatewayStatus = 'connecting' | 'connected' | 'disconnected' | 'pairing'

export interface GatewayMessage {
  type: string
  [key: string]: unknown
}

function getGatewayConfig() {
  const params = new URLSearchParams(window.location.search)
  const urlGateway = params.get('gatewayUrl')
  const urlToken = params.get('token')
  if (urlGateway) {
    localStorage.setItem('gatewayUrl', urlGateway)
    params.delete('gatewayUrl'); params.delete('token')
    window.history.replaceState({}, '', window.location.pathname + (params.toString() ? '?' + params.toString() : ''))
  }
  if (urlToken) localStorage.setItem('gatewayToken', urlToken)
  return {
    url: localStorage.getItem('gatewayUrl') || 'ws://127.0.0.1:18789',
    token: localStorage.getItem('gatewayToken') || '',
  }
}

export function useGateway() {
  const [status, setStatus] = useState<GatewayStatus>('disconnected')
  const [messages, setMessages] = useState<GatewayMessage[]>([])
  const [config, setConfig] = useState(getGatewayConfig)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>()
  const pendingCallbacks = useRef<Map<string, (data: unknown) => void>>(new Map())

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return
    setStatus('connecting')
    try {
      const ws = new WebSocket(config.url)
      wsRef.current = ws
      ws.onopen = () => {
        ws.send(JSON.stringify({
          type: 'connect',
          params: { auth: { ...(config.token ? { token: config.token } : {}) }, clientInfo: { name: 'openclaw-cn', version: '1.0.0' } }
        }))
      }
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as GatewayMessage
          if (msg.type === 'connected') setStatus('connected')
          else if (msg.type === 'error' && (msg as {code?:string}).code === 'PAIRING_REQUIRED') setStatus('pairing')
          const msgId = (msg as {id?:string}).id
          if (msgId && pendingCallbacks.current.has(msgId)) {
            pendingCallbacks.current.get(msgId)!(msg)
            pendingCallbacks.current.delete(msgId)
          }
          setMessages(prev => [...prev.slice(-200), msg])
        } catch { /* ignore */ }
      }
      ws.onclose = (event) => {
        setStatus('disconnected'); wsRef.current = null
        if (event.code !== 1000) reconnectTimer.current = setTimeout(connect, 3000)
      }
      ws.onerror = () => setStatus('disconnected')
    } catch { setStatus('disconnected') }
  }, [config])

  useEffect(() => {
    connect()
    return () => { clearTimeout(reconnectTimer.current); wsRef.current?.close(1000) }
  }, [connect])

  const rpc = useCallback(<T = unknown>(method: string, params?: unknown): Promise<T> => {
    return new Promise((resolve, reject) => {
      if (wsRef.current?.readyState !== WebSocket.OPEN) { reject(new Error('未连接')); return }
      const id = `rpc-${Date.now()}-${Math.random().toString(36).slice(2)}`
      const timeout = setTimeout(() => { pendingCallbacks.current.delete(id); reject(new Error('RPC超时')) }, 15000)
      pendingCallbacks.current.set(id, (data) => {
        clearTimeout(timeout)
        const d = data as { error?: {message:string}; result?: T }
        if (d.error) reject(new Error(d.error.message)); else resolve(d.result as T)
      })
      wsRef.current.send(JSON.stringify({ id, type: method, ...((params as object) || {}) }))
    })
  }, [])

  const updateConfig = useCallback((newConfig: Partial<typeof config>) => {
    const updated = { ...config, ...newConfig }
    setConfig(updated)
    localStorage.setItem('gatewayUrl', updated.url)
    if (updated.token) localStorage.setItem('gatewayToken', updated.token)
    wsRef.current?.close()
  }, [config])

  return { status, messages, config, rpc, connect, disconnect: () => { clearTimeout(reconnectTimer.current); wsRef.current?.close(1000) }, updateConfig }
}
