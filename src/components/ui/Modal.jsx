import { useEffect, useId, useRef, useCallback } from "react";
import { createPortal } from "react-dom";

export default function Modal({ title, onClose, children, size = "md", closeOnOverlay = true }) {
  const titleId = useId();
  const panel = useRef(null);
  const handleKeyDown = useCallback((e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose?.();
    }
    if(e.key !== "Tab") return;
    const items = [...(panel.current?.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]') || [])].filter(el => el.getClientRects().length);
    if(!items.length){e.preventDefault();panel.current?.focus();return;}
    const first=items[0],last=items.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if(!panel.current?.contains(document.activeElement)) panel.current?.focus();
    return () => { document.body.style.overflow = overflow; if(previous instanceof HTMLElement && previous.isConnected && !panel.current?.contains(previous)) previous.focus(); };
  }, []);

  const sizeClasses = { sm:"max-w-sm", md:"max-w-lg", lg:"max-w-2xl", xl:"max-w-4xl" };
  return createPortal(
    <div className="rubric-dialog fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 animate-in fade-in duration-200"
      onClick={closeOnOverlay ? onClose : undefined} onKeyDown={handleKeyDown}
      role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div ref={panel} tabIndex={-1}
        className={`rubric-dialog-panel bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full ${sizeClasses[size]} max-h-[90dvh] overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}>
        {title && <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
          <h2 id={titleId} className="text-base font-semibold text-gray-800 dark:text-gray-200">{title}</h2>
          <button onClick={onClose} className="text-gray-500 dark:text-gray-300 text-lg leading-none p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" data-tour="modal-close" aria-label="Cerrar modal">✕</button>
        </div>}
        <div className="px-6 py-5 space-y-4 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>, document.body
  );
}
