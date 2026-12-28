/* ============================================================================
   MeloPuf — High-Definition Cartoon Illustration Canvas Renderer
   Iconic sculpted fruit/treat silhouettes, multi-layer shading, reactive faces,
   sunlit frosted glass jar, puff mascot & juicy particle FX
   ============================================================================ */
(function (global) {
  'use strict';

  const P = global.MeloPhysics;

  // ---------- Helper: rounded bottom jar path ----------
  function traceJarPath(ctx, left, top, right, bottom, r) {
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, bottom - r);
    ctx.quadraticCurveTo(left, bottom, left + r, bottom);
    ctx.lineTo(right - r, bottom);
    ctx.quadraticCurveTo(right, bottom, right, bottom - r);
    ctx.lineTo(right, top);
  }

  // ---------- Helper: reusable cartoon veined leaf ----------
  function drawCartoonLeaf(ctx, x, y, rx, ry, rot, fill, darkFill, stroke) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.quadraticCurveTo(0, -ry * 1.45, rx, 0);
    ctx.quadraticCurveTo(0, ry * 1.45, -rx, 0);
    ctx.closePath();

    const g = ctx.createLinearGradient(-rx, -ry, rx, ry);
    g.addColorStop(0, fill);
    g.addColorStop(1, darkFill);
    ctx.fillStyle = g;
    ctx.fill();

    // Crisp center vein
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = Math.max(1, ry * 0.2);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-rx * 0.72, 0);
    ctx.quadraticCurveTo(0, -ry * 0.14, rx * 0.65, 0);
    ctx.stroke();

    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.2, ry * 0.24);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.quadraticCurveTo(0, -ry * 1.45, rx, 0);
    ctx.quadraticCurveTo(0, ry * 1.45, -rx, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  // ---------- Iconic Sculpted Cartoon Silhouettes (hugs physics radius r) ----------
  function traceItemSilhouette(ctx, item, r) {
    const id = item.id;
    const acc = item.accent;
    ctx.beginPath();

    if (acc === 'strawberry_seeds') {
      // Plump rounded cartoon strawberry: wider curved shoulders, cute soft berry tip
      ctx.moveTo(0, -r * 0.94);
      ctx.bezierCurveTo(r * 0.78, -r * 0.98, r * 1.12, -r * 0.40, r * 0.96, r * 0.24);
      ctx.bezierCurveTo(r * 0.80, r * 0.78, r * 0.34, r * 1.07, 0, r * 1.06);
      ctx.bezierCurveTo(-r * 0.34, r * 1.07, -r * 0.80, r * 0.78, -r * 0.96, r * 0.24);
      ctx.bezierCurveTo(-r * 1.12, -r * 0.40, -r * 0.78, -r * 0.98, 0, -r * 0.94);
      ctx.closePath();
    } else if (acc === 'apple_stem' || acc === 'stem_cherry') {
      // Classic twin-lobed dimpled apple / cherry silhouette
      const topDip = acc === 'apple_stem' ? 0.82 : 0.86;
      const botDip = acc === 'apple_stem' ? 0.90 : 0.98;
      ctx.moveTo(0, -r * topDip);
      ctx.bezierCurveTo(r * 0.34, -r * 1.09, r * 1.08, -r * 0.86, r * 1.04, -r * 0.04);
      ctx.bezierCurveTo(r * 1.00, r * 0.78, r * 0.46, r * 1.08, 0, r * botDip);
      ctx.bezierCurveTo(-r * 0.46, r * 1.08, -r * 1.00, r * 0.78, -r * 1.04, -r * 0.04);
      ctx.bezierCurveTo(-r * 1.08, -r * 0.86, -r * 0.34, -r * 1.09, 0, -r * topDip);
      ctx.closePath();
    } else if (acc === 'pear_stem') {
      // Plump cute cartoon pear: narrower rounded crown flowing into chubby belly
      ctx.moveTo(0, -r * 1.06);
      ctx.bezierCurveTo(r * 0.46, -r * 1.06, r * 0.64, -r * 0.56, r * 0.78, -r * 0.20);
      ctx.bezierCurveTo(r * 1.06, r * 0.22, r * 1.04, r * 0.86, r * 0.44, r * 1.00);
      ctx.bezierCurveTo(r * 0.16, r * 1.05, -r * 0.16, r * 1.05, -r * 0.44, r * 1.00);
      ctx.bezierCurveTo(-r * 1.04, r * 0.86, -r * 1.06, r * 0.22, -r * 0.78, -r * 0.20);
      ctx.bezierCurveTo(-r * 0.64, -r * 0.56, -r * 0.46, -r * 1.06, 0, -r * 1.06);
      ctx.closePath();
    } else if (acc === 'peach_blush') {
      // Iconic juicy heart-cleft peach silhouette
      ctx.moveTo(0, -r * 0.86);
      ctx.bezierCurveTo(r * 0.42, -r * 1.08, r * 1.10, -r * 0.74, r * 1.02, r * 0.06);
      ctx.bezierCurveTo(r * 0.94, r * 0.72, r * 0.32, r * 0.96, 0, r * 1.08);
      ctx.bezierCurveTo(-r * 0.32, r * 0.96, -r * 0.94, r * 0.72, -r * 1.02, r * 0.06);
      ctx.bezierCurveTo(-r * 1.10, -r * 0.74, -r * 0.42, -r * 1.08, 0, -r * 0.86);
      ctx.closePath();
    } else if (acc === 'fig_top') {
      // Plump teardrop fig with pinched top neck
      ctx.moveTo(0, -r * 1.09);
      ctx.bezierCurveTo(r * 0.26, -r * 1.06, r * 0.36, -r * 0.66, r * 0.76, -r * 0.32);
      ctx.bezierCurveTo(r * 1.12, r * 0.08, r * 1.02, r * 0.96, 0, r * 1.02);
      ctx.bezierCurveTo(-r * 1.02, r * 0.96, -r * 1.12, r * 0.08, -r * 0.76, -r * 0.32);
      ctx.bezierCurveTo(-r * 0.36, -r * 0.66, -r * 0.26, -r * 1.06, 0, -r * 1.09);
      ctx.closePath();
    } else if (id === 'mandalina') {
      // Plump oblate mandarin with authentic cute top-knot (Dekopon/tangerine nub)
      ctx.moveTo(0, -r * 1.05);
      ctx.bezierCurveTo(r * 0.20, -r * 1.04, r * 0.24, -r * 0.90, r * 0.56, -r * 0.84);
      ctx.bezierCurveTo(r * 1.10, -r * 0.68, r * 1.12, r * 0.48, r * 0.68, r * 0.86);
      ctx.bezierCurveTo(r * 0.30, r * 1.04, -r * 0.30, r * 1.04, -r * 0.68, r * 0.86);
      ctx.bezierCurveTo(-r * 1.12, r * 0.48, -r * 1.10, -r * 0.68, -r * 0.56, -r * 0.84);
      ctx.bezierCurveTo(-r * 0.24, -r * 0.90, -r * 0.20, -r * 1.04, 0, -r * 1.05);
      ctx.closePath();
    } else if (id === 'misket_limonu') {
      // Cute lime/lemon silhouette with tiny citrus tips on top and bottom
      ctx.moveTo(0, -r * 1.08);
      ctx.bezierCurveTo(r * 0.22, -r * 0.98, r * 1.04, -r * 0.72, r * 1.02, 0);
      ctx.bezierCurveTo(r * 1.04, r * 0.72, r * 0.22, r * 0.98, 0, r * 1.08);
      ctx.bezierCurveTo(-r * 0.22, r * 0.98, -r * 1.04, r * 0.72, -r * 1.02, 0);
      ctx.bezierCurveTo(-r * 1.04, -r * 0.72, -r * 0.22, -r * 0.98, 0, -r * 1.08);
      ctx.closePath();
    } else if (acc === 'crown_blueberry') {
      // Slightly oblate plump blueberry
      ctx.ellipse(0, r * 0.03, r * 1.04, r * 0.96, 0, 0, Math.PI * 2);
    } else if (acc === 'berry_bumps') {
      // Genuine bubbly scalloped raspberry drupelet silhouette!
      const bumps = 12;
      for (let i = 0; i < bumps; i++) {
        const a0 = (i / bumps) * Math.PI * 2 - Math.PI / 2;
        const aMid = ((i + 0.5) / bumps) * Math.PI * 2 - Math.PI / 2;
        const a1 = ((i + 1) / bumps) * Math.PI * 2 - Math.PI / 2;
        const rx = 1.0, ry = 1.02;
        const x0 = Math.cos(a0) * r * 0.90 * rx;
        const y0 = Math.sin(a0) * r * 0.90 * ry;
        const cx = Math.cos(aMid) * r * 1.12 * rx;
        const cy = Math.sin(aMid) * r * 1.12 * ry;
        const x1 = Math.cos(a1) * r * 0.90 * rx;
        const y1 = Math.sin(a1) * r * 0.90 * ry;
        if (i === 0) ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
      }
      ctx.closePath();
    } else if (acc === 'star_ribs') {
      // Adorable plump 5-lobed rounded cartoon starfruit!
      const lobes = 5;
      for (let i = 0; i < lobes; i++) {
        const aTip = (i / lobes) * Math.PI * 2 - Math.PI / 2;
        const aVal = ((i + 0.5) / lobes) * Math.PI * 2 - Math.PI / 2;
        const aPrevVal = ((i - 0.5) / lobes) * Math.PI * 2 - Math.PI / 2;
        const vx0 = Math.cos(aPrevVal) * r * 0.80;
        const vy0 = Math.sin(aPrevVal) * r * 0.80;
        const tx = Math.cos(aTip) * r * 1.16;
        const ty = Math.sin(aTip) * r * 1.16;
        const vx1 = Math.cos(aVal) * r * 0.80;
        const vy1 = Math.sin(aVal) * r * 0.80;
        if (i === 0) ctx.moveTo(vx0, vy0);
        ctx.quadraticCurveTo(tx, ty, vx1, vy1);
      }
      ctx.closePath();
    } else if (acc === 'mango_blush') {
      // Gently curved lush tropical mango silhouette
      ctx.moveTo(-r * 0.05, -r * 1.02);
      ctx.bezierCurveTo(r * 0.68, -r * 1.04, r * 1.12, -r * 0.34, r * 0.98, r * 0.36);
      ctx.bezierCurveTo(r * 0.82, r * 0.94, r * 0.14, r * 1.10, -r * 0.42, r * 0.92);
      ctx.bezierCurveTo(-r * 0.96, r * 0.72, -r * 1.06, r * 0.08, -r * 0.94, -r * 0.44);
      ctx.bezierCurveTo(-r * 0.84, -r * 0.86, -r * 0.44, -r * 1.00, -r * 0.05, -r * 1.02);
      ctx.closePath();
    } else if (acc === 'pineapple_diamond') {
      // Plump golden pineapple barrel shape (rounded slightly taller oval)
      ctx.ellipse(0, r * 0.04, r * 0.96, r * 1.03, 0, 0, Math.PI * 2);
    } else if (acc === 'lychee_dots') {
      // Slightly heart-oval plump lychee berry
      ctx.moveTo(0, -r * 0.98);
      ctx.bezierCurveTo(r * 0.82, -r * 0.96, r * 1.08, -r * 0.25, r * 0.92, r * 0.40);
      ctx.bezierCurveTo(r * 0.72, r * 0.94, r * 0.24, r * 1.06, 0, r * 1.06);
      ctx.bezierCurveTo(-r * 0.24, r * 1.06, -r * 0.72, r * 0.94, -r * 0.92, r * 0.40);
      ctx.bezierCurveTo(-r * 1.08, -r * 0.25, -r * 0.82, -r * 0.96, 0, -r * 0.98);
      ctx.closePath();
    } else if (acc === 'cookie_chips') {
      // Slightly organic bumpy baked cookie edge
      const pts = 14;
      for (let i = 0; i < pts; i++) {
        const a0 = (i / pts) * Math.PI * 2;
        const aMid = ((i + 0.5) / pts) * Math.PI * 2;
        const a1 = ((i + 1) / pts) * Math.PI * 2;
        const wobble = (i % 2 === 0 ? 1.04 : 0.98);
        const x0 = Math.cos(a0) * r * 0.98;
        const y0 = Math.sin(a0) * r * 0.98;
        const cx = Math.cos(aMid) * r * wobble * 1.02;
        const cy = Math.sin(aMid) * r * wobble * 1.02;
        const x1 = Math.cos(a1) * r * 0.98;
        const y1 = Math.sin(a1) * r * 0.98;
        if (i === 0) ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
      }
      ctx.closePath();
    } else if (acc === 'tart_rim') {
      // Fluted scalloped golden pastry tart crust
      const scallops = 16;
      for (let i = 0; i < scallops; i++) {
        const a0 = (i / scallops) * Math.PI * 2;
        const aMid = ((i + 0.5) / scallops) * Math.PI * 2;
        const a1 = ((i + 1) / scallops) * Math.PI * 2;
        const x0 = Math.cos(a0) * r * 0.96;
        const y0 = Math.sin(a0) * r * 0.96;
        const cx = Math.cos(aMid) * r * 1.07;
        const cy = Math.sin(aMid) * r * 1.07;
        const x1 = Math.cos(a1) * r * 0.96;
        const y1 = Math.sin(a1) * r * 0.96;
        if (i === 0) ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
      }
      ctx.closePath();
    } else if (acc === 'icecream_sprinkles') {
      // Classic ice cream scoop dome with ruffled scalloped cream collar at bottom!
      ctx.arc(0, -r * 0.06, r * 0.96, Math.PI * 0.92, Math.PI * 2.08);
      ctx.quadraticCurveTo(r * 1.08, r * 0.56, r * 0.72, r * 0.76);
      ctx.quadraticCurveTo(r * 0.42, r * 1.06, r * 0.14, r * 0.86);
      ctx.quadraticCurveTo(0, r * 1.08, -r * 0.16, r * 0.86);
      ctx.quadraticCurveTo(-r * 0.46, r * 1.06, -r * 0.74, r * 0.76);
      ctx.quadraticCurveTo(-r * 1.08, r * 0.56, -r * 0.93, r * 0.18);
      ctx.closePath();
    } else if (acc === 'macaron_band') {
      // Soft pillowy macaron silhouette
      ctx.ellipse(0, 0, r * 1.04, r * 0.95, 0, 0, Math.PI * 2);
    } else {
      // Classic lush plump round fruit (Watermelon, Melon, Kiwi, Coconut, Dragonfruit, Pomegranate, Passionfruit, Cake, Donut...)
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    }
  }

  // ---------- Back Exterior Accents (drawn BEHIND the main fruit body) ----------
  function drawItemExteriorBack(ctx, item, r) {
    const acc = item.accent;
    ctx.save();

    if (acc === 'pineapple_diamond') {
      // Grand layered tropical pineapple leaf crown!
      const backLeaves = [
        { ang: -0.62, len: 0.52, w: 0.15, col: '#2D8A3B' },
        { ang: 0.62,  len: 0.52, w: 0.15, col: '#2D8A3B' },
        { ang: -0.34, len: 0.66, w: 0.17, col: '#3CA84B' },
        { ang: 0.34,  len: 0.66, w: 0.17, col: '#3CA84B' },
        { ang: 0,     len: 0.76, w: 0.19, col: '#56C95E' }
      ];
      backLeaves.forEach((bl) => {
        ctx.save();
        ctx.translate(0, -r * 0.84);
        ctx.rotate(bl.ang);
        ctx.beginPath();
        ctx.moveTo(-r * bl.w, r * 0.10);
        ctx.quadraticCurveTo(-r * bl.w * 0.3, -r * bl.len * 0.6, 0, -r * bl.len);
        ctx.quadraticCurveTo(r * bl.w * 0.3, -r * bl.len * 0.6, r * bl.w, r * 0.10);
        ctx.closePath();
        ctx.fillStyle = bl.col;
        ctx.fill();
        ctx.strokeStyle = '#1B5E25';
        ctx.lineWidth = Math.max(1.4, r * 0.036);
        ctx.stroke();
        ctx.restore();
      });
    } else if (acc === 'dragon_scales') {
      // Layered curved magenta-to-lime flame fins ringing the dragonfruit!
      const count = 9;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 - Math.PI / 2;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(-r * 0.18, -r * 0.86);
        ctx.bezierCurveTo(-r * 0.22, -r * 1.06, r * 0.04, -r * 1.18, r * 0.16, -r * 1.24);
        ctx.bezierCurveTo(r * 0.16, -r * 1.06, r * 0.20, -r * 0.94, r * 0.14, -r * 0.86);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, -r * 0.86, 0, -r * 1.24);
        g.addColorStop(0, '#EC3888');
        g.addColorStop(0.55, '#F55B9E');
        g.addColorStop(0.72, '#84DB42');
        g.addColorStop(1, '#5DB82A');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = '#7A1142';
        ctx.lineWidth = Math.max(1.2, r * 0.032);
        ctx.stroke();
        ctx.restore();
      }
    } else if (acc === 'pomegranate_crown') {
      // Sculpted regal 4-prong pomegranate crown with dark interior depth
      ctx.fillStyle = '#99182D';
      ctx.strokeStyle = item.stroke;
      ctx.lineWidth = Math.max(1.4, r * 0.04);
      ctx.beginPath();
      ctx.moveTo(-r * 0.24, -r * 0.86);
      ctx.lineTo(-r * 0.34, -r * 1.18);
      ctx.lineTo(-r * 0.11, -r * 1.04);
      ctx.lineTo(0, -r * 1.24);
      ctx.lineTo(r * 0.11, -r * 1.04);
      ctx.lineTo(r * 0.34, -r * 1.18);
      ctx.lineTo(r * 0.24, -r * 0.86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Brighter front prong rim
      ctx.fillStyle = item.primary;
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, -r * 0.88);
      ctx.lineTo(-r * 0.16, -r * 1.12);
      ctx.lineTo(0, -r * 1.02);
      ctx.lineTo(r * 0.16, -r * 1.12);
      ctx.lineTo(r * 0.22, -r * 0.88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (acc === 'candy_swirl') {
      // Cute pleated candy wrapper wings on left & right of Bonbon!
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.beginPath();
        ctx.moveTo(r * 0.78, 0);
        ctx.lineTo(r * 1.28, -r * 0.42);
        ctx.quadraticCurveTo(r * 1.36, 0, r * 1.28, r * 0.42);
        ctx.closePath();
        ctx.fillStyle = '#9CE0FF';
        ctx.strokeStyle = item.stroke;
        ctx.lineWidth = Math.max(1.2, r * 0.055);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    } else if (acc === 'cake_candle') {
      // Striped festive birthday candle + warm glowing aura!
      const cw = r * 0.14;
      const ch = r * 0.28;
      const baseTop = -r - ch + r * 0.06;

      // Soft warm glow behind flame
      const flameY = baseTop - ch * 0.40;
      const glow = ctx.createRadialGradient(0, flameY, 1, 0, flameY, r * 0.24);
      glow.addColorStop(0, 'rgba(255, 224, 96, 0.55)');
      glow.addColorStop(1, 'rgba(255, 200, 60, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, flameY, r * 0.24, 0, Math.PI * 2);
      ctx.fill();

      // Candle stick
      ctx.fillStyle = '#FF7EA8';
      ctx.strokeStyle = '#AD3A63';
      ctx.lineWidth = Math.max(1.3, r * 0.032);
      ctx.beginPath();
      ctx.roundRect(-cw * 0.5, baseTop, cw, ch, Math.max(1.5, r * 0.03));
      ctx.fill();
      ctx.stroke();

      // Diagonal white stripe on candle
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1.2, cw * 0.24);
      ctx.beginPath();
      ctx.moveTo(-cw * 0.36, baseTop + ch * 0.35);
      ctx.lineTo(cw * 0.36, baseTop + ch * 0.15);
      ctx.moveTo(-cw * 0.36, baseTop + ch * 0.72);
      ctx.lineTo(cw * 0.36, baseTop + ch * 0.52);
      ctx.stroke();

      // Teardrop flame
      ctx.fillStyle = '#FFAE2B';
      ctx.beginPath();
      ctx.moveTo(0, flameY - ch * 0.48);
      ctx.quadraticCurveTo(cw * 0.72, flameY + ch * 0.1, 0, flameY + ch * 0.34);
      ctx.quadraticCurveTo(-cw * 0.72, flameY + ch * 0.1, 0, flameY - ch * 0.48);
      ctx.fill();

      ctx.fillStyle = '#FFF8B8';
      ctx.beginPath();
      ctx.ellipse(0, flameY + ch * 0.06, cw * 0.26, ch * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (acc === 'kiwi_ring') {
      // Subtle cute fuzzy kiwi hair ticks around outer peel!
      ctx.strokeStyle = '#7A5632';
      ctx.lineWidth = Math.max(1, r * 0.03);
      ctx.lineCap = 'round';
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98);
        ctx.lineTo(Math.cos(a) * r * 1.07, Math.sin(a) * r * 1.07);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // ---------- Clipped Interior Illustration Details ----------
  function drawItemInteriorTexture(ctx, item, r) {
    const acc = item.accent;
    ctx.save();
    traceItemSilhouette(ctx, item, r);
    ctx.clip();

    if (acc === 'watermelon_stripes' || acc === 'golden_melon_stripes') {
      // Authentic jagged, wavy organic watermelon bands!
      const isGold = acc === 'golden_melon_stripes';
      ctx.fillStyle = isGold ? 'rgba(156, 108, 8, 0.42)' : 'rgba(14, 78, 38, 0.54)';
      [-0.62, -0.22, 0.22, 0.62].forEach((offset, sIdx) => {
        const cx = offset * r;
        const w = r * 0.135;
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.6, -r * 1.15);
        // Jagged organic right edge down
        for (let step = 0; step <= 6; step++) {
          const t = -1.0 + (step / 6) * 2.0;
          const curve = Math.sin(t * 2.4 + sIdx) * r * 0.08 * (offset < 0 ? -1 : 1);
          const jag = (step % 2 === 0 ? 1.18 : 0.72) * w;
          ctx.lineTo(cx + curve + jag * 0.55, t * r * 1.08);
        }
        // Jagged organic left edge back up
        for (let step = 6; step >= 0; step--) {
          const t = -1.0 + (step / 6) * 2.0;
          const curve = Math.sin(t * 2.4 + sIdx) * r * 0.08 * (offset < 0 ? -1 : 1);
          const jag = (step % 2 === 1 ? 1.18 : 0.72) * w;
          ctx.lineTo(cx + curve - jag * 0.55, t * r * 1.08);
        }
        ctx.closePath();
        ctx.fill();
      });

      if (isGold) {
        // Shimmering star glints on Golden Watermelon
        ctx.fillStyle = 'rgba(255, 255, 230, 0.72)';
        [[-0.45, -0.42, 0.09], [0.54, -0.28, 0.07], [0.40, 0.48, 0.08]].forEach(([px, py, ps]) => {
          const sx = px * r, sy = py * r, s = ps * r;
          ctx.beginPath();
          ctx.moveTo(sx, sy - s);
          ctx.quadraticCurveTo(sx + s * 0.2, sy - s * 0.2, sx + s, sy);
          ctx.quadraticCurveTo(sx + s * 0.2, sy + s * 0.2, sx, sy + s);
          ctx.quadraticCurveTo(sx - s * 0.2, sy + s * 0.2, sx - s, sy);
          ctx.quadraticCurveTo(sx - s * 0.2, sy - s * 0.2, sx, sy - s);
          ctx.fill();
        });
      }
    } else if (acc === 'melon_net') {
      // Two-tone embossed Japanese/Turkish musk-melon netting!
      const drawLattice = (dx, dy, color, width) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        for (let i = -4; i <= 4; i++) {
          const off = i * r * 0.30;
          ctx.beginPath();
          ctx.moveTo(off - r + dx, -r + dy);
          ctx.quadraticCurveTo(off * 0.5 + dx, dy, off + r + dx, r + dy);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(off + r + dx, -r + dy);
          ctx.quadraticCurveTo(off * 0.5 + dx, dy, off - r + dx, r + dy);
          ctx.stroke();
        }
      };
      drawLattice(1.2, 1.4, 'rgba(84, 126, 42, 0.24)', Math.max(1.4, r * 0.032));
      drawLattice(0, 0, 'rgba(246, 252, 224, 0.56)', Math.max(1.5, r * 0.034));
    } else if (acc === 'pineapple_diamond') {
      // Sculpted scalloped pineapple scales with center buds!
      const step = r * 0.36;
      ctx.lineWidth = Math.max(1.4, r * 0.034);
      // Warm darker diamond lattice
      ctx.strokeStyle = 'rgba(156, 86, 6, 0.38)';
      for (let i = -4; i <= 4; i++) {
        const off = i * step;
        ctx.beginPath();
        ctx.moveTo(off - r, -r);
        ctx.lineTo(off + r, r);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(off + r, -r);
        ctx.lineTo(off - r, r);
        ctx.stroke();
      }
      // Cream highlight edge on upper diamond ridges + tiny pineapple eye pips
      ctx.strokeStyle = 'rgba(255, 245, 190, 0.42)';
      ctx.lineWidth = Math.max(1, r * 0.022);
      for (let i = -4; i <= 4; i++) {
        const off = i * step + 2;
        ctx.beginPath();
        ctx.moveTo(off - r, -r + 2);
        ctx.lineTo(off + r, r + 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(148, 76, 8, 0.42)';
      [
        [-0.54, -0.36], [0.54, -0.36], [-0.54, 0.36], [0.54, 0.36],
        [0, -0.68], [0, 0.68], [-0.72, 0], [0.72, 0]
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px * r, py * r, r * 0.042, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (acc === 'strawberry_seeds') {
      // Recessed dimpled strawberry seeds!
      const pts = [
        [-0.56, -0.22], [0.56, -0.22], [-0.66, 0.14], [0.66, 0.14],
        [-0.42, 0.56], [0.42, 0.56], [0, 0.74], [-0.26, -0.42], [0.26, -0.42],
        [-0.20, 0.78], [0.20, 0.78]
      ];
      pts.forEach(([px, py]) => {
        const sx = px * r, sy = py * r;
        // Soft dimple shadow
        ctx.fillStyle = 'rgba(140, 18, 42, 0.34)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + r * 0.015, r * 0.068, r * 0.098, px * 0.35, 0, Math.PI * 2);
        ctx.fill();
        // Golden cream seed
        ctx.fillStyle = '#FFE999';
        ctx.beginPath();
        ctx.ellipse(sx, sy, r * 0.048, r * 0.075, px * 0.35, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (acc === 'kiwi_ring') {
      // Authentic sliced emerald kiwi inside a warm fuzzy brown rim!
      // Outer fuzzy brown peel ring
      ctx.strokeStyle = '#9C7144';
      ctx.lineWidth = r * 0.24;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
      ctx.stroke();

      // Lighter kiwi-flesh inner gradient
      const kg = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r * 0.82);
      kg.addColorStop(0, '#F3FFD1');
      kg.addColorStop(0.32, '#D9F79A');
      kg.addColorStop(0.55, '#8CE04E');
      kg.addColorStop(1, '#58A827');
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.83, 0, Math.PI * 2);
      ctx.fill();

      // Radial translucent starburst rays from the pale center
      ctx.strokeStyle = 'rgba(248, 255, 224, 0.45)';
      ctx.lineWidth = Math.max(1.2, r * 0.028);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.20, Math.sin(a) * r * 0.20);
        ctx.lineTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68);
        ctx.stroke();
      }

      // Glossy teardrop black kiwi seeds radiating around the core!
      ctx.fillStyle = '#241B14';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.12;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * r * 0.56,
          Math.sin(a) * r * 0.56,
          r * 0.032,
          r * 0.062,
          a + Math.PI / 2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    } else if (acc === 'apple_stem') {
      // Sunlit golden-red blush & subtle apple top dimple shadow
      const bg = ctx.createRadialGradient(r * 0.36, -r * 0.16, r * 0.06, r * 0.3, -r * 0.1, r * 0.78);
      bg.addColorStop(0, 'rgba(255, 226, 138, 0.42)');
      bg.addColorStop(1, 'rgba(255, 180, 120, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);

      // Subtle shaded cavity under the stem
      ctx.fillStyle = 'rgba(110, 14, 24, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.80, r * 0.24, r * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (acc === 'pear_stem') {
      // Warm sunlit peach-blush on pear cheek + tiny pear freckles!
      const pg = ctx.createRadialGradient(r * 0.45, r * 0.28, r * 0.05, r * 0.42, r * 0.26, r * 0.65);
      pg.addColorStop(0, 'rgba(255, 168, 128, 0.48)');
      pg.addColorStop(1, 'rgba(255, 168, 128, 0)');
      ctx.fillStyle = pg;
      ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);

      ctx.fillStyle = 'rgba(128, 132, 32, 0.36)';
      [[-0.44, 0.44], [-0.54, 0.56], [0.46, 0.48], [0.56, 0.34], [0.34, 0.68]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px * r, py * r, r * 0.025, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (acc === 'peach_blush') {
      // Velvety apricot-to-rosy blush & iconic curved peach cleft line!
      const g = ctx.createRadialGradient(-r * 0.30, -r * 0.25, r * 0.1, -r * 0.15, -r * 0.15, r * 1.05);
      g.addColorStop(0, 'rgba(255, 236, 178, 0.65)');
      g.addColorStop(0.55, 'rgba(255, 152, 136, 0.25)');
      g.addColorStop(1, 'rgba(224, 72, 92, 0.35)');
      ctx.fillStyle = g;
      ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);

      // Iconic curved peach groove
      ctx.strokeStyle = 'rgba(182, 54, 68, 0.38)';
      ctx.lineWidth = Math.max(1.8, r * 0.04);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.90);
      ctx.bezierCurveTo(r * 0.28, -r * 0.54, r * 0.24, -r * 0.18, r * 0.10, -r * 0.08);
      ctx.stroke();
    } else if (acc === 'fig_top') {
      // Vertical purple-plum fig ribs + warm magenta-rose bottom blush
      const fg = ctx.createLinearGradient(0, -r, 0, r);
      fg.addColorStop(0, 'rgba(128, 176, 78, 0.32)');
      fg.addColorStop(0.28, 'rgba(139, 75, 168, 0)');
      fg.addColorStop(1, 'rgba(196, 62, 114, 0.36)');
      ctx.fillStyle = fg;
      ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);

      ctx.strokeStyle = 'rgba(230, 190, 255, 0.22)';
      ctx.lineWidth = Math.max(1.3, r * 0.04);
      [-0.44, 0.44].forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(ox * r * 0.3, -r * 0.85);
        ctx.quadraticCurveTo(ox * r * 1.45, r * 0.1, ox * r * 0.55, r * 0.95);
        ctx.stroke();
      });
    } else if (acc === 'citrus_leaf') {
      // Crisp citrus peel pores (subtle sunlit dimples on tangerine & lime!)
      ctx.fillStyle = item.id === 'mandalina'
        ? 'rgba(180, 68, 4, 0.22)'
        : 'rgba(54, 126, 10, 0.22)';
      [
        [-0.58, -0.32], [-0.46, -0.48], [0.56, -0.34], [0.46, -0.48],
        [-0.66, 0.26], [0.66, 0.24], [-0.40, 0.62], [0.42, 0.60]
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px * r, py * r, r * 0.032, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (acc === 'mango_blush') {
      // Vibrant tropical sunset mango gradient (gold -> orange -> ruby blush!)
      const mg = ctx.createLinearGradient(-r, -r * 0.8, r * 0.8, r);
      mg.addColorStop(0, 'rgba(255, 240, 96, 0.66)');
      mg.addColorStop(0.45, 'rgba(255, 134, 42, 0.28)');
      mg.addColorStop(1, 'rgba(222, 38, 68, 0.54)');
      ctx.fillStyle = mg;
      ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    } else if (acc === 'star_ribs') {
      // Translucent 5-star ridges with bright lemon-lime edge sheen
      ctx.strokeStyle = 'rgba(255, 252, 214, 0.62)';
      ctx.lineWidth = Math.max(1.8, r * 0.055);
      ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(130, 198, 42, 0.35)';
      ctx.lineWidth = Math.max(2, r * 0.08);
      traceItemSilhouette(ctx, item, r * 0.94);
      ctx.stroke();
    } else if (acc === 'berry_bumps') {
      // Interior beaded drupelet bubbles catching little specular dots!
      const ring = 9;
      for (let i = 0; i < ring; i++) {
        const a = (i / ring) * Math.PI * 2;
        const bx = Math.cos(a) * r * 0.66;
        const by = Math.sin(a) * r * 0.66;
        ctx.fillStyle = 'rgba(148, 16, 68, 0.26)';
        ctx.beginPath();
        ctx.arc(bx, by, r * 0.20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 214, 232, 0.42)';
        ctx.beginPath();
        ctx.arc(bx - r * 0.05, by - r * 0.06, r * 0.065, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (acc === 'lychee_dots') {
      // Authentic pebbled lychee rind bumps
      ctx.fillStyle = 'rgba(166, 36, 68, 0.22)';
      for (let row = -2; row <= 2; row++) {
        for (let col = -2; col <= 2; col++) {
          const px = (col * 0.34 + (row % 2 === 0 ? 0 : 0.17)) * r;
          const py = row * 0.32 * r;
          if (Math.hypot(px, py) > r * 0.38) {
            ctx.beginPath();
            ctx.arc(px, py, r * 0.085, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 230, 238, 0.28)';
            ctx.beginPath();
            ctx.arc(px - r * 0.02, py - r * 0.025, r * 0.03, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(166, 36, 68, 0.22)';
          }
        }
      }
    } else if (acc === 'passion_spots') {
      // Golden-lavender passionfruit skin flecks
      ctx.fillStyle = 'rgba(255, 230, 170, 0.46)';
      [
        [-0.54, -0.42, 0.048], [0.46, -0.50, 0.04], [-0.66, 0.12, 0.044],
        [0.64, 0.18, 0.05], [-0.42, 0.62, 0.04], [0.44, 0.56, 0.045], [0.06, -0.68, 0.036]
      ].forEach(([px, py, pr]) => {
        ctx.beginPath();
        ctx.arc(px * r, py * r, pr * r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (acc === 'dragon_scales') {
      // Subtle overlapping magenta-lime dragonfruit scale arcs on the body
      ctx.strokeStyle = 'rgba(166, 20, 86, 0.28)';
      ctx.lineWidth = Math.max(1.4, r * 0.034);
      [[-0.45, -0.35], [0.45, -0.35], [-0.52, 0.36], [0.52, 0.36], [0, -0.64]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px * r, py * r, r * 0.18, 0.2, Math.PI - 0.2);
        ctx.stroke();
      });
    } else if (acc === 'coconut_flower') {
      // Rich cocoa coconut husk fibers + 3 classic dark coconut eyes near top-left
      ctx.strokeStyle = 'rgba(66, 34, 16, 0.34)';
      ctx.lineWidth = Math.max(1.4, r * 0.028);
      ctx.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(i * r * 0.24, 0, r * 0.90, -0.78, 0.78);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(54, 28, 14, 0.42)';
      [[-0.24, -0.56], [-0.08, -0.66], [-0.34, -0.42]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.ellipse(px * r, py * r, r * 0.06, r * 0.08, -0.3, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (acc === 'candy_swirl') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
      ctx.lineWidth = Math.max(2, r * 0.15);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, -2.55, -0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0.65, 2.35);
      ctx.stroke();
    } else if (acc === 'macaron_band') {
      // Authentic French macaron: ruffled feet + thick piped cream center!
      ctx.fillStyle = '#FFF9F0';
      ctx.fillRect(-r * 1.1, -r * 0.15, r * 2.2, r * 0.30);
      // Ruffled pastel shell feet above & below cream
      ctx.fillStyle = 'rgba(255, 198, 214, 0.9)';
      for (let x = -1.0; x <= 1.0; x += 0.18) {
        ctx.beginPath();
        ctx.arc(x * r, -r * 0.16, r * 0.085, 0, Math.PI * 2);
        ctx.arc(x * r, r * 0.16, r * 0.085, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(176, 84, 114, 0.25)';
      ctx.lineWidth = Math.max(1, r * 0.032);
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, -r * 0.14);
      ctx.lineTo(r * 1.1, -r * 0.14);
      ctx.moveTo(-r * 1.1, r * 0.14);
      ctx.lineTo(r * 1.1, r * 0.14);
      ctx.stroke();
    } else if (acc === 'cookie_chips') {
      // Baked golden crust rim + melty glossy chocolate chunks!
      ctx.strokeStyle = 'rgba(154, 92, 32, 0.32)';
      ctx.lineWidth = r * 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
      ctx.stroke();

      [
        [-0.56, -0.34, 0.12], [0.54, -0.38, 0.11], [-0.58, 0.36, 0.11],
        [0.54, 0.32, 0.12], [0.02, -0.66, 0.10], [-0.14, 0.66, 0.10], [0.34, 0.62, 0.09]
      ].forEach(([px, py, pr]) => {
        ctx.fillStyle = '#522C18';
        ctx.beginPath();
        ctx.arc(px * r, py * r, pr * r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 224, 196, 0.35)';
        ctx.beginPath();
        ctx.arc((px - pr * 0.28) * r, (py - pr * 0.28) * r, pr * r * 0.32, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (acc === 'donut_icing') {
      // Thick wavy glossy strawberry glaze + specular frosting arc + 3D sprinkles!
      ctx.fillStyle = '#FF72A4';
      ctx.beginPath();
      ctx.moveTo(-r, -r);
      ctx.lineTo(r, -r);
      ctx.lineTo(r, r * 0.20);
      ctx.bezierCurveTo(r * 0.68, r * 0.44, r * 0.34, -r * 0.02, 0, r * 0.24);
      ctx.bezierCurveTo(-r * 0.34, r * 0.48, -r * 0.68, 0.0, -r, r * 0.22);
      ctx.closePath();
      ctx.fill();

      // Glaze shadow edge
      ctx.strokeStyle = 'rgba(182, 48, 94, 0.32)';
      ctx.lineWidth = Math.max(1.5, r * 0.045);
      ctx.stroke();

      const sprinkles = [
        [-0.52, -0.48, '#FFF37A', 0.45], [0.48, -0.50, '#7CEBFF', -0.5],
        [0.02, -0.68, '#FFFFFF', 0.15], [-0.64, -0.14, '#9CFF9E', -0.35],
        [0.62, -0.14, '#FFF37A', 0.62], [-0.18, -0.36, '#FFB347', -0.2]
      ];
      ctx.lineWidth = Math.max(1.8, r * 0.068);
      ctx.lineCap = 'round';
      sprinkles.forEach(([px, py, col, ang]) => {
        ctx.strokeStyle = col;
        ctx.save();
        ctx.translate(px * r, py * r);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(-r * 0.085, 0);
        ctx.lineTo(r * 0.085, 0);
        ctx.stroke();
        ctx.restore();
      });
    } else if (acc === 'cupcake_cherry') {
      // Swirled frosting ridges on top + fluted pastel paper liner at bottom!
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = Math.max(2, r * 0.08);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -r * 0.34, r * 0.44, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();

      ctx.fillStyle = '#FFE3EC';
      ctx.fillRect(-r, r * 0.34, r * 2, r * 0.72);
      ctx.strokeStyle = 'rgba(196, 108, 148, 0.42)';
      ctx.lineWidth = Math.max(1.4, r * 0.042);
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * r * 0.27, r * 0.34);
        ctx.lineTo(i * r * 0.21, r * 1.04);
        ctx.stroke();
      }
      // Scalloped frosting lip overlapping wrapper
      ctx.fillStyle = item.primary;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(i * r * 0.36, r * 0.33, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (acc === 'pancake_butter') {
      // Rich glossy amber maple syrup drips + melting butter pat!
      ctx.fillStyle = '#B85D10';
      ctx.beginPath();
      ctx.moveTo(-r, -r);
      ctx.lineTo(r, -r);
      ctx.lineTo(r, -r * 0.38);
      ctx.quadraticCurveTo(r * 0.56, -r * 0.08, r * 0.26, -r * 0.42);
      ctx.quadraticCurveTo(0, -r * 0.14, -r * 0.32, -r * 0.44);
      ctx.quadraticCurveTo(-r * 0.68, -r * 0.16, -r, -r * 0.40);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFF088';
      ctx.strokeStyle = '#D9A826';
      ctx.lineWidth = Math.max(1.2, r * 0.032);
      ctx.beginPath();
      ctx.roundRect(-r * 0.24, -r * 0.74, r * 0.48, r * 0.25, r * 0.06);
      ctx.fill();
      ctx.stroke();
    } else if (acc === 'waffle_grid') {
      // Recessed 3D toasted Belgian waffle pockets!
      const cell = r * 0.34;
      for (let gx = -2; gx <= 2; gx++) {
        for (let gy = -2; gy <= 2; gy++) {
          const x = gx * cell - cell * 0.36;
          const y = gy * cell - cell * 0.36;
          ctx.fillStyle = 'rgba(148, 84, 14, 0.24)';
          ctx.beginPath();
          ctx.roundRect(x, y, cell * 0.72, cell * 0.72, r * 0.05);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 232, 168, 0.38)';
          ctx.lineWidth = Math.max(1, r * 0.022);
          ctx.stroke();
        }
      }
    } else if (acc === 'icecream_sprinkles' || acc === 'cake_candle') {
      // Luscious wavy cream/strawberry frosting drip + sprinkles!
      ctx.fillStyle = acc === 'cake_candle' ? '#FF80AB' : '#FFF7FA';
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, -r * 1.1);
      ctx.lineTo(r * 1.1, -r * 1.1);
      ctx.lineTo(r * 1.1, -r * 0.32);
      ctx.quadraticCurveTo(r * 0.66, -r * 0.04, r * 0.32, -r * 0.34);
      ctx.quadraticCurveTo(0, -r * 0.06, -r * 0.32, -r * 0.34);
      ctx.quadraticCurveTo(-r * 0.66, -r * 0.04, -r * 1.1, -r * 0.32);
      ctx.closePath();
      ctx.fill();

      if (acc === 'cake_candle') {
        // Piped white whipped-cream rosettes along top rim
        ctx.fillStyle = '#FFFFFF';
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(i * r * 0.28, -r * 0.78, r * 0.11, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const cols = ['#FFE45E', '#6BE0FF', '#91F29B', '#FF6B9D'];
      for (let i = 0; i < 7; i++) {
        const px = (-0.60 + i * 0.20) * r;
        const py = (-0.54 + (i % 2) * 0.14) * r;
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.arc(px, py, r * 0.046, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (acc === 'tart_rim') {
      // Golden pastry crust rim + creamy custard + fresh berries & mint!
      ctx.strokeStyle = '#D68D36';
      ctx.lineWidth = r * 0.20;
      traceItemSilhouette(ctx, item, r * 0.95);
      ctx.stroke();

      // Fresh garnish cluster near top
      drawCartoonLeaf(ctx, -r * 0.32, -r * 0.58, r * 0.18, r * 0.09, -0.5, '#68D158', '#3B9E34', '#266E22');
      drawCartoonLeaf(ctx, r * 0.32, -r * 0.58, r * 0.18, r * 0.09, 0.5, '#68D158', '#3B9E34', '#266E22');
      [[-0.22, -0.58, '#FF4D6D'], [0.22, -0.58, '#FF4D6D'], [0, -0.66, '#4E6BE0']].forEach(([px, py, c]) => {
        ctx.fillStyle = c;
        ctx.strokeStyle = 'rgba(40, 20, 30, 0.4)';
        ctx.lineWidth = Math.max(1, r * 0.025);
        ctx.beginPath();
        ctx.arc(px * r, py * r, r * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.arc((px - 0.04) * r, (py - 0.04) * r, r * 0.035, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }

  // ---------- Front Exterior Accents (stems, calyxes, lush cartoon leaves, flowers) ----------
  function drawItemExteriorFront(ctx, item, r) {
    const acc = item.accent;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (acc === 'strawberry_seeds') {
      // Lush 5-point jagged green leafy strawberry calyx hugging the top!
      ctx.fillStyle = '#4BC447';
      ctx.strokeStyle = '#237522';
      ctx.lineWidth = Math.max(1.3, r * 0.045);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.02);
      ctx.lineTo(r * 0.24, -r * 0.94);
      ctx.lineTo(r * 0.62, -r * 0.88);
      ctx.quadraticCurveTo(r * 0.40, -r * 0.62, r * 0.26, -r * 0.62);
      ctx.lineTo(0, -r * 0.44);
      ctx.lineTo(-r * 0.26, -r * 0.62);
      ctx.quadraticCurveTo(-r * 0.40, -r * 0.62, -r * 0.62, -r * 0.88);
      ctx.lineTo(-r * 0.24, -r * 0.94);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny green stem
      ctx.strokeStyle = '#2D852A';
      ctx.lineWidth = Math.max(1.8, r * 0.075);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.quadraticCurveTo(r * 0.04, -r * 1.15, r * 0.14, -r * 1.14);
      ctx.stroke();
    } else if (acc === 'stem_cherry' || acc === 'apple_stem' || acc === 'pear_stem') {
      const stemTopY = acc === 'pear_stem' ? -r * 1.02 : -r * 0.84;
      ctx.strokeStyle = acc === 'stem_cherry' ? '#4C8F32' : '#6B4226';
      ctx.lineWidth = Math.max(2, r * 0.078);
      ctx.beginPath();
      ctx.moveTo(0, stemTopY);
      ctx.quadraticCurveTo(r * 0.08, stemTopY - r * 0.34, r * 0.28, stemTopY - r * 0.28);
      ctx.stroke();

      drawCartoonLeaf(
        ctx,
        r * 0.28,
        stemTopY - r * 0.14,
        r * 0.26,
        r * 0.13,
        -0.42,
        '#6BE05C',
        '#3BA636',
        '#226E20'
      );
    } else if (acc === 'fig_top') {
      // Tiny green-brown fig top stem
      ctx.strokeStyle = '#6B5430';
      ctx.lineWidth = Math.max(1.8, r * 0.075);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.06);
      ctx.quadraticCurveTo(r * 0.06, -r * 1.22, r * 0.14, -r * 1.20);
      ctx.stroke();
    } else if (acc === 'citrus_leaf' || acc === 'peach_blush' || acc === 'mango_blush' || acc === 'lychee_dots' || acc === 'mochi_leaf') {
      const leafY = acc === 'peach_blush' ? -r * 0.86 : -r * 0.96;
      if (acc === 'peach_blush' || item.id === 'mandalina') {
        // Twin fresh leaves!
        drawCartoonLeaf(ctx, -r * 0.22, leafY - r * 0.04, r * 0.22, r * 0.11, 2.65, '#68DB5A', '#3BA336', '#216E1F');
      }
      drawCartoonLeaf(
        ctx,
        r * 0.24,
        leafY - r * 0.05,
        acc === 'mango_blush' ? r * 0.32 : r * 0.25,
        r * 0.12,
        -0.42,
        '#68DB5A',
        '#389E33',
        '#216E1F'
      );
    } else if (acc === 'crown_blueberry') {
      // Authentic 5-point scalloped blueberry rosette crown!
      ctx.fillStyle = '#2B4096';
      ctx.strokeStyle = '#1B2A6B';
      ctx.lineWidth = Math.max(1.2, r * 0.05);
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, -r * 0.86);
      ctx.lineTo(-r * 0.22, -r * 1.12);
      ctx.lineTo(-r * 0.06, -r * 0.98);
      ctx.lineTo(0, -r * 1.14);
      ctx.lineTo(r * 0.06, -r * 0.98);
      ctx.lineTo(r * 0.22, -r * 1.12);
      ctx.lineTo(r * 0.34, -r * 0.86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (acc === 'berry_bumps') {
      // Cute green starry raspberry crown
      drawCartoonLeaf(ctx, -r * 0.20, -r * 0.96, r * 0.22, r * 0.10, 2.75, '#66D658', '#389C34', '#226B20');
      drawCartoonLeaf(ctx, r * 0.20, -r * 0.96, r * 0.22, r * 0.10, -0.38, '#66D658', '#389C34', '#226B20');
    } else if (acc === 'melon_net') {
      // Classic T-shaped woody cantaloupe/musk-melon stem!
      ctx.strokeStyle = '#6E8C3B';
      ctx.lineWidth = Math.max(2.2, r * 0.062);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.96);
      ctx.lineTo(0, -r * 1.14);
      ctx.moveTo(-r * 0.22, -r * 1.14);
      ctx.quadraticCurveTo(0, -r * 1.18, r * 0.22, -r * 1.12);
      ctx.stroke();
    } else if (acc === 'watermelon_stripes' || acc === 'golden_melon_stripes' || acc === 'passion_spots') {
      // Curly cute vine + lush leaf on big melons
      ctx.strokeStyle = '#3C7529';
      ctx.lineWidth = Math.max(2, r * 0.05);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.96);
      ctx.bezierCurveTo(r * 0.06, -r * 1.18, r * 0.26, -r * 1.16, r * 0.20, -r * 1.02);
      ctx.stroke();
      if (acc !== 'passion_spots') {
        drawCartoonLeaf(ctx, -r * 0.22, -r * 1.02, r * 0.22, r * 0.11, 2.7, '#5CD152', '#2E912C', '#1A5E1A');
      }
    } else if (acc === 'coconut_flower') {
      // Lush pink & gold tropical hibiscus blossom perched on the side!
      ctx.save();
      ctx.translate(r * 0.56, -r * 0.62);
      drawCartoonLeaf(ctx, -r * 0.16, r * 0.10, r * 0.18, r * 0.09, 2.5, '#5ED154', '#2E912B', '#1B611A');
      const pr = r * 0.16;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.fillStyle = i % 2 === 0 ? '#FF75A4' : '#FF8EB6';
        ctx.strokeStyle = '#BF3668';
        ctx.lineWidth = Math.max(1, r * 0.02);
        ctx.beginPath();
        ctx.arc(Math.cos(a) * pr * 0.85, Math.sin(a) * pr * 0.85, pr * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#FFE45E';
      ctx.beginPath();
      ctx.arc(0, 0, pr * 0.50, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (acc === 'cupcake_cherry') {
      // Glossy red cherry with stem atop cupcake
      ctx.strokeStyle = '#4C8F32';
      ctx.lineWidth = Math.max(1.4, r * 0.042);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.08);
      ctx.quadraticCurveTo(r * 0.12, -r * 1.24, r * 0.22, -r * 1.18);
      ctx.stroke();

      ctx.fillStyle = '#E63956';
      ctx.strokeStyle = '#8F162C';
      ctx.lineWidth = Math.max(1.3, r * 0.038);
      ctx.beginPath();
      ctx.arc(0, -r * 0.96, r * 0.19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(-r * 0.06, -r * 1.02, r * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ---------- Dynamic Expressive Faces ----------
  function drawFace(ctx, r, item, faceStyle, state) {
    const style = faceStyle || 'sirin';
    const expr = (state && state.expression) || 'idle';
    const blinking = !!(state && state.blinking);
    const tier = item.tier !== undefined ? item.tier : 5;

    // Gentle vertical offset per silhouette so faces sit naturally on pear belly, below strawberry cap, etc.
    let faceOffsetY = 0;
    if (item.accent === 'pear_stem' || item.accent === 'fig_top') {
      faceOffsetY = r * 0.18;
    } else if (item.accent === 'strawberry_seeds' || item.accent === 'pancake_butter' || item.accent === 'cake_candle') {
      faceOffsetY = r * 0.12;
    } else if (item.accent === 'cupcake_cherry') {
      faceOffsetY = -r * 0.06;
    }

    ctx.save();
    ctx.translate(0, faceOffsetY);

    const ink = '#2A1C1A';
    const eyeSpacing = r * 0.30;
    const eyeY = r * 0.02;
    const mouthY = r * 0.17;
    const cheekX = r * 0.45;
    const cheekY = r * 0.15;
    const strokeW = Math.max(1.6, r * 0.068);

    // 1. Rosy cheeks
    const cheekAlpha = style === 'sade' ? 0.42 : (expr === 'happy' ? 0.84 : 0.65);
    ctx.fillStyle = item.cheek || '#FF8FA8';
    ctx.globalAlpha = cheekAlpha;
    ctx.beginPath();
    ctx.ellipse(-cheekX, cheekY, r * 0.135, r * 0.08, 0, 0, Math.PI * 2);
    ctx.ellipse(cheekX, cheekY, r * 0.135, r * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 2. Eyes
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = strokeW;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (expr === 'dizzy') {
      [-eyeSpacing, eyeSpacing].forEach((ex) => {
        const s = r * 0.095;
        ctx.beginPath();
        ctx.moveTo(ex - s, eyeY - s);
        ctx.lineTo(ex + s, eyeY + s);
        ctx.moveTo(ex + s, eyeY - s);
        ctx.lineTo(ex - s, eyeY + s);
        ctx.stroke();
      });
    } else if (expr === 'panic') {
      const s = r * 0.105;
      ctx.beginPath();
      ctx.moveTo(-eyeSpacing - s, eyeY - s * 0.85);
      ctx.lineTo(-eyeSpacing + s * 0.7, eyeY);
      ctx.lineTo(-eyeSpacing - s, eyeY + s * 0.85);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(eyeSpacing + s, eyeY - s * 0.85);
      ctx.lineTo(eyeSpacing - s * 0.7, eyeY);
      ctx.lineTo(eyeSpacing + s, eyeY + s * 0.85);
      ctx.stroke();

      // Animated blue sweat drop
      ctx.fillStyle = '#6BD4FF';
      ctx.strokeStyle = '#2B8AB8';
      ctx.lineWidth = Math.max(1, r * 0.03);
      const sx = r * 0.48;
      const sy = -r * 0.26;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r * 0.14);
      ctx.quadraticCurveTo(sx + r * 0.11, sy + r * 0.04, sx, sy + r * 0.10);
      ctx.quadraticCurveTo(sx - r * 0.11, sy + r * 0.04, sx, sy - r * 0.14);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.lineWidth = strokeW;
    } else if (expr === 'happy') {
      const ew = r * 0.115;
      [-eyeSpacing, eyeSpacing].forEach((ex) => {
        ctx.beginPath();
        ctx.arc(ex, eyeY + ew * 0.25, ew, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });
    } else if (blinking) {
      const ew = r * 0.105;
      [-eyeSpacing, eyeSpacing].forEach((ex) => {
        ctx.beginPath();
        ctx.moveTo(ex - ew, eyeY);
        ctx.quadraticCurveTo(ex, eyeY + ew * 0.45, ex + ew, eyeY);
        ctx.stroke();
      });
    } else {
      if (style === 'komik') {
        const leftR = r * 0.155;
        const rightR = r * (tier % 2 === 0 ? 0.125 : 0.165);
        [
          { x: -eyeSpacing, er: leftR, px: 0.22, py: expr === 'falling' ? 0.28 : -0.05 },
          { x: eyeSpacing, er: rightR, px: -0.18, py: expr === 'falling' ? 0.28 : 0.12 }
        ].forEach((eye) => {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = ink;
          ctx.lineWidth = Math.max(1.2, r * 0.042);
          ctx.beginPath();
          ctx.arc(eye.x, eyeY, eye.er, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(eye.x + eye.er * eye.px, eyeY + eye.er * eye.py, eye.er * 0.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(eye.x + eye.er * eye.px - eye.er * 0.16, eyeY + eye.er * eye.py - eye.er * 0.16, eye.er * 0.18, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (style === 'havali') {
        if (r >= 44) {
          const gw = r * 0.27;
          const gh = r * 0.19;
          ctx.fillStyle = '#231D26';
          ctx.beginPath();
          ctx.roundRect(-eyeSpacing - gw * 0.52, eyeY - gh * 0.52, gw, gh, gh * 0.35);
          ctx.roundRect(eyeSpacing - gw * 0.48, eyeY - gh * 0.52, gw, gh, gh * 0.35);
          ctx.fill();

          ctx.strokeStyle = '#231D26';
          ctx.lineWidth = Math.max(2, r * 0.06);
          ctx.beginPath();
          ctx.moveTo(-eyeSpacing + gw * 0.42, eyeY - gh * 0.15);
          ctx.lineTo(eyeSpacing - gw * 0.42, eyeY - gh * 0.15);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255,255,255,0.48)';
          ctx.lineWidth = Math.max(1.4, r * 0.038);
          [-eyeSpacing, eyeSpacing].forEach((ex) => {
            ctx.beginPath();
            ctx.moveTo(ex - gw * 0.25, eyeY + gh * 0.25);
            ctx.lineTo(ex + gw * 0.15, eyeY - gh * 0.28);
            ctx.stroke();
          });
        } else {
          const er = r * 0.115;
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(-eyeSpacing, eyeY, er, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-eyeSpacing - er * 0.28, eyeY - er * 0.28, er * 0.34, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = ink;
          ctx.lineWidth = strokeW;
          ctx.beginPath();
          ctx.moveTo(eyeSpacing - er, eyeY);
          ctx.quadraticCurveTo(eyeSpacing, eyeY - er * 0.65, eyeSpacing + er, eyeY);
          ctx.stroke();
        }
      } else if (style === 'sade') {
        const er = Math.max(1.8, r * 0.088);
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(-eyeSpacing, eyeY, er, 0, Math.PI * 2);
        ctx.arc(eyeSpacing, eyeY, er, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const er = Math.max(2.2, r * 0.118);
        [-eyeSpacing, eyeSpacing].forEach((ex) => {
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(ex, eyeY, er, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(ex - er * 0.30, eyeY - er * 0.30, er * 0.38, 0, Math.PI * 2);
          ctx.fill();

          if (r >= 26) {
            ctx.beginPath();
            ctx.arc(ex + er * 0.28, eyeY + er * 0.24, er * 0.18, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }
    }

    // 3. Mouth
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = strokeW;

    if (expr === 'falling') {
      ctx.fillStyle = '#D94B64';
      ctx.beginPath();
      ctx.ellipse(0, mouthY + r * 0.03, r * 0.085, r * 0.105, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'panic') {
      const mw = r * 0.14;
      ctx.beginPath();
      ctx.moveTo(-mw, mouthY + r * 0.04);
      ctx.quadraticCurveTo(-mw * 0.5, mouthY - r * 0.03, 0, mouthY + r * 0.04);
      ctx.quadraticCurveTo(mw * 0.5, mouthY + r * 0.11, mw, mouthY + r * 0.04);
      ctx.stroke();
    } else if (expr === 'dizzy') {
      ctx.beginPath();
      ctx.arc(0, mouthY + r * 0.07, r * 0.08, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (expr === 'happy') {
      const mw = r * 0.17;
      ctx.fillStyle = '#D6455E';
      ctx.beginPath();
      ctx.arc(0, mouthY - r * 0.02, mw, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === 'komik') {
      const mw = r * 0.16;
      ctx.beginPath();
      ctx.moveTo(-mw, mouthY);
      ctx.quadraticCurveTo(0, mouthY + r * 0.14, mw, mouthY);
      ctx.stroke();
      ctx.fillStyle = '#FF6B88';
      ctx.beginPath();
      ctx.arc(r * 0.05, mouthY + r * 0.07, r * 0.068, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else if (style === 'havali') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.12, mouthY + r * 0.04);
      ctx.quadraticCurveTo(r * 0.04, mouthY + r * 0.07, r * 0.16, mouthY - r * 0.05);
      ctx.stroke();
    } else if (style === 'sade') {
      ctx.beginPath();
      ctx.arc(0, mouthY - r * 0.02, r * 0.095, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else {
      if (tier % 2 === 1 && r >= 24) {
        const w = r * 0.09;
        ctx.beginPath();
        ctx.arc(-w, mouthY - r * 0.01, w, 0.15, Math.PI - 0.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w, mouthY - r * 0.01, w, 0.1, Math.PI - 0.15);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, mouthY - r * 0.03, r * 0.125, 0.18, Math.PI - 0.18);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // ---------- Master HD Cartoon Fruit Drawing Routine ----------
  function drawFruit(ctx, x, y, r, angle, item, faceStyle, opts) {
    const o = opts || {};
    const sx = (o.scaleX !== undefined ? o.scaleX : 1);
    const sy = (o.scaleY !== undefined ? o.scaleY : 1);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    ctx.scale(sx, sy);

    // 1. Back exterior accents (pineapple crown, dragonfruit fins, candy wings, candle, kiwi fuzz)
    drawItemExteriorBack(ctx, item, r);

    // 2. Sculpted iconic cartoon silhouette + painterly 3-stop shading
    const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.38, r * 0.06, 0, r * 0.06, r * 1.15);
    grad.addColorStop(0, item.light);
    grad.addColorStop(0.52, item.primary);
    grad.addColorStop(1, item.dark);

    traceItemSilhouette(ctx, item, r);
    ctx.fillStyle = grad;
    ctx.fill();

    // 3. Clipped interior textures (jagged melon stripes, kiwi slice, embossed net, seeds, icing...)
    drawItemInteriorTexture(ctx, item, r);

    // 4. Soft sunlit inner rim-light bounce (bottom-right) + glossy dual cartoon speculars (top-left)
    ctx.save();
    traceItemSilhouette(ctx, item, r);
    ctx.clip();

    // Soft bottom-right ambient bounce light gives true plush 3D volume
    ctx.strokeStyle = 'rgba(255, 252, 232, 0.26)';
    ctx.lineWidth = Math.max(2, r * 0.10);
    ctx.beginPath();
    ctx.arc(r * 0.04, r * 0.04, r * 0.90, 0.25, 1.48);
    ctx.stroke();

    // Matte items get softer sheen; glossy fruits get crisp double candy speculars
    const isMatte = item.accent === 'peach_blush' || item.accent === 'kiwi_ring' || item.accent === 'mochi_leaf' || item.accent === 'cookie_chips';
    ctx.save();
    ctx.translate(-r * 0.34, -r * 0.38);
    ctx.rotate(-0.52);
    ctx.fillStyle = isMatte ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.27, r * 0.125, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!isMatte) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(-r * 0.22, r * 0.18, r * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();

    // 5. Crisp warm cartoon outline hugging the exact sculpted silhouette
    traceItemSilhouette(ctx, item, r);
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = Math.max(1.7, Math.min(3.8, r * 0.054));
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 6. Front exterior accents (veined leaves, stems, strawberry calyx, hibiscus flower)
    drawItemExteriorFront(ctx, item, r);

    // 7. Expressive cartoon face
    drawFace(ctx, r, item, faceStyle, o.faceState);

    ctx.restore();
  }

  // ---------- High-Res Mini Canvas Icon Renderer ----------
  function renderItemToCanvas(canvas, item, faceStyle) {
    if (!canvas || !item) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (!canvas.dataset.cssSize) {
      const initial = canvas.clientWidth || parseInt(canvas.getAttribute('width'), 10) || 40;
      canvas.dataset.cssSize = String(initial);
    }
    const cssSize = canvas.clientWidth || parseInt(canvas.dataset.cssSize, 10) || 40;
    const targetPx = Math.round(cssSize * dpr);
    if (canvas.width !== targetPx || canvas.height !== targetPx) {
      canvas.width = targetPx;
      canvas.height = targetPx;
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssSize, cssSize);

    const r = cssSize * 0.34;
    drawFruit(ctx, cssSize * 0.5, cssSize * 0.56, r, 0, item, faceStyle, {
      faceState: { expression: 'idle', blinking: false }
    });
    ctx.restore();
  }

  // ---------- Main Game Canvas Renderer ----------
  class GameRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.rings = [];
      this.popups = [];
      this.motes = [];
      for (let i = 0; i < 14; i++) {
        this.motes.push({
          x: P.JAR_LEFT + 20 + Math.random() * (P.JAR_RIGHT - P.JAR_LEFT - 40),
          y: P.JAR_TOP + 20 + Math.random() * (P.JAR_BOTTOM - P.JAR_TOP - 40),
          r: 1.5 + Math.random() * 2.5,
          spd: 8 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.cloudBlink = 2.8;
      this.cloudBlinkDur = 0;
      this.cloudHappy = 0;
      this.time = 0;
      this.resize();
      if (typeof ResizeObserver === 'function' && canvas.parentElement) {
        this._ro = new ResizeObserver(() => this.resize());
        this._ro.observe(canvas.parentElement);
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      this.dpr = dpr;
      this.canvas.width = Math.round(P.WORLD_W * dpr);
      this.canvas.height = Math.round(P.WORLD_H * dpr);

      const wrap = this.canvas.parentElement;
      if (wrap) {
        const availW = wrap.clientWidth;
        const availH = wrap.clientHeight;
        if (availW > 0 && availH > 0) {
          const targetAspect = P.WORLD_W / P.WORLD_H;
          let cssW, cssH;
          if (availW / availH > targetAspect) {
            cssH = availH;
            cssW = cssH * targetAspect;
          } else {
            cssW = availW;
            cssH = cssW / targetAspect;
          }
          this.canvas.style.width = Math.floor(cssW) + 'px';
          this.canvas.style.height = Math.floor(cssH) + 'px';
        }
      }
    }

    clearFX() {
      this.particles = [];
      this.rings = [];
      this.popups = [];
      this.cloudHappy = 0;
    }

    triggerCloudHappy() {
      this.cloudHappy = 0.35;
    }

    spawnMergeFX(x, y, radius, color, points, combo, isSupernova) {
      this.rings.push({
        x: x,
        y: y,
        r: radius * 0.55,
        maxR: isSupernova ? 195 : radius * 1.9,
        alpha: 0.88,
        color: isSupernova ? '#FFD84D' : color,
        lineWidth: isSupernova ? 8 : Math.max(3, radius * 0.08)
      });

      const count = isSupernova ? 38 : Math.min(22, 9 + Math.floor(radius * 0.14));
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const spd = (isSupernova ? 185 : 98) + Math.random() * (isSupernova ? 245 : 155);
        const isStar = i % 3 === 0 || isSupernova;
        this.particles.push({
          x: x + Math.cos(ang) * radius * 0.25,
          y: y + Math.sin(ang) * radius * 0.25,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 48,
          size: isStar ? 5 + Math.random() * 5.5 : 3.5 + Math.random() * 4.5,
          color: isSupernova
            ? ['#FFD84D', '#FF6B9D', '#6BE0FF', '#7CE86B'][i % 4]
            : (isStar ? '#FFF8CC' : color),
          alpha: 1,
          life: 0.46 + Math.random() * 0.36,
          isStar: isStar,
          rot: Math.random() * Math.PI
        });
      }

      const I18n = global.MeloI18n;
      let label = '+' + points;
      let subLabel = '';
      if (isSupernova) {
        subLabel = I18n ? I18n.t('popSupernova') : 'SÜPERNOVA!';
      } else if (combo >= 4) {
        subLabel = I18n ? I18n.t('popEpic', { n: combo }) : ('🔥 ' + combo + 'x EFSANE!');
      } else if (combo === 3) {
        subLabel = I18n ? I18n.t('popChain') : '✨ 3x ZİNCİR!';
      } else if (combo === 2) {
        subLabel = I18n ? I18n.t('popCombo') : '2x KOMBO!';
      }

      this.popups.push({
        x: Math.max(58, Math.min(P.WORLD_W - 58, x)),
        y: Math.max(P.JAR_TOP + 16, y - radius * 0.3),
        vy: -58,
        label: label,
        subLabel: subLabel,
        color: isSupernova ? '#D97706' : (combo >= 2 ? '#E11D48' : '#7C3E18'),
        alpha: 1,
        scale: combo >= 2 || isSupernova ? 1.18 : 1.0,
        life: 0.96
      });
    }

    updateFX(dt) {
      this.time += dt;

      if (this.cloudHappy > 0) this.cloudHappy = Math.max(0, this.cloudHappy - dt);
      if (this.cloudBlinkDur > 0) {
        this.cloudBlinkDur = Math.max(0, this.cloudBlinkDur - dt);
      } else {
        this.cloudBlink -= dt;
        if (this.cloudBlink <= 0) {
          this.cloudBlinkDur = 0.14;
          this.cloudBlink = 3.0 + Math.random() * 3.5;
        }
      }

      // Gentle ambient sunlit motes inside the jar
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        m.y -= m.spd * dt;
        m.x += Math.sin(this.time * 1.4 + m.phase) * 5 * dt;
        if (m.y < P.JAR_TOP + 12) {
          m.y = P.JAR_BOTTOM - 16;
          m.x = P.JAR_LEFT + 20 + Math.random() * (P.JAR_RIGHT - P.JAR_LEFT - 40);
        }
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const ring = this.rings[i];
        ring.r += (ring.maxR - ring.r) * Math.min(1, dt * 11);
        ring.alpha -= dt * 2.4;
        if (ring.alpha <= 0.02) this.rings.splice(i, 1);
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.vy += 420 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rot += dt * 4;
        pt.life -= dt;
        pt.alpha = Math.max(0, pt.life / 0.55);
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y += pop.vy * dt;
        pop.vy *= 0.94;
        pop.life -= dt;
        pop.alpha = Math.min(1, pop.life * 2.2);
        if (pop.life <= 0) this.popups.splice(i, 1);
      }
    }

    render(state) {
      const ctx = this.ctx;
      const world = state.world;
      const lineup = state.lineup;
      const faceStyle = state.faceStyle;
      const palette = state.palette;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, P.WORLD_W, P.WORLD_H);

      if (world.shakeAnim > 0) {
        const mag = (world.shakeAnim / 0.42) * 5.8;
        const sx = Math.sin(this.time * 48) * mag;
        const sy = Math.cos(this.time * 38) * mag * 0.4;
        ctx.translate(sx, sy);
      }

      // 1. Frosted Glass Jar Backplate & Sunlit Motes
      this._drawJarBack(ctx, palette);

      // 2. Danger Line
      this._drawDangerLine(ctx, world);

      // 3. Soft-Faded Skill Aim Beam & Held Fruit + Puff Cloud Mascot
      if (!world.gameOver) {
        this._drawAimAndDropper(ctx, state, palette);
      }

      // 4. All Physics Fruits
      for (let i = 0; i < world.bodies.length; i++) {
        const b = world.bodies[i];
        const item = lineup[b.tier] || lineup[0];

        // Soft warm contact shadow behind each fruit
        ctx.save();
        ctx.fillStyle = 'rgba(72, 40, 20, 0.11)';
        ctx.beginPath();
        ctx.ellipse(b.x + 2.5, b.y + 4.5, b.r * b.scale * 0.98, b.r * b.scale * 0.94, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        let expression = 'idle';
        if (world.gameOver) {
          expression = 'dizzy';
        } else if (b.happyTimer > 0) {
          expression = 'happy';
        } else if (b.panic > 0.35) {
          expression = 'panic';
        } else if (b.age < 0.85 && b.vy > 210) {
          expression = 'falling';
        }

        const scaleX = b.scale * (1 + b.squish * 0.75);
        const scaleY = b.scale * (1 - b.squish * 0.65);

        drawFruit(ctx, b.x, b.y, b.r, b.angle, item, faceStyle, {
          scaleX: scaleX,
          scaleY: scaleY,
          faceState: {
            expression: expression,
            blinking: b.blinkDur > 0
          }
        });
      }

      // 5. Merge FX
      this._drawFX(ctx);

      // 6. Glass Reflections & Layered Jar Rim
      this._drawJarFront(ctx, palette);

      ctx.restore();
    }

    _drawJarBack(ctx, palette) {
      ctx.save();

      // Subtle outer drop shadow underneath jar base
      ctx.fillStyle = 'rgba(130, 74, 34, 0.10)';
      ctx.beginPath();
      ctx.ellipse(P.WORLD_W * 0.5, P.JAR_BOTTOM + 4, (P.JAR_RIGHT - P.JAR_LEFT) * 0.45, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      traceJarPath(ctx, P.JAR_LEFT, P.JAR_TOP, P.JAR_RIGHT, P.JAR_BOTTOM, P.CORNER_R);
      ctx.fillStyle = palette.jarFill;
      ctx.fill();

      // Subtle sunlit diagonal depth sheen inside glass
      ctx.save();
      ctx.clip();
      const glassGrad = ctx.createLinearGradient(P.JAR_LEFT, P.JAR_TOP, P.JAR_RIGHT, P.JAR_BOTTOM);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
      glassGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
      glassGrad.addColorStop(1, 'rgba(190, 134, 88, 0.12)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(P.JAR_LEFT, P.JAR_TOP, P.JAR_RIGHT - P.JAR_LEFT, P.JAR_BOTTOM - P.JAR_TOP);

      // Floating sunlit dust motes
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft warm ambient occlusion along the floor
      const floorGrad = ctx.createLinearGradient(0, P.JAR_BOTTOM - 40, 0, P.JAR_BOTTOM);
      floorGrad.addColorStop(0, 'rgba(166, 112, 68, 0)');
      floorGrad.addColorStop(1, 'rgba(166, 112, 68, 0.18)');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(P.JAR_LEFT, P.JAR_BOTTOM - 40, P.JAR_RIGHT - P.JAR_LEFT, 40);
      ctx.restore();

      ctx.restore();
    }

    _drawJarFront(ctx, palette) {
      ctx.save();
      // Left & right crisp curved glass specular streaks
      ctx.fillStyle = palette.jarGlow;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.roundRect(P.JAR_LEFT + 7, P.JAR_TOP + 16, 6.5, P.JAR_BOTTOM - P.JAR_TOP - 48, 3.5);
      ctx.fill();

      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.roundRect(P.JAR_RIGHT - 13, P.JAR_TOP + 26, 4, P.JAR_BOTTOM - P.JAR_TOP - 68, 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Outer beveled frame
      traceJarPath(ctx, P.JAR_LEFT, P.JAR_TOP, P.JAR_RIGHT, P.JAR_BOTTOM, P.CORNER_R);
      ctx.strokeStyle = palette.jarRimDark;
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      traceJarPath(ctx, P.JAR_LEFT, P.JAR_TOP, P.JAR_RIGHT, P.JAR_BOTTOM, P.CORNER_R);
      ctx.strokeStyle = palette.jarRim;
      ctx.lineWidth = 5.5;
      ctx.stroke();

      // Glossy wooden lip caps on top-left & top-right
      [P.JAR_LEFT, P.JAR_RIGHT].forEach((cx) => {
        ctx.fillStyle = palette.jarRimDark;
        ctx.beginPath();
        ctx.arc(cx, P.JAR_TOP, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette.jarRim;
        ctx.beginPath();
        ctx.arc(cx, P.JAR_TOP - 0.8, 4.6, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    }

    _drawDangerLine(ctx, world) {
      ctx.save();
      const prox = world.dangerProximity;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * (world.isOverflowing ? 12 : 5));

      if (prox > 0.08) {
        const g = ctx.createLinearGradient(0, P.DANGER_Y - 12, 0, P.DANGER_Y + 28);
        const a = (world.isOverflowing ? 0.28 : 0.14) * prox * (0.7 + 0.3 * pulse);
        g.addColorStop(0, 'rgba(239, 68, 68, ' + a.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(P.JAR_LEFT + 3, P.DANGER_Y - 10, P.JAR_RIGHT - P.JAR_LEFT - 6, 38);
      }

      ctx.setLineDash([8, 7]);
      ctx.lineDashOffset = -this.time * (world.isOverflowing ? 26 : 6);
      ctx.lineWidth = world.isOverflowing ? 2.6 : 1.8;
      if (world.isOverflowing) {
        ctx.strokeStyle = 'rgba(239, 68, 68, ' + (0.65 + 0.35 * pulse).toFixed(2) + ')';
      } else if (prox > 0.2) {
        ctx.strokeStyle = 'rgba(234, 88, 12, ' + (0.28 + 0.4 * prox).toFixed(2) + ')';
      } else {
        ctx.strokeStyle = 'rgba(180, 128, 86, 0.28)';
      }

      ctx.beginPath();
      ctx.moveTo(P.JAR_LEFT + 8, P.DANGER_Y);
      ctx.lineTo(P.JAR_RIGHT - 8, P.DANGER_Y);
      ctx.stroke();
      ctx.setLineDash([]);

      if (world.overflowTimer > 0.12) {
        const progress = Math.min(1, world.overflowTimer / P.DANGER_LIMIT);
        const rem = Math.max(0.1, P.DANGER_LIMIT - world.overflowTimer);
        const bx = P.WORLD_W - 40;
        const by = P.DANGER_Y;

        ctx.fillStyle = '#FFF5F5';
        ctx.beginPath();
        ctx.arc(bx, by, 17, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FECACA';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(bx, by, 15, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(bx, by, 15, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#DC2626';
        ctx.font = '800 13px "Nunito", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(Math.ceil(rem).toString(), bx, by + 0.5);
      }

      ctx.restore();
    }

    _drawAimAndDropper(ctx, state, palette) {
      const aimX = state.aimX;
      const tier = state.currentTier;
      const item = state.lineup[tier];
      const r = item.radius;
      const canDrop = state.dropCooldown <= 0;
      const bob = Math.sin(this.time * 3.4) * 2.0;
      const heldY = Math.max(P.DROP_Y, 34 + r * 0.88);
      const cloudY = Math.max(17, heldY - r - 11) + bob * 0.6;

      // 1. Subtle gradient-fading drop guide (cleaner look & raises aiming skill like real Suika!)
      if (canDrop) {
        const startY = heldY + r + 4;
        const endY = Math.min(P.JAR_BOTTOM - 20, startY + 240);
        ctx.save();
        const beamGrad = ctx.createLinearGradient(aimX, startY, aimX, endY);
        beamGrad.addColorStop(0, palette.guideColor);
        beamGrad.addColorStop(0.65, palette.guideColor);
        beamGrad.addColorStop(1, 'rgba(189, 114, 52, 0)');
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(aimX, startY);
        ctx.lineTo(aimX, endY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 2. Held Fruit (drawn before cloud paws so cloud gently holds it from above!)
      if (canDrop) {
        const popScale = Math.min(1, state.readyAnim);
        drawFruit(ctx, aimX, heldY + bob * 0.4, r, Math.sin(this.time * 2.2) * 0.05, item, state.faceStyle, {
          scaleX: popScale,
          scaleY: popScale,
          faceState: {
            expression: 'idle',
            blinking: false
          }
        });
      }

      // 3. Fluffy shaded Puff Cloud Mascot perched neatly above the held fruit
      this._drawPuffCloud(ctx, aimX, cloudY, palette, canDrop);
    }

    _drawPuffCloud(ctx, x, y, palette, holding) {
      ctx.save();
      ctx.translate(x, y);

      // Soft warm shadow under cloud
      ctx.fillStyle = 'rgba(150, 96, 56, 0.12)';
      ctx.beginPath();
      ctx.ellipse(0, 14, 24, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy shaded 4-puff cloud silhouette
      const cg = ctx.createLinearGradient(0, -16, 0, 14);
      cg.addColorStop(0, '#FFFFFF');
      cg.addColorStop(1, palette.cloudBody);
      ctx.fillStyle = cg;
      ctx.strokeStyle = palette.cloudStroke;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-16, 3, 12, Math.PI * 0.5, Math.PI * 1.52);
      ctx.arc(-5, -5.5, 14.5, Math.PI * 0.96, Math.PI * 1.96);
      ctx.arc(11, -3.5, 12.5, Math.PI * 1.1, Math.PI * 0.14);
      ctx.arc(17, 4, 10, Math.PI * 1.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny cute cloud paws reaching down when holding a fruit
      if (holding) {
        ctx.fillStyle = palette.cloudBody;
        ctx.strokeStyle = palette.cloudStroke;
        ctx.lineWidth = 1.8;
        [-10, 10].forEach((px) => {
          ctx.beginPath();
          ctx.arc(px, 13, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      }

      // Rosy cheeks
      ctx.fillStyle = palette.cloudCheek;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.ellipse(-11.5, 5, 3.8, 2.3, 0, 0, Math.PI * 2);
      ctx.ellipse(11.5, 5, 3.8, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Eyes & smile
      ctx.strokeStyle = '#3D2A24';
      ctx.fillStyle = '#3D2A24';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      if (this.cloudHappy > 0 || this.cloudBlinkDur > 0) {
        [-6, 6].forEach((ex) => {
          ctx.beginPath();
          ctx.arc(ex, 2, 2.8, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        });
      } else {
        ctx.beginPath();
        ctx.arc(-6, 1.5, 2.4, 0, Math.PI * 2);
        ctx.arc(6, 1.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-6.8, 0.8, 0.85, 0, Math.PI * 2);
        ctx.arc(5.2, 0.8, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 4.2, 3.2, 0.2, Math.PI - 0.2);
      ctx.stroke();

      ctx.restore();
    }

    _drawFX(ctx) {
      for (let i = 0; i < this.rings.length; i++) {
        const ring = this.rings[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.alpha);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.lineWidth;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i];
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        if (pt.isStar) {
          const s = pt.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(s * 0.22, -s * 0.22, s, 0);
          ctx.quadraticCurveTo(s * 0.22, s * 0.22, 0, s);
          ctx.quadraticCurveTo(-s * 0.22, s * 0.22, -s, 0);
          ctx.quadraticCurveTo(-s * 0.22, -s * 0.22, 0, -s);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, pt.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      for (let i = 0; i < this.popups.length; i++) {
        const pop = this.popups[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.alpha);
        ctx.translate(pop.x, pop.y);
        ctx.scale(pop.scale, pop.scale);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (pop.subLabel) {
          ctx.font = '800 13px "Nunito", "Segoe UI", sans-serif';
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.strokeText(pop.subLabel, 0, -16);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.subLabel, 0, -16);
        }

        ctx.font = '900 18px "Nunito", "Segoe UI", sans-serif';
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.strokeText(pop.label, 0, 2);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.label, 0, 2);
        ctx.restore();
      }
    }
  }

  global.MeloRenderer = {
    drawFruit: drawFruit,
    renderItemToCanvas: renderItemToCanvas,
    GameRenderer: GameRenderer
  };
})(window);
