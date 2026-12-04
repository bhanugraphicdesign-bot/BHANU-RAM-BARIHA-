import React, { useEffect } from "react";

interface AppShellProps {
  topBar: React.ReactNode;
  children: React.ReactNode;
  drawer?: React.ReactNode;
  bottomSheet?: React.ReactNode;
  modals?: React.ReactNode;
  toasts?: React.ReactNode;
  petMascot?: React.ReactNode;
}

/**
 * Unified BanaoAI layout shell.
 * - Uses 100dvh + visualViewport sync (--app-height) so mobile on-screen keyboards
 *   smoothly lift the bottom input bar and keep chat messages visible.
 * - Enforces one CSS flexbox structure and a strict global z-index scale:
 *   0  -> Ambient backdrop & main content
 *   10 -> Fixed 56px Top Bar (+ safe-area-inset-top)
 *   20 -> Desktop side panel / floating panel toggle / pet mascot
 *   30 -> Left Side Drawer (280px)
 *   40 -> Model Bottom Sheet
 *   50 -> Modals
 *   60 -> Toasts
 */
export function AppShell({
  topBar,
  children,
  drawer,
  bottomSheet,
  modals,
  toasts,
  petMascot,
}: AppShellProps) {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const syncViewportHeight = () => {
      const nextHeight = Math.round(vv.height);
      if (nextHeight > 200) {
        document.documentElement.style.setProperty(
          "--app-height",
          `${nextHeight}px`
        );
      }
      if (vv.offsetTop > 0) {
        window.scrollTo(0, 0);
      }
    };

    syncViewportHeight();
    vv.addEventListener("resize", syncViewportHeight);
    vv.addEventListener("scroll", syncViewportHeight);
    return () => {
      vv.removeEventListener("resize", syncViewportHeight);
      vv.removeEventListener("scroll", syncViewportHeight);
      document.documentElement.style.removeProperty("--app-height");
    };
  }, []);

  return (
    <div className="liquid-canvas relative h-[var(--app-height,100dvh)] w-full max-w-full overflow-hidden flex flex-col text-[#1C1E24] dark:text-[#F2F5FA] transition-colors duration-200">
      {/* Ambient blurred colour blobs (z-0, clipped strictly inside viewport) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="orb-float-a ambient-orb-a absolute -top-24 -left-24 h-[380px] w-[380px] min-[1200px]:h-[480px] min-[1200px]:w-[480px] rounded-full blur-[110px]" />
        <div className="orb-float-b ambient-orb-b absolute top-[24%] -right-28 h-[420px] w-[420px] min-[1200px]:h-[520px] min-[1200px]:w-[520px] rounded-full blur-[120px]" />
        <div className="orb-float-c ambient-orb-c absolute -bottom-32 left-[22%] h-[360px] w-[360px] min-[1200px]:h-[460px] min-[1200px]:w-[460px] rounded-full blur-[110px]" />
      </div>

      {/* Fixed 56px Top Bar + safe-area-inset-top (z-10) */}
      {topBar}

      {/* Main Content Area strictly below the Top Bar (z-0) */}
      <div className="relative z-0 pt-[calc(3.5rem+env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] flex-1 min-h-0 w-full max-w-full flex flex-col overflow-hidden">
        {children}
      </div>

      {/* Overlays mounted as siblings so the global z-index scale (20/30/40/50/60) is never trapped */}
      {petMascot}
      {drawer}
      {bottomSheet}
      {modals}
      {toasts}
    </div>
  );
}
