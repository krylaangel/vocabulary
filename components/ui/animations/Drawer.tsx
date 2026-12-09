"use client";

import { useEffect, ReactNode, useLayoutEffect, Fragment } from "react";

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  side?: "left" | "right";
  className?: string;
}

export function Drawer({
  isOpen,
  onClose,
  children,
  side = "right",
  className = "",
}: DrawerProps) {
  useLayoutEffect(() => {
    if (!isOpen) return;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.documentElement.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.documentElement.style.overflow = "";
      document.documentElement.style.paddingRight = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const positionClasses =
    side === "right"
      ? `right-0 border-l ${isOpen ? "translate-x-0" : "translate-x-full"}`
      : `left-0 border-r ${isOpen ? "translate-x-0" : "-translate-x-full"}`;

  return (
    <Fragment>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity duration-500 ease-in-out ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        className={`fixed top-0 z-50 flex h-dvh w-72 flex-col justify-between border-border bg-surface p-6 shadow-xl transition-transform duration-500 ease-in-out ${positionClasses} ${className}`}
      >
        {children}
      </div>
    </Fragment>
  );
}
