import { useEffect, useRef } from 'react';

export function useTooltip() {
  const el = useRef(null);

  useEffect(() => {
    let tip = document.getElementById('d3-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'd3-tooltip';
      tip.className = 'd3-tooltip';
      tip.style.display = 'none';
      document.body.appendChild(tip);
    }
    el.current = tip;
    return () => { if (tip) tip.style.display = 'none'; };
  }, []);

  return {
    show(event, html) {
      const tip = el.current;
      if (!tip) return;
      tip.innerHTML = html;
      tip.style.display = 'block';
      tip.style.left = `${event.clientX + 14}px`;
      tip.style.top = `${event.clientY - 10}px`;
    },
    hide() {
      const tip = el.current;
      if (tip) tip.style.display = 'none';
    }
  };
}
