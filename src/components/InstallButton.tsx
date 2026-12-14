'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const noopSubscribe = () => () => {}
const detectStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true
const detectIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent)

export function InstallButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [justInstalled, setJustInstalled] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  // No servidor o valor e `false`; no cliente le o navegador sem causar setState em efeito
  const standalone = useSyncExternalStore(noopSubscribe, detectStandalone, () => false)
  const isIos = useSyncExternalStore(noopSubscribe, detectIos, () => false)
  const installed = standalone || justInstalled

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setJustInstalled(true)
      setDeferred(null)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed || (!deferred && !isIos)) return null

  async function install() {
    if (deferred) {
      await deferred.prompt()
      await deferred.userChoice
      setDeferred(null)
    } else {
      setShowHelp(true)
    }
  }

  return (
    <>
      <button
        id="btn-instalar"
        onClick={install}
        className="rounded-full bg-accent-strong px-4 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
      >
        Instalar app
      </button>

      {showHelp &&
        createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setShowHelp(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="fade-up w-full max-w-sm rounded-3xl border border-border bg-surface p-6">
            <h2 id="ios-title" className="text-lg font-semibold">
              Instalar no iPhone / iPad
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted">
              <li>
                Toque no botão <strong className="text-foreground">Compartilhar</strong> do Safari.
              </li>
              <li>
                Escolha <strong className="text-foreground">Adicionar à Tela de Início</strong>.
              </li>
              <li>
                Confirme em <strong className="text-foreground">Adicionar</strong>.
              </li>
            </ol>
            <button
              onClick={() => setShowHelp(false)}
              className="mt-5 w-full rounded-full border border-border py-2.5 text-sm text-muted hover:text-foreground"
            >
              Entendi
            </button>
          </div>
        </div>,
          document.body
        )}
    </>
  )
}
