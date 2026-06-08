/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';

interface KatexProps {
  math: string;
  block?: boolean;
}

export function Katex({ math, block = false }: KatexProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    let active = true;
    const renderMath = () => {
      const katex = (window as any).katex;
      if (katex && containerRef.current) {
        try {
          katex.render(math, containerRef.current, {
            displayMode: block,
            throwOnError: false,
            trust: true,
          });
          if (active) setIsRendered(true);
        } catch (err) {
          console.error('KaTeX rendering error:', err);
        }
      }
    };

    renderMath();

    // If KaTeX CDN hasn't fully loaded yet, poll for it
    let intervalId: any = null;
    if (!(window as any).katex) {
      intervalId = setInterval(() => {
        if ((window as any).katex) {
          renderMath();
          clearInterval(intervalId);
        }
      }, 200);
    }

    return () => {
      active = false;
      if (intervalId) clearInterval(intervalId);
    };
  }, [math, block]);

  return (
    <span
      ref={containerRef}
      className={`${block ? 'block my-3 overflow-x-auto text-center' : 'inline-block'}`}
    >
      {!isRendered && <code className="text-sm font-mono text-indigo-500">{block ? `\\[ ${math} \\]` : `$${math}$`}</code>}
    </span>
  );
}
