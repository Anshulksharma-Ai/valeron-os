/**
 * @file        apps/web/src/components/dashboard/MobileSidebar.tsx
 * @description Mobile drawer wrapping SidebarNav. Trap focus, swipe-to-close, ESC.
 * @owner       Frontend Platform
 * @stability   stable
 */

"use client";

import { useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { X } from "lucide-react";
import { SidebarNav } from "./SidebarNav";
import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Animation variants
// ---------------------------------------------------------------------------

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const drawerVariants = {
  hidden: { x: "-100%" },
  visible: { x: 0, transition: { type: "spring", damping: 30, stiffness: 300 } },
  exit: { x: "-100%", transition: { type: "spring", damping: 30, stiffness: 300 } },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const dragControls = useDragControls();

  // ----- ESC key + body scroll lock + focus trap -----
  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }

      // Trap focus inside drawer
      if (e.key === "Tab") {
        const focusable = drawerRef.current?.querySelectorAll<HTMLElement>(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
        );
        if (!focusable || focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    // Focus the drawer after animation
    setTimeout(() => drawerRef.current?.focus(), 100);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  // ----- Swipe-to-close via drag -----
  const handleDragEnd = useCallback(
    (_: any, info: { offset: { x: number }; velocity: { x: number } }) => {
      if (info.offset.x < -50 || info.velocity.x < -200) {
        onClose();
      }
    },
    [onClose]
  );

  // ----- Overlay click -----
  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mobile-sidebar-overlay"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={motionTokens.transitions.smooth}
          onClick={handleOverlayClick}
          aria-hidden="true"
        >
          <motion.aside
            ref={drawerRef}
            key="mobile-sidebar-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            tabIndex={-1}
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            drag="x"
            dragControls={dragControls}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.1}
            onDragEnd={handleDragEnd}
            className={cn(
              "fixed top-0 left-0 bottom-0 w-[280px] max-w-[75vw] z-50",
              "flex flex-col",
              "bg-zinc-950/90 backdrop-blur-2xl border-r border-white/10",
              "shadow-[4px_0_60px_rgba(0,0,0,0.6)]",
              "focus:outline-none"
            )}
          >
            {/* Header with close button */}
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <span className="text-xs font-semibold tracking-widest text-white/40 uppercase">
                NAVIGATION
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Navigation links */}
            <nav className="flex-1 overflow-y-auto py-4 px-3" aria-label="Mobile sidebar">
              <SidebarNav onNavigate={onClose} />
            </nav>

            {/* Footer branding */}
            <div className="p-4 border-t border-white/5 text-center">
              <span className="text-[10px] tracking-widest text-white/30 uppercase">
                VALERON OS · Autonomous
              </span>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
      }
