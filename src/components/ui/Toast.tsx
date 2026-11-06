"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  variant?: "success" | "error" | "info";
  duration?: number;
}

/**
 * Toast component according to DESAIN.md bab 6:
 * - Pojok kanan bawah di desktop, pojok atas di mobile.
 * - Hilang otomatis dalam 4 detik, bisa ditutup manual.
 * - shadow-elevated, border-neutral-200, bg-neutral-0, radius.lg.
 */
export function Toast({
  isOpen,
  onClose,
  message,
  variant = "success",
  duration = 4000,
}: ToastProps) {
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [isOpen, duration, onClose]);

  if (!isOpen) return null;

  const icons = {
    success: (
      <CheckCircle2 className="h-5 w-5 text-success-700 shrink-0" aria-hidden="true" />
    ),
    error: (
      <AlertCircle className="h-5 w-5 text-danger-700 shrink-0" aria-hidden="true" />
    ),
    info: (
      <div className="h-2 w-2 rounded-full bg-brand-600 shrink-0 my-1.5" />
    ),
  }[variant];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-0 px-4 py-3 shadow-elevated transition-all duration-200 sm:bottom-6 sm:right-6 max-w-sm"
    >
      {icons}
      <p className="text-sm font-medium text-neutral-900 pr-2">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup pemberitahuan"
        className="rounded-md p-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer ml-auto"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export default Toast;

