import { useEffect, useRef } from 'react';

interface OpenDialog {
  id: symbol;
  root: HTMLElement | null;
}

/** Open dialogs, topmost last: only the top one reacts to Escape and owns the Tab cycle. */
const openDialogs: OpenDialog[] = [];

/**
 * Registers a dialog. React runs a child's effects before its parent's, so a dialog nested in
 * the DOM of another that mounted in the same render would otherwise land below its parent.
 */
function register(entry: OpenDialog) {
  const firstNested = openDialogs.findIndex(
    d => entry.root && d.root && entry.root.contains(d.root)
  );
  if (firstNested === -1) openDialogs.push(entry);
  else openDialogs.splice(firstNested, 0, entry);
}

/**
 * Makes everything outside `root` inert (unreachable by screen readers, keyboard and pointer), as
 * a modal requires: every sibling of root and of each of its ancestors up to <body>. Returns the
 * undo. Elements that were already inert (e.g. by a dialog underneath) are left as they were.
 */
function makeOthersInert(root: HTMLElement): () => void {
  const changed: HTMLElement[] = [];
  // A dialog opened from another one but rendered outside it would sit inside a subtree the first
  // dialog made inert: lift that for this dialog's own ancestors while it is open.
  const lifted: HTMLElement[] = [];
  for (let el = root.parentElement; el && el !== document.body; el = el.parentElement) {
    if (el.inert) {
      el.inert = false;
      lifted.push(el);
    }
  }
  for (let node: HTMLElement = root; node.parentElement; node = node.parentElement) {
    for (const sibling of Array.from(node.parentElement.children)) {
      if (sibling === node || !(sibling instanceof HTMLElement) || sibling.inert) continue;
      if (sibling.tagName === 'SCRIPT' || sibling.tagName === 'STYLE') continue;
      sibling.inert = true;
      changed.push(sibling);
    }
    if (node.parentElement === document.body) break;
  }
  return () => {
    changed.forEach(el => (el.inert = false));
    lifted.forEach(el => (el.inert = true));
  };
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Keyboard and screen-reader behaviour shared by every modal dialog (WCAG 2.1.2, 2.4.3):
 * - Escape closes the topmost open dialog only (a dialog opened from another closes first);
 * - focus moves into the dialog when it opens, Tab/Shift+Tab stay inside it, and focus returns
 *   to the control that opened it when it closes;
 * - the rest of the page is inert while it is open;
 * - the returned props mark the element as a modal dialog named `label` (screen readers announce
 *   it on open). Spread them on the overlay element.
 *
 * `open` is for dialogs that stay mounted while closed; dialogs mounted only while open pass true.
 */
export function useDialog(label: string, onClose: () => void, open: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const id = Symbol('dialog');
    const root = ref.current;
    register({ id, root });
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const restoreOthers = root ? makeOthersInert(root) : () => {};
    // Keep focus a child already took (autoFocus); otherwise focus the dialog itself.
    if (root && !root.contains(document.activeElement)) root.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (openDialogs[openDialogs.length - 1]?.id !== id || !root) return;
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        // Rendered elements only (offsetParent would also drop position: fixed ones).
        el => el.getClientRects().length > 0 || el === document.activeElement
      );
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === root)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !root.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      openDialogs.splice(
        openDialogs.findIndex(d => d.id === id),
        1
      );
      // The page must be interactive again before focus can return to the opener.
      restoreOthers();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);

  return {
    ref,
    role: 'dialog' as const,
    'aria-modal': true as const,
    'aria-label': label,
    tabIndex: -1,
  };
}
