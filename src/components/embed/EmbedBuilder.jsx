import { useCallback, useEffect, useRef, useState } from 'react'
import EditorPanel from './EditorPanel'
import LivePreview from './LivePreview'
import ScriptPanel from './ScriptPanel'
import { SHARE_PARAM, useEmbedBuilder } from '../../hooks/useEmbedBuilder'
import {
  configHasContent,
  stripIds,
} from '../../services/embedConfig'
import { encodeShareConfig } from '../../services/embedScriptGenerator'

const MAX_SHARE_URL = 7000

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  }
}

export default function EmbedBuilder() {
  const builder = useEmbedBuilder()
  const { config, script, validation } = builder
  const [toast, setToast] = useState(null)
  const [copied, setCopied] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    document.title = 'Embed Builder — Expel'
    const url = new URL(window.location.href)
    if (url.searchParams.has(SHARE_PARAM)) {
      url.searchParams.delete(SHARE_PARAM)
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
    }
    return () => {
      document.title = "Expel — Discord's Premier All-in-One App"
    }
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const notify = useCallback((message, tone = 'ok') => {
    window.clearTimeout(timer.current)
    setToast({ message, tone })
    timer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const flashCopied = useCallback((kind) => {
    setCopied(kind)
    window.setTimeout(() => setCopied(null), 1800)
  }, [])

  const handleCopyScript = useCallback(async () => {
    if (!validation.valid) {
      notify('Fix the script errors before copying.', 'error')
      return
    }
    const ok = await copyText(script)
    if (ok) {
      flashCopied('script')
      notify('Script copied to your clipboard.')
    } else {
      notify('Could not access the clipboard.', 'error')
    }
  }, [flashCopied, notify, script, validation.valid])

  const handleCopyLink = useCallback(async () => {
    const encoded = encodeShareConfig(config, stripIds(config))
    const url = `${window.location.origin}${window.location.pathname}?c=${encoded}`
    if (url.length > MAX_SHARE_URL) {
      notify('This build is too large for a link. Use the script or download instead.', 'error')
      return
    }
    const ok = await copyText(url)
    if (ok) {
      flashCopied('link')
      notify('Share link copied. It restores this exact build.')
    } else {
      notify('Could not access the clipboard.', 'error')
    }
  }, [config, flashCopied, notify])

  const handleDownload = useCallback(() => {
    if (!validation.valid) {
      notify('Fix the script errors before downloading.', 'error')
      return
    }
    const blob = new Blob([script], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'expel-embed.txt'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    notify('Downloaded expel-embed.txt.')
  }, [notify, script, validation.valid])

  const handleReset = useCallback(() => {
    if (
      configHasContent(config) &&
      !window.confirm('Start over? This clears the current embed builder content.')
    ) {
      return
    }
    builder.reset()
    window.history.replaceState(null, '', window.location.pathname)
    notify('Editor cleared.')
  }, [builder, config, notify])

  return (
    <main className="embed-page">
      <div className="embed-shell">
        <div className="embed-grid">
          <EditorPanel builder={builder} onReset={handleReset} />
          <div className="embed-side">
            <LivePreview config={config} />
            <ScriptPanel
              script={script}
              validation={validation}
              onCopy={handleCopyScript}
              onCopyLink={handleCopyLink}
              onDownload={handleDownload}
              copied={copied}
            />
          </div>
        </div>
      </div>

      <div className={`toast ${toast ? 'is-visible' : ''} ${toast?.tone === 'error' ? 'is-error' : ''}`} role="status" aria-live="polite">
        {toast?.message}
      </div>
    </main>
  )
}
