"use client";

import { type MouseEventHandler, type ReactNode, useLayoutEffect, useRef, useState } from "react";

type StageProps = { children: ReactNode; className?: string; onClick?: MouseEventHandler };

// Scales the 1600x900 stage to fit its frame, which the caller sizes.
export function Stage({ children, className = "", onClick }: StageProps) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(el.clientWidth / 1600, el.clientHeight / 900));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the Z key does the same
    <div className={`frame ${className}`} ref={box} onClick={onClick}>
      <div className="stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
