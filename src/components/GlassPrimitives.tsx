import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Briefcase,
  Coffee,
  Dumbbell,
  Globe,
  GraduationCap,
  Heart,
  Sparkles,
  Stethoscope,
  Store,
  Utensils,
} from "lucide-react";
import type { AvatarIconKey, ToastItem } from "../types/project.ts";

/**
 * Subtle 3D parallax tilt wrapper (clamped <= 4 deg).
 * Strictly enabled ONLY on desktop (>=1200px) with fine pointer (mouse/pen);
 * never runs on mobile/touch, never on reduced motion, and uses will-change only while active.
 */
export function Tilt3D({
  children,
  maxTilt = 4,
  roundedClass = "rounded-[28px]",
  className = "",
}: {
  children: React.ReactNode;
  maxTilt?: number;
  roundedClass?: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [desktopPointer, setDesktopPointer] = useState(false);
  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    glareX: 50,
    glareY: 20,
    active: false,
  });

  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 1200px) and (hover: hover) and (pointer: fine)"
    );
    const update = () => setDesktopPointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const clampedMaxTilt = Math.min(maxTilt, 4);

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!desktopPointer || prefersReducedMotion) return;
      if (document.documentElement.getAttribute("data-animations") === "off") {
        return;
      }
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const depthAttr = document.documentElement.getAttribute("data-depth");
      const depthScale =
        depthAttr === "low" ? 0.35 : depthAttr === "medium" ? 0.75 : 1;
      const effectiveTilt = clampedMaxTilt * depthScale;

      const px = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      const py = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);

      const ry = (px - 0.5) * 2 * effectiveTilt;
      const rx = (0.5 - py) * 2 * effectiveTilt;

      setTilt({
        rx,
        ry,
        glareX: px * 100,
        glareY: py * 100,
        active: true,
      });
    },
    [clampedMaxTilt, desktopPointer, prefersReducedMotion]
  );

  const handleLeave = useCallback(() => {
    setTilt((prev) =>
      prev.active ? { rx: 0, ry: 0, glareX: 50, glareY: 20, active: false } : prev
    );
  }, []);

  if (!desktopPointer || prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" || e.pointerType === "pen") {
          handleMove(e.clientX, e.clientY);
        }
      }}
      onPointerLeave={handleLeave}
      style={{ perspective: "1100px" }}
      className={className}
    >
      <div
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
            : "rotateX(0deg) rotateY(0deg)",
          transition: tilt.active
            ? "transform 90ms ease-out"
            : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: tilt.active ? "transform" : "auto",
        }}
        className={`relative h-full w-full ${roundedClass}`}
      >
        {children}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 ${roundedClass} transition-opacity duration-200`}
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 255, 255, 0.30) 0%, rgba(255, 255, 255, 0.06) 44%, transparent 72%)`,
          }}
        />
      </div>
    </div>
  );
}

