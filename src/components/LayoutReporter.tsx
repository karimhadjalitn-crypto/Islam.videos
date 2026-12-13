import { useEffect, useState } from "react";
import { continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";

// Nur fuer die technische Pruefung (inputProps.layoutReport): meldet Position, Sichtbarkeit und Text aller
// Elemente mit data-tb per Konsole, bevor der Frame fertig gilt. Im normalen Render ohne Wirkung.
export const LayoutReporter: React.FC = () => {
  const on = Boolean((getInputProps() as { layoutReport?: boolean }).layoutReport);
  const frame = useCurrentFrame();
  const [handle] = useState(() => (on ? delayRender("layout-report") : null));
  useEffect(() => {
    if (handle === null) return;
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        const boxes = Array.from(document.querySelectorAll("[data-tb]")).map((el) => {
          let opacity = 1;
          for (let n: Element | null = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity || "1");
          let r: DOMRect;
          if (el instanceof SVGElement) r = el.getBoundingClientRect();
          else {
            const range = document.createRange();
            range.selectNodeContents(el);
            r = range.getBoundingClientRect();
          }
          return { kind: el.getAttribute("data-tb"), text: (el.textContent ?? "").trim().slice(0, 600), x: r.x, y: r.y, w: r.width, h: r.height, opacity };
        });
        console.log("LAYOUT:" + JSON.stringify({ frame, boxes }));
        continueRender(handle);
      }),
    );
  }, [handle, frame]);
  return null;
};
