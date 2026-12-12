import { useState, useEffect, useRef, useLayoutEffect, useId, useCallback } from 'react';
import { createPortal } from 'react-dom';

const OPEN_EVENT = 'tigat-action-menu-open';

function MoreVerticalIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="5" r="2.1" fill="currentColor" />
      <circle cx="12" cy="12" r="2.1" fill="currentColor" />
      <circle cx="12" cy="19" r="2.1" fill="currentColor" />
    </svg>
  );
}

/**
 * Unified 3-dot contextual action menu rendered via React portal so dropdowns
 * are compact floating lists anchored next to the 3-dot trigger button.
 */
export default function ActionMenu({
  items = [],
  ariaLabel = 'Actions menu',
  title = 'Actions',
  buttonClassName = 'btn-tbl-more',
  buttonStyle,
  iconSize = 16,
  menuMinWidth = 200,
  disabled = false,
  emptyFallback,
}) {
  const instanceId = useId();
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, flipUp: false });

  const normalizedItems = (items || []).filter(Boolean);
  const hasClickableItems = normalizedItems.some((item) => item !== 'divider' && item?.type !== 'divider');

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const computeCoords = useCallback((measuredWidth, measuredHeight) => {
    const trigger = triggerRef.current;
    if (!trigger) return { top: 0, left: 0, flipUp: false };

    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const viewportPad = 12;

    const maxAllowedWidth = Math.max(180, Math.min(265, vw - viewportPad * 2));
    const width = Math.min(maxAllowedWidth, Math.max(menuMinWidth, measuredWidth || menuMinWidth));
    const estimatedHeight = measuredHeight || Math.min(340, normalizedItems.length * 36 + 16);

    let left = rect.right - width;
    if (left < viewportPad) {
      left = Math.min(rect.left, vw - viewportPad - width);
      if (left < viewportPad) left = viewportPad;
    }
    if (left + width > vw - viewportPad) {
      left = Math.max(viewportPad, vw - viewportPad - width);
    }

    const spaceBelow = vh - rect.bottom - viewportPad;
    const spaceAbove = rect.top - viewportPad;
    const flipUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    let top = flipUp ? rect.top - gap - estimatedHeight : rect.bottom + gap;
    if (top < viewportPad) top = viewportPad;
    if (top + estimatedHeight > vh - viewportPad) {
      top = Math.max(viewportPad, vh - viewportPad - estimatedHeight);
    }

    return { top, left, flipUp };
  }, [menuMinWidth, normalizedItems.length]);

  useLayoutEffect(() => {
    if (!isOpen || !menuRef.current) return;
    const menuEl = menuRef.current;
    const nextCoords = computeCoords(menuEl.offsetWidth, menuEl.offsetHeight);
    setCoords(nextCoords);
  }, [isOpen, computeCoords]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOtherOpen = (event) => {
      if (event.detail !== instanceId) {
        setIsOpen(false);
      }
    };

    const handlePointerDown = (event) => {
      const target = event.target;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setIsOpen(false);
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleScrollOrResize = () => {
      setIsOpen(false);
    };

    window.addEventListener(OPEN_EVENT, handleOtherOpen);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      window.removeEventListener(OPEN_EVENT, handleOtherOpen);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, instanceId]);

  if (!hasClickableItems) {
    return emptyFallback !== undefined ? emptyFallback : (
      <span style={{ fontSize: 12, color: 'var(--gym-text-muted, #94a3b8)' }}>—</span>
    );
  }

  const handleToggle = (event) => {
    event.stopPropagation();
    if (disabled) return;
    if (!isOpen) {
      setCoords(computeCoords(menuMinWidth, null));
      window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: instanceId }));
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  return (
    <div className="gymflow-dropdown-wrap" onClick={(e) => e.stopPropagation()}>
      <button
        ref={triggerRef}
        type="button"
        className={`${buttonClassName} ${isOpen ? 'active' : ''}`}
        style={buttonStyle}
        onClick={handleToggle}
        title={title}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        disabled={disabled}
      >
        <MoreVerticalIcon size={iconSize} />
      </button>

      {isOpen && createPortal(
        <div
          ref={menuRef}
          role="menu"
          className={`gymflow-dropdown-menu gymflow-dropdown-menu-portal ${coords.flipUp ? 'flip-up' : ''}`}
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            right: 'auto',
            bottom: 'auto',
            width: 'max-content',
            minWidth: menuMinWidth,
            maxWidth: 265,
            zIndex: 100050,
            margin: 0,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {normalizedItems.map((item, idx) => {
            if (item === 'divider' || item.type === 'divider') {
              return <div key={`div-${idx}`} className="dropdown-divider" role="separator" />;
            }

            const toneClass =
              item.tone === 'danger' ? 'text-danger' :
              item.tone === 'success' ? 'text-success' :
              item.tone === 'warning' ? 'text-warning' :
              item.tone === 'primary' ? 'text-primary' :
              '';

            return (
              <div key={item.id || `item-${idx}`}>
                {item.dividerBefore && <div className="dropdown-divider" role="separator" />}
                <button
                  type="button"
                  role="menuitem"
                  className={`dropdown-item ${toneClass}`}
                  disabled={Boolean(item.disabled)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (item.disabled) return;
                    closeMenu();
                    item.onClick?.(e);
                  }}
                >
                  {item.icon && <span className="dropdown-item-icon">{item.icon}</span>}
                  <span className="dropdown-item-label">{item.label}</span>
                  {item.dotColor && (
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: item.dotColor,
                        marginLeft: 'auto',
                        flexShrink: 0,
                      }}
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </div>
  );
}