export interface GlassButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
  > {
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function GlassButton({
  variant = "secondary",
  size = "md",
  className = "",
  disabled,
  children,
  ...rest
}: GlassButtonProps) {
  const sizeClass =
    size === "sm"
      ? "px-4 h-10 min-[1200px]:h-11 text-[13px] gap-1.5"
      : size === "lg"
      ? "px-7 h-12 min-[1200px]:h-[52px] text-[15px] gap-2"
      : "px-5 h-12 min-[1200px]:h-[52px] text-[14px] gap-2";

  const variantClass =
    variant === "primary"
      ? "glass-btn-primary"
      : variant === "danger"
      ? "glass-btn-danger"
      : "glass-btn-secondary";

  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={`inline-flex items-center justify-center rounded-full font-bold tracking-[-0.01em] whitespace-nowrap shrink-0 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 disabled:opacity-45 disabled:cursor-not-allowed ${variantClass} ${sizeClass} ${className}`}
      {...rest}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
        {children}
      </span>
    </motion.button>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  size = "sm",
  className = "",
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (val: T) => void;
  layoutId: string;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={`glass-recessed inline-flex items-center rounded-full p-1 gap-0.5 max-w-full overflow-x-auto no-scrollbar ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={`relative rounded-full font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 ${
              size === "sm"
                ? "px-4 h-9 min-[1200px]:h-10 text-[12.5px]"
                : "px-5 h-10 min-[1200px]:h-11 text-[13.5px]"
            } ${
              isActive
                ? "text-[#101A30] dark:text-white"
                : "text-[#4B5568] dark:text-slate-300 hover:text-[#1C1E24] dark:hover:text-white"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="glass-segment-active absolute inset-0 rounded-full"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function GlassToggle({
  checked,
  onChange,
  label,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || label}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 cursor-pointer select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 rounded-full px-1 py-0.5 whitespace-nowrap shrink-0"
    >
      <span className="text-[13px] font-bold text-[#1C1E24] dark:text-slate-100">
        {label}
      </span>
      {/* Recessed 3D glass track */}
      <span
        className={`glass-recessed relative inline-flex h-[32px] w-[58px] items-center rounded-full p-[3px] transition-colors ${
          checked ? "!bg-blue-400/25 dark:!bg-blue-500/30" : ""
        }`}
      >
        {/* Raised 3D glossy knob */}
        <motion.span
          animate={{ x: checked ? 26 : 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className={`h-[24px] w-[24px] rounded-full block ${
            checked ? "knob-blue" : "knob-white"
          }`}
        />
      </span>
    </button>
  );
}

export function ProjectAvatar({
  iconKey,
  gradient,
  size = "md",
}: {
  iconKey: AvatarIconKey;
  gradient: string;
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "sm" ? 15 : size === "lg" ? 22 : 18;
  const boxClass =
    size === "sm"
      ? "h-8 w-8"
      : size === "lg"
      ? "h-12 w-12"
      : "h-10 w-10";

  const renderIcon = () => {
    switch (iconKey) {
      case "utensils":
        return <Utensils size={iconSize} strokeWidth={2.2} />;
      case "store":
        return <Store size={iconSize} strokeWidth={2.2} />;
      case "briefcase":
        return <Briefcase size={iconSize} strokeWidth={2.2} />;
      case "graduation":
        return <GraduationCap size={iconSize} strokeWidth={2.2} />;
      case "heart":
        return <Heart size={iconSize} strokeWidth={2.2} />;
      case "dumbbell":
        return <Dumbbell size={iconSize} strokeWidth={2.2} />;
      case "coffee":
        return <Coffee size={iconSize} strokeWidth={2.2} />;
      case "stethoscope":
        return <Stethoscope size={iconSize} strokeWidth={2.2} />;
      case "globe":
        return <Globe size={iconSize} strokeWidth={2.2} />;
      default:
        return <Sparkles size={iconSize} strokeWidth={2.2} />;
    }
  };

  return (
    <div
      className={`avatar-3d relative shrink-0 rounded-full bg-gradient-to-br ${gradient} ${boxClass} flex items-center justify-center text-white ring-1 ring-white/80 dark:ring-white/30 overflow-hidden`}
    >
      <div className="pointer-events-none absolute inset-x-[12%] top-[3%] h-[42%] rounded-full bg-gradient-to-b from-white/70 to-white/5" />
      <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
        {renderIcon()}
      </span>
    </div>
  );
}

export function GlassModal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/38 dark:bg-black/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="glass-raised relative z-10 w-full max-w-md rounded-[28px] p-6"
          >
            <h2 className="relative z-10 text-lg font-bold text-[#1C1E24] dark:text-[#F2F5FA] tracking-tight">
              {title}
            </h2>
            <div className="relative z-10 mt-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ToastHost({ toasts }: { toasts: ToastItem[] }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-[calc(4rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 w-full max-w-sm px-4"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className={`glass-raised pointer-events-auto rounded-full px-5 py-2.5 text-[13px] font-bold text-center ${
              toast.tone === "error"
                ? "text-red-700 dark:text-red-300"
                : "text-[#1C1E24] dark:text-[#F2F5FA]"
            }`}
          >
            <span className="relative z-10">{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
