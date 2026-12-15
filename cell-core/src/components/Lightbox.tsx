import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label?: string;
};

const EXIT_MS = 420;

// Fullscreen media overlay — slides up to open, slides down to close.
export function Lightbox({ open, onClose, children, label = "Fullscreen media" }: Props) {
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setLeaving(false);
      return;
    }
    if (!mounted) return;
    setLeaving(true);
    const t = window.setTimeout(() => {
      setMounted(false);
      setLeaving(false);
    }, EXIT_MS);
    return () => window.clearTimeout(t);
  }, [open, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("lightbox-open");
    return () => {
      document.body.style.overflow = prev;
      document.body.classList.remove("lightbox-open");
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted || leaving) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted, leaving, onClose]);

  if (!mounted) return null;

  return (
    <div
      ref={panel}
      className={`project-lightbox${leaving ? " is-leaving" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={onClose}
    >
      <button
        type="button"
        className="project-lightbox-close"
        aria-label="Close fullscreen"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        X
      </button>
      <div
        className="project-lightbox-frame"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
