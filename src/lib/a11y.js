// Shared by the three team builders: getting around with a keyboard or a
// screen reader. The page title and focus follow the page that's open, and
// pop-ups keep the keyboard inside until they close.
import { useEffect, useRef } from 'react';

/** Puts the keyboard (and a screen reader) on an element without showing it as picked. */
export function focusOn(el) {
  if (!el) return;
  if (!el.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

/** For the "Skip to content" link: the address after # is the page here, so it can't be a plain #main link. */
export function skipToMain(e) {
  e.preventDefault();
  const main = document.getElementById('main');
  focusOn(main);
  main?.scrollIntoView({ block: 'start' });
}

/**
 * After moving to another page: the browser title names it, and focus goes to
 * its heading, so a screen reader reads where you are and Tab starts there.
 * `page`: what counts as a page (the same value: nothing moves). `heading`: where its heading is.
 */
export function usePageFocus(page, title, heading) {
  const first = useRef(true);
  useEffect(() => {
    document.title = title;
  }, [title]);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    // The page's code may still be downloading: wait for its heading.
    let tries = 0;
    let id = 0;
    const go = () => {
      const main = document.getElementById('main');
      // The page being left stays in the document, hidden, while the next one downloads.
      const el = [...(main?.querySelectorAll(heading) ?? [])].find((x) => x.getClientRects().length);
      if (el || tries > 60) focusOn(el ?? main);
      else {
        tries += 1;
        id = setTimeout(go, 50);
      }
    };
    go();
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);
}

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex="0"]';

/**
 * A pop-up over the page. Returns the ref for its box. Focus goes in (to `start`
 * if given, a selector), Tab goes round inside, Escape closes it, the page
 * behind doesn't scroll, and focus returns to the button that opened it.
 */
export function useDialog(onClose, start) {
  const box = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const el = box.current;
    const before = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const all = () => [...el.querySelectorAll(FOCUSABLE)].filter((x) => x.getClientRects().length);
    focusOn((start && el.querySelector(start)) || all()[0] || el);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close.current();
      } else if (e.key === 'Tab') {
        const list = all();
        const edge = e.shiftKey ? list[0] : list[list.length - 1];
        if (!el.contains(document.activeElement) || document.activeElement === edge) {
          e.preventDefault();
          (e.shiftKey ? list[list.length - 1] : list[0])?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (before?.isConnected) before.focus?.({ preventScroll: true });
    };
  }, [start]);
  return box;
}
