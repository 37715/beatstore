import React from 'react'
import { createRoot, Root } from 'react-dom/client'
import BeatstoreMenuStatic from '../components/ui/beatstore-menu-static'

export type BeatstoreMenuWidgetOptions = {
  backgroundColor?: string
  primaryColor?: string
  accentColor?: string
  /**
   * If omitted, the widget will read/write localStorage key "beatstore-view-mode".
   */
  isCompact?: boolean
  /**
   * Optional font-family applied to the widget.
   * Defaults to 'inherit' so it matches the host page.
   */
  fontFamily?: string
  /**
   * z-index for the menu header/panel. Defaults to 9999.
   */
  zIndex?: number
  /**
   * Override navigation handling.
   */
  onNavigate?: (href: string) => void
}

type MountState = {
  root: Root
  container: HTMLElement
}

const ROOT_KEY = '__beatstoreMenuRoot'

function getStoredCompact(): boolean {
  try {
    return localStorage.getItem('beatstore-view-mode') === 'compact'
  } catch {
    return false
  }
}

function setStoredCompact(isCompact: boolean) {
  try {
    localStorage.setItem('beatstore-view-mode', isCompact ? 'compact' : 'comfy')
  } catch {
    // ignore
  }
}

export function mountBeatstoreMenu(container: HTMLElement, options: BeatstoreMenuWidgetOptions = {}) {
  if (!container) throw new Error('mountBeatstoreMenu: container is required')

  // Re-mount safety: unmount existing instance in this container.
  unmountBeatstoreMenu(container)

  const {
    backgroundColor = '#f2e9e4',
    primaryColor = '#22223b',
    accentColor = '#9a8c98',
    fontFamily = 'inherit',
    zIndex = 9999,
    onNavigate
  } = options

  const initialCompact = typeof options.isCompact === 'boolean' ? options.isCompact : getStoredCompact()

  const App = () => {
    const [isCompact, setIsCompact] = React.useState(initialCompact)
    return (
      <BeatstoreMenuStatic
        backgroundColor={backgroundColor}
        primaryColor={primaryColor}
        accentColor={accentColor}
        isCompact={isCompact}
        onToggleCompact={() => {
          setIsCompact(v => {
            const next = !v
            setStoredCompact(next)
            return next
          })
        }}
        onNavigate={onNavigate}
        fontFamily={fontFamily}
        zIndex={zIndex}
      />
    )
  }

  const root = createRoot(container)
  ;(container as any)[ROOT_KEY] = { root, container } satisfies MountState
  root.render(<App />)
}

export function unmountBeatstoreMenu(container: HTMLElement) {
  const state = (container as any)[ROOT_KEY] as MountState | undefined
  if (state?.root) {
    state.root.unmount()
    delete (container as any)[ROOT_KEY]
  }
}

// Attach to window for plain <script> usage.
declare global {
  interface Window {
    mountBeatstoreMenu?: typeof mountBeatstoreMenu
    unmountBeatstoreMenu?: typeof unmountBeatstoreMenu
  }
}

window.mountBeatstoreMenu = mountBeatstoreMenu
window.unmountBeatstoreMenu = unmountBeatstoreMenu

