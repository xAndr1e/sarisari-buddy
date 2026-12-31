import type { ReactNode } from "react";

type BrowserFrameProps = {
  children: ReactNode;
  title?: string;
  className?: string;
};

export function BrowserFrame({
  children,
  title = "SariSariBuddy",
  className = "",
}: BrowserFrameProps) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_18px_50px_-24px_rgba(27,42,32,0.35)] ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-line bg-[#FBFAF7] px-4 py-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E7C9C2]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F0DCA8]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#C9DCCC]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mx-auto flex h-7 max-w-56 items-center justify-center rounded-md border border-line/80 bg-white px-3">
            <span className="truncate text-[11px] font-medium text-muted">{title}</span>
          </div>
        </div>
        <div className="hidden w-12 sm:block" aria-hidden="true" />
      </div>
      <div className="bg-white">{children}</div>
    </div>
  );
}
