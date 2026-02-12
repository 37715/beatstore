import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StaggeredMenu from '../../../@/components/StaggeredMenu'
import '../../../@/components/StaggeredMenu.css'

type BeatstoreMenuProps = {
  storeName: string
  backgroundColor: string
  primaryColor: string
  accentColor: string
  isCompact: boolean
  onToggleCompact: () => void
}

export default function BeatstoreMenu({
  storeName,
  backgroundColor,
  primaryColor,
  accentColor,
  isCompact,
  onToggleCompact
}: BeatstoreMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const menuItems = [
    { label: isCompact ? 'Compact' : 'Comfy', link: '#compact', ariaLabel: 'Toggle view mode' },
    { label: 'About Us', link: '/about', ariaLabel: 'About us' },
    { label: 'Settings', link: '/settings', ariaLabel: 'Settings' },
    { label: 'Support', link: '/support', ariaLabel: 'Support' },
    { label: 'Sign Out', link: '/', ariaLabel: 'Sign out' }
  ]

  const handleMenuClose = () => {
    setIsOpen(false)
    // Trigger click on toggle button to close menu
    const toggleButton = document.querySelector('.beatstore-menu-wrapper .sm-toggle') as HTMLButtonElement
    if (toggleButton) {
      toggleButton.click()
    }
  }

  const handleMenuItemClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    const linkElement = target.closest('a')

    if (!linkElement) return

    const href = linkElement.getAttribute('href')

    if (href === '#compact') {
      e.preventDefault()
      onToggleCompact()
    } else if (href && href.startsWith('/')) {
      e.preventDefault()
      navigate(href)
    }
  }

  return (
    <div className="beatstore-menu-wrapper">
      {isOpen && (
        <div
          ref={overlayRef}
          className="menu-overlay"
          onClick={handleMenuClose}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.3)',
            backdropFilter: 'blur(2px)',
            zIndex: 5,
            pointerEvents: 'auto'
          }}
        />
      )}
      <style>{`
        .beatstore-menu-wrapper .staggered-menu-wrapper {
          --sm-accent: ${accentColor};
        }

        .beatstore-menu-wrapper .staggered-menu-wrapper.fixed-wrapper {
          pointer-events: none !important;
        }

        .beatstore-menu-wrapper .staggered-menu-header {
          pointer-events: none !important;
        }

        .beatstore-menu-wrapper .sm-toggle {
          pointer-events: auto !important;
        }

        .beatstore-menu-wrapper .staggered-menu-wrapper[data-open] .staggered-menu-panel,
        .beatstore-menu-wrapper .staggered-menu-wrapper[data-open] .sm-prelayers {
          pointer-events: auto !important;
        }

        .beatstore-menu-wrapper .staggered-menu-panel {
          background: ${backgroundColor};
          backdrop-filter: blur(20px);
        }

        .beatstore-menu-wrapper .sm-panel-list {
          gap: 1.5rem;
        }

        .beatstore-menu-wrapper .sm-panel-itemWrap {
          padding-bottom: 0.2em;
        }

        .beatstore-menu-wrapper .sm-panel-item {
          color: ${primaryColor};
          font-weight: 600;
          text-transform: lowercase;
          letter-spacing: -1px;
          line-height: 1.2;
        }

        .beatstore-menu-wrapper .sm-panel-item:hover {
          color: ${accentColor};
        }

        .beatstore-menu-wrapper .sm-panel-itemLabel {
          transition: all 0.3s ease;
          display: inline-block;
        }

        .beatstore-menu-wrapper .sm-panel-item[href="#compact"] {
          cursor: pointer;
          position: relative;
        }

        .beatstore-menu-wrapper .sm-panel-item[href="#compact"]::before {
          content: '⇄';
          position: absolute;
          left: -1.5em;
          top: 50%;
          transform: translateY(-50%) translateX(-10px);
          opacity: 0;
          transition: all 0.3s ease;
          color: ${accentColor};
          font-size: 2.5rem;
          line-height: 1;
        }

        .beatstore-menu-wrapper .sm-panel-item[href="#compact"]:hover::before {
          opacity: 0.6;
          transform: translateY(-50%) translateX(0);
        }

        .beatstore-menu-wrapper .sm-panel-item[href="#compact"] .sm-panel-itemLabel {
          display: inline-block;
          transition: transform 0.2s ease;
          animation: textSwap 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes textSwap {
          0% {
            opacity: 0;
            transform: translateY(15px) scale(0.9);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .beatstore-menu-wrapper .sm-panel-item[href="#compact"]:active .sm-panel-itemLabel {
          transform: scale(0.95);
        }

        .beatstore-menu-wrapper .sm-socials-title {
          color: ${primaryColor};
          text-transform: lowercase;
          font-weight: 500;
        }

        .beatstore-menu-wrapper .sm-socials-link {
          color: ${primaryColor};
          font-size: 1rem;
          text-transform: lowercase;
        }

        .beatstore-menu-wrapper .sm-socials-link:hover {
          color: ${accentColor};
        }

        .beatstore-menu-wrapper .sm-toggle {
          color: ${primaryColor};
          text-transform: lowercase;
          font-size: 14px;
        }

        .beatstore-menu-wrapper .sm-logo {
          display: none !important;
        }

        .beatstore-menu-wrapper .sm-prelayer {
          background: ${backgroundColor} !important;
          opacity: 0.95;
        }

        .beatstore-menu-wrapper .staggered-menu-header {
          padding: 1.5rem 2rem;
        }

        .beatstore-menu-wrapper .sm-panel-list[data-numbering] .sm-panel-item::after {
          color: ${accentColor};
          opacity: var(--sm-num-opacity, 0);
        }

        .beatstore-menu-wrapper .staggered-menu-wrapper[data-open] .sm-panel-list[data-numbering] .sm-panel-item::after {
          --sm-num-opacity: 1 !important;
        }

        /* Custom icon and text styling */
        .beatstore-menu-wrapper .sm-toggle-textWrap {
          display: inline-block;
          margin-right: 8px;
        }

        .beatstore-menu-wrapper .sm-icon {
          width: 12px;
          height: 12px;
        }

        .beatstore-menu-wrapper .sm-icon {
          transform: translateY(1px) rotate(0deg) !important;
          backface-visibility: hidden;
          -webkit-font-smoothing: antialiased;
        }

        .beatstore-menu-wrapper .sm-icon-line {
          width: 10px;
          height: 2px;
          transition: transform 0.3s ease, opacity 0.3s ease;
          transform: translate(-50%, -50%) !important;
        }

        .beatstore-menu-wrapper .sm-icon-line-v {
          width: 2px;
          height: 10px;
          opacity: 1;
          transform: translate(-50%, -50%) !important;
        }

        .beatstore-menu-wrapper .staggered-menu-wrapper[data-open] .sm-icon-line-v {
          opacity: 0;
          transform: translate(-50%, -50%) scaleY(0) !important;
        }

        .beatstore-menu-wrapper .sm-toggle {
          padding: 8px;
        }
      `}</style>

      <div onClick={handleMenuItemClick}>
        <StaggeredMenu
          position="left"
          colors={[backgroundColor, backgroundColor]}
          items={menuItems}
          socialItems={[]}
          displaySocials={false}
          displayItemNumbering={true}
          logoUrl=""
          menuButtonColor={primaryColor}
          openMenuButtonColor={primaryColor}
          accentColor={accentColor}
          changeMenuColorOnOpen={false}
          isFixed={true}
          onMenuOpen={() => setIsOpen(true)}
          onMenuClose={() => setIsOpen(false)}
        />
      </div>
    </div>
  )
}

export { BeatstoreMenu }
