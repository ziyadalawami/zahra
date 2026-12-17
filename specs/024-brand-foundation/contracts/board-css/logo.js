// Copied verbatim from the canvas board ShopShop.dc.html (2026-12-17): the arch logo and its hover.
if (!this.root) return;
    // The logo's buds open while the pointer is on the logo link (live bloom timing: 900 ms open,
    // 700 ms close, ease-out cubic, lowest blossom first); mouse only, still with reduced motion.
    {
      const SPRIG = [[35, 55, 3.2, 0], [66, 43, 3.2, 0.08], [58, 26, 3.6, 0.16]];
      const lerp = (a, b, t) => a + (b - a) * t;
      const clamp = (v) => Math.min(1, Math.max(0, v));
      const ease = (t) => 1 - (1 - clamp(t)) ** 3;
      const blossom = (cx, cy, r, q) => {
        const dist = r * 1.15 * lerp(0.36, 1, q), pr = r * lerp(0.86, 1, q), turn = lerp(-30, 0, q);
        let s = '';
        for (let k = 0; k < 5; k += 1) {
          const a = ((k * 72 + turn) * Math.PI) / 180;
          s += `<circle cx="${(cx + dist * Math.sin(a)).toFixed(2)}" cy="${(cy - dist * Math.cos(a)).toFixed(2)}" r="${pr.toFixed(2)}" fill="black"/>`;
        }
        s += `<circle cx="${cx}" cy="${cy}" r="${(r * 0.95).toFixed(2)}" fill="black"/>`;
        if (q > 0.02) s += `<circle cx="${cx}" cy="${cy}" r="${(r * 0.55 * q).toFixed(2)}" fill="white"/>`;
        return s;
      };
      const markSVG = (p, size, id) => {
        const blooms = SPRIG.map(([x, y, r, o]) => blossom(x, y, r, clamp((p - o) / 0.84))).join('');
        const inner = `<g transform="translate(0 5)"><g fill="none" stroke="black" stroke-width="3.2" stroke-linecap="round"><path d="M50 99C50 80 48 62 52 42C53 36 55 32 57 29"/><path d="M50 70C45 64 41 60 37 58"/><path d="M51 52C56 48 60 46 64 45"/></g>${blooms}</g>`;
        return `<svg viewBox="16 10 68 90" width="${Math.round(size * 68 / 90)}" height="${size}" fill="currentColor" aria-hidden="true" style="display:block"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="white"/>${inner}</mask></defs><path mask="url(#${id})" d="M20 98V46A30 30 0 0 1 80 46V98Z"/></svg>`;
      };
      const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.logoCleanups = [];
      this.root.querySelectorAll('[data-zlogo]').forEach((link, n) => {
        const holder = link.querySelector('[data-zm]');
        if (!holder) return;
        const size = Number(holder.getAttribute('data-zm'));
        const id = `zlh${n}`;
        let current = 0, frame = 0;
        const moveTo = (target) => {
          cancelAnimationFrame(frame);
          if (!hover.matches || reduced.matches) return;
          const from = current;
          const duration = (target > from ? 900 : 700) * Math.max(0.35, Math.abs(target - from));
          const start = performance.now();
          const step = (now) => {
            const amount = ease((now - start) / duration);
            current = from + (target - from) * amount;
            holder.innerHTML = markSVG(current, size, id);
            if (amount < 1) frame = requestAnimationFrame(step);
          };
          frame = requestAnimationFrame(step);
        };
        const open = () => moveTo(1);
        const close = () => moveTo(0);
        link.addEventListener('pointerenter', open);
        link.addEventListener('pointerleave', close);
        this.logoCleanups.push(() => { cancelAnimationFrame(frame); link.removeEventListener('pointerenter', open); link.removeEventListener('pointerleave', close); });
      });
    }

  }
