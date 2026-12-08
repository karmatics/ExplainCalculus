class CalVisTwoCurves {
  static render(container) {
    container.innerHTML = '';
    const state = {
      preset: 'toss',
      t: 0.24,
      dt: 0.02,
      playing: false
    };

    const presets = {
      ease: {
        label: 'Smooth S-Curve',
        hint: 'Classic UI / camera ease-in-out: zero speed at ends, fastest in middle.',
        pos: (t) => 3 * t * t - 2 * t * t * t,
        vel: (t) => 6 * t * (1 - t),
        vMin: -0.4,
        vMax: 1.8
      },
      toss: {
        label: 'Ball Tossed Up',
        hint: 'Notice how velocity crosses ZERO right at the peak, then goes negative!',
        pos: (t) => 4 * t * (1 - t),
        vel: (t) => 4 - 8 * t,
        vMin: -4.4,
        vMax: 4.4
      },
      wave: {
        label: 'Wave Oscillation',
        hint: 'Back-and-forth smooth glide: peak speed happens right in the middle of each swing.',
        pos: (t) => 0.5 - 0.42 * Math.cos(t * Math.PI * 2),
        vel: (t) => 0.42 * 2 * Math.PI * Math.sin(t * Math.PI * 2),
        vMin: -3.0,
        vMax: 3.0
      },
      cruise: {
        label: 'Steady Cruise',
        hint: 'Constant tilt everywhere on top produces a totally flat speed line below.',
        pos: (t) => t,
        vel: () => 1.0,
        vMin: -0.5,
        vMax: 1.6
      }
    };

    const wrap = makeElement('div', { className: 'ec-lab-card' });

    const presetBtns = {};
    const presetGroup = makeElement('div', { style: { display: 'flex', gap: '5px', flexWrap: 'wrap' } });
    Object.entries(presets).forEach(([key, cfg]) => {
      const btn = makeElement('button', {
        className: `ec-preset-btn ${state.preset === key ? 'active' : ''}`,
        onclick: () => {
          state.preset = key;
          Object.entries(presetBtns).forEach(([k, b]) => b.classList.toggle('active', k === key));
          rebuildCurves();
          draw();
        }
      }, cfg.label);
      presetBtns[key] = btn;
      presetGroup.appendChild(btn);
    });

    const playBtn = makeElement('button', {
      className: 'dr-nav-btn primary',
      style: { padding: '4px 12px', fontSize: '11px' },
      onclick: () => {
        state.playing = !state.playing;
        playBtn.textContent = state.playing ? '⏸ Pause' : '▶ Scan Time';
        if (state.playing) animate();
      }
    }, '▶ Scan Time');

    wrap.appendChild(makeElement('div', { className: 'ec-lab-header' }, [
      makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
        makeElement('span', { style: { fontSize: '15px' } }, '📈'),
        makeElement('strong', { style: { fontSize: '13px', color: '#00f2fe' } }, 'Lab 1: The Live Slope Scanner'),
        makeElement('span', { className: 'ec-lab-badge' }, 'DRAG OR SCAN')
      ]),
      makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' } }, [
        presetGroup,
        playBtn
      ])
    ]));

    const stage = makeElement('div', { className: 'ec-lab-stage' });
    const hintBanner = makeElement('div', {
      style: { fontSize: '11.5px', color: '#94a3b8', fontStyle: 'italic', padding: '0 2px' }
    }, presets[state.preset].hint);

    const svg = makeElement('svg:svg', {
      viewBox: '0 0 720 376',
      width: '100%',
      style: { display: 'block', background: '#04070e', border: '1px solid #1e293b', borderRadius: '8px', touchAction: 'none', cursor: 'ew-resize' }
    });

    const leftX = 58;
    const widthX = 632;

    // Top Chart: Position (y: 26..142)
    svg.appendChild(makeElement('svg:rect', {
      x: 16, y: 12, width: 688, height: 142, rx: 8, fill: '#080e1a', stroke: '#1e293b'
    }));
    svg.appendChild(makeElement('svg:text', {
      x: 28, y: 29, fill: '#c084fc', 'font-size': '10.5', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'TOP GRAPH: POSITION OVER TIME (Height = Where You Are)'));

    svg.appendChild(makeElement('svg:line', {
      x1: leftX, y1: 140, x2: leftX + widthX, y2: 140, stroke: '#1e293b', 'stroke-width': '1'
    }));

    const posPath = makeElement('svg:path', { fill: 'none', stroke: '#c084fc', 'stroke-width': '3' });
    const posSlopeTri = makeElement('svg:path', { fill: 'rgba(0, 242, 254, 0.14)', stroke: '#00f2fe', 'stroke-width': '1.4', 'stroke-dasharray': '3,2' });
    const posTangent = makeElement('svg:line', { stroke: '#00f2fe', 'stroke-width': '2.5', 'stroke-linecap': 'round' });
    const posDot = makeElement('svg:circle', { r: 6, fill: '#00f2fe', stroke: '#04070e', 'stroke-width': '2' });

    // Middle Chart: Change Curve / Velocity (y: 176..292)
    svg.appendChild(makeElement('svg:rect', {
      x: 16, y: 164, width: 688, height: 138, rx: 8, fill: '#080e1a', stroke: '#1e293b'
    }));
    svg.appendChild(makeElement('svg:text', {
      x: 28, y: 181, fill: '#10b981', 'font-size': '10.5', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'CHANGE CURVE: SPEED & DIRECTION (Height = Steepness Above)'));

    const velZeroLine = makeElement('svg:line', {
      x1: leftX, x2: leftX + widthX, stroke: '#475569', 'stroke-width': '1.2', 'stroke-dasharray': '4,3'
    });
    const velZeroText = makeElement('svg:text', {
      x: 24, fill: '#64748b', 'font-size': '9.5', 'font-family': 'monospace'
    }, '0');

    const velPosFill = makeElement('svg:path', { fill: 'rgba(16, 185, 129, 0.18)', stroke: 'none' });
    const velNegFill = makeElement('svg:path', { fill: 'rgba(244, 63, 94, 0.18)', stroke: 'none' });
    const velCoarsePath = makeElement('svg:path', { fill: 'none', stroke: '#f59e0b', 'stroke-width': '1.8', 'stroke-dasharray': '4,3', opacity: '0.85' });
    const velPath = makeElement('svg:path', { fill: 'none', stroke: '#10b981', 'stroke-width': '3' });
    const velDot = makeElement('svg:circle', { r: 6, fill: '#10b981', stroke: '#04070e', 'stroke-width': '2' });
    const velStatusText = makeElement('svg:text', {
      x: 688, y: 181, fill: '#10b981', 'font-size': '10', 'text-anchor': 'end', 'font-family': 'monospace', 'font-weight': 'bold'
    }, 'Speed: 0.00');

    const scanLine = makeElement('svg:line', {
      y1: 32, y2: 294, stroke: 'rgba(255,255,255,0.4)', 'stroke-width': '1.2', 'stroke-dasharray': '3,3'
    });

    // Bottom Track: Live 1D Drone (y: 312..366)
    svg.appendChild(makeElement('svg:rect', {
      x: 16, y: 312, width: 688, height: 54, rx: 8, fill: '#080e1a', stroke: '#1e293b'
    }));
    svg.appendChild(makeElement('svg:text', {
      x: 28, y: 343, fill: '#94a3b8', 'font-size': '10', 'font-weight': 'bold', 'font-family': 'monospace'
    }, '1D TRACK:'));
    svg.appendChild(makeElement('svg:line', {
      x1: 112, y1: 339, x2: 660, y2: 339, stroke: '#334155', 'stroke-width': '3', 'stroke-linecap': 'round'
    }));
    const trackDrone = makeElement('svg:circle', {
      cy: 339, r: 8.5, fill: '#c084fc', stroke: '#ffffff', 'stroke-width': '2'
    });
    const trackArrow = makeElement('svg:line', {
      y1: 339, y2: 339, stroke: '#10b981', 'stroke-width': '3', 'stroke-linecap': 'round'
    });
    const trackArrowHead = makeElement('svg:polygon', { fill: '#10b981' });

    svg.append(
      posPath, posSlopeTri, posTangent, posDot,
      velZeroLine, velZeroText, velPosFill, velNegFill, velCoarsePath, velPath, velDot, velStatusText,
      scanLine, trackArrow, trackArrowHead, trackDrone
    );
    stage.append(hintBanner, svg);

    const timeSlider = makeElement('input', {
      type: 'range', min: '0.01', max: '0.99', step: '0.005', value: String(state.t),
      oninput: (e) => {
        state.playing = false;
        playBtn.textContent = '▶ Scan Time';
        state.t = parseFloat(e.target.value);
        draw();
      }
    });

    const dtSlider = makeElement('input', {
      type: 'range', min: '0.005', max: '0.20', step: '0.005', value: String(state.dt),
      oninput: (e) => {
        state.dt = parseFloat(e.target.value);
        rebuildCurves();
        draw();
      }
    });

    const dtPill = makeElement('span', { className: 'ec-metric-pill', style: { color: '#f59e0b' } }, 'Step: Tiny (Exact)');

    stage.appendChild(makeElement('div', { className: 'ec-controls-row' }, [
      makeElement('div', { className: 'ec-slider-group' }, [
        makeElement('span', { style: { fontSize: '11px', fontWeight: '700', color: '#cbd5e1', whiteSpace: 'nowrap' } }, 'Time (t):'),
        timeSlider
      ]),
      makeElement('div', { className: 'ec-slider-group' }, [
        makeElement('span', { style: { fontSize: '11px', fontWeight: '700', color: '#f59e0b', whiteSpace: 'nowrap' } }, 'Compare Coarse Step:'),
        dtSlider
      ]),
      dtPill
    ]));

    wrap.appendChild(stage);
    container.appendChild(wrap);

    const posY = (val) => 140 - val * 102;
    const velY = (v, cfg) => {
      const span = cfg.vMax - cfg.vMin;
      return 288 - ((v - cfg.vMin) / span) * 96;
    };

    const rebuildCurves = () => {
      const cfg = presets[state.preset];
      hintBanner.textContent = cfg.hint;

      const zY = velY(0, cfg);
      velZeroLine.setAttribute('y1', zY.toFixed(1));
      velZeroLine.setAttribute('y2', zY.toFixed(1));
      velZeroText.setAttribute('y', (zY + 3).toFixed(1));

      let pD = '';
      let vD = '';
      let cD = '';
      let posFillD = `M ${leftX} ${zY.toFixed(1)}`;
      let negFillD = `M ${leftX} ${zY.toFixed(1)}`;

      const N = 120;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const x = leftX + t * widthX;
        const py = posY(cfg.pos(t));
        const v = cfg.vel(t);
        const vy = velY(v, cfg);

        // Coarse finite difference (pos(t + dt) - pos(t)) / dt
        const tNext = Math.min(1, t + state.dt);
        const actualDt = Math.max(0.002, tNext - t);
        const vCoarse = (cfg.pos(tNext) - cfg.pos(t)) / actualDt;
        const cy = velY(Math.max(cfg.vMin, Math.min(cfg.vMax, vCoarse)), cfg);

        pD += (i === 0 ? `M ${x.toFixed(1)} ${py.toFixed(1)}` : ` L ${x.toFixed(1)} ${py.toFixed(1)}`);
        vD += (i === 0 ? `M ${x.toFixed(1)} ${vy.toFixed(1)}` : ` L ${x.toFixed(1)} ${vy.toFixed(1)}`);
        if (t + state.dt <= 1.001) {
          cD += (i === 0 ? `M ${x.toFixed(1)} ${cy.toFixed(1)}` : ` L ${x.toFixed(1)} ${cy.toFixed(1)}`);
        }

        const posClampY = v >= 0 ? vy : zY;
        const negClampY = v < 0 ? vy : zY;
        posFillD += ` L ${x.toFixed(1)} ${posClampY.toFixed(1)}`;
        negFillD += ` L ${x.toFixed(1)} ${negClampY.toFixed(1)}`;
      }
      posFillD += ` L ${leftX + widthX} ${zY.toFixed(1)} Z`;
      negFillD += ` L ${leftX + widthX} ${zY.toFixed(1)} Z`;

      posPath.setAttribute('d', pD);
      velPath.setAttribute('d', vD);
      velCoarsePath.setAttribute('d', cD);
      velCoarsePath.style.display = state.dt > 0.015 ? 'block' : 'none';
      velPosFill.setAttribute('d', posFillD);
      velNegFill.setAttribute('d', negFillD);

      dtPill.textContent = state.dt <= 0.015 ? 'Step: Tiny (Exact)' : `Amber Dashed = Coarse Step (${state.dt.toFixed(2)}s)`;
    };

    const draw = () => {
      const cfg = presets[state.preset];
      const t = state.t;
      const sx = leftX + t * widthX;
      const pVal = cfg.pos(t);
      const py = posY(pVal);
      const vVal = cfg.vel(t);
      const vy = velY(vVal, cfg);

      scanLine.setAttribute('x1', sx.toFixed(1));
      scanLine.setAttribute('x2', sx.toFixed(1));

      posDot.setAttribute('cx', sx.toFixed(1));
      posDot.setAttribute('cy', py.toFixed(1));

      // Tangent segment & slope triangle on top curve
      const dxPx = 46;
      const dyPx = -(vVal * 102) * (dxPx / widthX);
      const len = Math.hypot(dxPx, dyPx);
      const ux = (dxPx / len) * 34;
      const uy = (dyPx / len) * 34;
      posTangent.setAttribute('x1', (sx - ux).toFixed(1));
      posTangent.setAttribute('y1', (py - uy).toFixed(1));
      posTangent.setAttribute('x2', (sx + ux).toFixed(1));
      posTangent.setAttribute('y2', (py + uy).toFixed(1));

      const triDx = 42;
      const triDy = -(vVal * 102) * (triDx / widthX);
      posSlopeTri.setAttribute('d', `M ${sx.toFixed(1)} ${py.toFixed(1)} L ${(sx + triDx).toFixed(1)} ${py.toFixed(1)} L ${(sx + triDx).toFixed(1)} ${(py + triDy).toFixed(1)} Z`);

      // Velocity dot & label
      velDot.setAttribute('cx', sx.toFixed(1));
      velDot.setAttribute('cy', vy.toFixed(1));
      const vColor = Math.abs(vVal) < 0.12 ? '#00f2fe' : (vVal > 0 ? '#10b981' : '#f43f5e');
      velDot.setAttribute('fill', vColor);
      velStatusText.setAttribute('fill', vColor);
      if (Math.abs(vVal) < 0.12) {
        velStatusText.textContent = `Speed: ~0.00 (Flat / Turning!)`;
      } else if (vVal > 0) {
        velStatusText.textContent = `Speed: +${vVal.toFixed(2)} (Forward ↗)`;
      } else {
        velStatusText.textContent = `Speed: ${vVal.toFixed(2)} (Reversing ↘)`;
      }

      // Drone position on 1D track (112..660)
      const droneX = 112 + Math.max(0, Math.min(1, pVal)) * 548;
      trackDrone.setAttribute('cx', droneX.toFixed(1));

      const arrowScale = 22;
      const arrowDx = Math.max(-90, Math.min(90, vVal * arrowScale));
      if (Math.abs(arrowDx) < 3) {
        trackArrow.style.display = 'none';
        trackArrowHead.style.display = 'none';
      } else {
        trackArrow.style.display = 'block';
        trackArrowHead.style.display = 'block';
        const tipX = droneX + arrowDx;
        const dir = arrowDx > 0 ? 1 : -1;
        trackArrow.setAttribute('x1', droneX.toFixed(1));
        trackArrow.setAttribute('x2', tipX.toFixed(1));
        trackArrow.setAttribute('stroke', vColor);
        trackArrowHead.setAttribute('fill', vColor);
        trackArrowHead.setAttribute('points', `${(tipX + dir * 7).toFixed(1)},339 ${(tipX - dir * 2).toFixed(1)},333.5 ${(tipX - dir * 2).toFixed(1)},344.5`);
      }
    };

    let last = performance.now();
    const animate = () => {
      if (!state.playing || !wrap.isConnected) return;
      const now = performance.now();
      const dtFrame = Math.min(0.05, (now - last) / 1000);
      last = now;
      state.t += dtFrame * 0.22;
      if (state.t >= 0.99) state.t = 0.01;
      timeSlider.value = String(state.t);
      draw();
      requestAnimationFrame(animate);
    };

    // Drag along SVG
    let dragging = false;
    const scrub = (e) => {
      const rect = svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * 720;
      state.t = Math.max(0.01, Math.min(0.99, (svgX - leftX) / widthX));
      timeSlider.value = String(state.t);
      draw();
    };
    svg.addEventListener('pointerdown', (e) => {
      state.playing = false;
      playBtn.textContent = '▶ Scan Time';
      dragging = true;
      svg.setPointerCapture(e.pointerId);
      scrub(e);
    });
    svg.addEventListener('pointermove', (e) => { if (dragging) scrub(e); });
    svg.addEventListener('pointerup', () => { dragging = false; });

    rebuildCurves();
    draw();
  }
}

class CalVis3DTangentVector {
  static render(container) {
    container.innerHTML = '';
    const state = {
      pathKey: 'sbend',
      t: 0.30,
      dt: 0.20,
      flying: true
    };

    const paths = {
      sbend: {
        label: 'S-Bend Flight',
        x: (t) => 0.14 + 0.72 * t + 0.09 * Math.sin(t * Math.PI * 2),
        y: (t) => 0.50 - 0.32 * Math.sin(t * Math.PI * 1.75),
        vx: (t) => 0.72 + 0.09 * Math.PI * 2 * Math.cos(t * Math.PI * 2),
        vy: (t) => -0.32 * Math.PI * 1.75 * Math.cos(t * Math.PI * 1.75)
      },
      orbit: {
        label: 'Curved Orbit',
        x: (t) => 0.50 - 0.34 * Math.cos(t * Math.PI * 2),
        y: (t) => 0.50 - 0.34 * Math.sin(t * Math.PI * 2),
        vx: (t) => 0.34 * Math.PI * 2 * Math.sin(t * Math.PI * 2),
        vy: (t) => -0.34 * Math.PI * 2 * Math.cos(t * Math.PI * 2)
      }
    };

    const wrap = makeElement('div', { className: 'ec-lab-card' });

    const pathBtns = {};
    const pathGroup = makeElement('div', { style: { display: 'flex', gap: '6px' } });
    Object.entries(paths).forEach(([k, cfg]) => {
      const b = makeElement('button', {
        className: `ec-preset-btn ${state.pathKey === k ? 'active' : ''}`,
        onclick: () => {
          state.pathKey = k;
          Object.entries(pathBtns).forEach(([kk, bb]) => bb.classList.toggle('active', kk === k));
          rebuildPaths();
          draw();
        }
      }, cfg.label);
      pathBtns[k] = b;
      pathGroup.appendChild(b);
    });

    const flyBtn = makeElement('button', {
      className: 'dr-nav-btn primary',
      style: { padding: '4px 12px', fontSize: '11px' },
      onclick: () => {
        state.flying = !state.flying;
        flyBtn.textContent = state.flying ? '⏸ Pause Ship' : '▶ Fly Ship';
      }
    }, '⏸ Pause Ship');

    wrap.appendChild(makeElement('div', { className: 'ec-lab-header' }, [
      makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
        makeElement('span', { style: { fontSize: '15px' } }, '🚀'),
        makeElement('strong', { style: { fontSize: '13px', color: '#00f2fe' } }, 'Lab 2: Building a 2D/3D Velocity Vector From X & Y Slopes'),
        makeElement('span', { className: 'ec-lab-badge' }, 'VECTOR ASSEMBLY')
      ]),
      makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [pathGroup, flyBtn])
    ]));

    const stage = makeElement('div', { className: 'ec-lab-stage' });
    const svg = makeElement('svg:svg', {
      viewBox: '0 0 720 272',
      width: '100%',
      style: { display: 'block', background: '#04070e', border: '1px solid #1e293b', borderRadius: '8px' }
    });

    // Left: Spatial Path (x: 16..352, y: 12..260)
    svg.appendChild(makeElement('svg:rect', {
      x: 16, y: 12, width: 336, height: 248, rx: 8, fill: '#080e1a', stroke: '#1e293b'
    }));
    svg.appendChild(makeElement('svg:text', {
      x: 28, y: 31, fill: '#c084fc', 'font-size': '10.5', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'FLIGHT PATH (X vs Y Space)'));

    const spatialPath = makeElement('svg:path', { fill: 'none', stroke: '#c084fc', 'stroke-width': '2.8', opacity: '0.75' });
    const vxVecLine = makeElement('svg:line', { stroke: '#38bdf8', 'stroke-width': '2.2', 'stroke-dasharray': '3,2' });
    const vyVecLine = makeElement('svg:line', { stroke: '#10b981', 'stroke-width': '2.2', 'stroke-dasharray': '3,2' });
    const chordArrow = makeElement('svg:line', { stroke: '#f59e0b', 'stroke-width': '2.4', 'stroke-linecap': 'round' });
    const chordHead = makeElement('svg:polygon', { fill: '#f59e0b' });
    const tangentArrow = makeElement('svg:line', { stroke: '#00f2fe', 'stroke-width': '2.8', 'stroke-linecap': 'round' });
    const tangentHead = makeElement('svg:polygon', { fill: '#00f2fe' });
    const lookAheadDot = makeElement('svg:circle', { r: 4, fill: '#f59e0b', stroke: '#04070e', 'stroke-width': '1.5' });
    const shipTri = makeElement('svg:polygon', { fill: '#ffffff', stroke: '#00f2fe', 'stroke-width': '2' });

    svg.appendChild(makeElement('svg:text', {
      x: 28, y: 248, fill: '#94a3b8', 'font-size': '9.5', 'font-family': 'monospace'
    }, 'Cyan: True (vx, vy) | Amber: Scaled Step (next - now) / dt'));

    // Right Top: X(t) (x: 368..704, y: 12..130)
    svg.appendChild(makeElement('svg:rect', {
      x: 368, y: 12, width: 336, height: 118, rx: 8, fill: '#080e1a', stroke: '#1e293b'
    }));
    svg.appendChild(makeElement('svg:text', {
      x: 380, y: 30, fill: '#38bdf8', 'font-size': '10', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'X POSITION OVER TIME -> Slope gives vx'));
    const xCurvePath = makeElement('svg:path', { fill: 'none', stroke: '#38bdf8', 'stroke-width': '2.4' });
    const xTangentLine = makeElement('svg:line', { stroke: '#38bdf8', 'stroke-width': '2' });
    const xDot = makeElement('svg:circle', { r: 5, fill: '#38bdf8', stroke: '#04070e', 'stroke-width': '1.8' });
    const vxLabel = makeElement('svg:text', { x: 692, y: 30, fill: '#38bdf8', 'font-size': '10', 'text-anchor': 'end', 'font-family': 'monospace' }, 'vx: 0.0');

    // Right Bottom: Y(t) (x: 368..704, y: 142..260)
    svg.appendChild(makeElement('svg:rect', {
      x: 368, y: 142, width: 336, height: 118, rx: 8, fill: '#080e1a', stroke: '#1e293b'
    }));
    svg.appendChild(makeElement('svg:text', {
      x: 380, y: 160, fill: '#10b981', 'font-size': '10', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'Y POSITION OVER TIME -> Slope gives vy'));
    const yCurvePath = makeElement('svg:path', { fill: 'none', stroke: '#10b981', 'stroke-width': '2.4' });
    const yTangentLine = makeElement('svg:line', { stroke: '#10b981', 'stroke-width': '2' });
    const yDot = makeElement('svg:circle', { r: 5, fill: '#10b981', stroke: '#04070e', 'stroke-width': '1.8' });
    const vyLabel = makeElement('svg:text', { x: 692, y: 160, fill: '#10b981', 'font-size': '10', 'text-anchor': 'end', 'font-family': 'monospace' }, 'vy: 0.0');

    svg.append(
      spatialPath, vxVecLine, vyVecLine, chordArrow, chordHead, tangentArrow, tangentHead, lookAheadDot, shipTri,
      xCurvePath, xTangentLine, xDot, vxLabel,
      yCurvePath, yTangentLine, yDot, vyLabel
    );
    stage.appendChild(svg);

    const dtSlider = makeElement('input', {
      type: 'range', min: '0.005', max: '0.25', step: '0.005', value: String(state.dt),
      oninput: (e) => {
        state.dt = parseFloat(e.target.value);
        draw();
      }
    });

    const stepPill = makeElement('span', { className: 'ec-metric-pill', style: { color: '#f59e0b' } }, 'Step dt: 0.20s');
    const aimPill = makeElement('span', { className: 'ec-metric-pill', style: { color: '#00f2fe' } }, 'Aim Error: 14.2°');

    stage.appendChild(makeElement('div', { className: 'ec-controls-row' }, [
      makeElement('div', { className: 'ec-slider-group' }, [
        makeElement('span', { style: { fontSize: '11px', fontWeight: '700', color: '#f59e0b', whiteSpace: 'nowrap' } }, 'Shrink Step (dt):'),
        dtSlider
      ]),
      stepPill,
      aimPill
    ]));

    wrap.appendChild(stage);
    container.appendChild(wrap);

    const mapSpatialX = (u) => 36 + u * 296;
    const mapSpatialY = (v) => 44 + v * 196;
    const mapTimeX = (t) => 388 + t * 296;
    const mapTimeValY = (v, top) => top + 82 - v * 68;

    const rebuildPaths = () => {
      const cfg = paths[state.pathKey];
      let sD = '';
      let xD = '';
      let yD = '';
      for (let i = 0; i <= 100; i++) {
        const t = i / 100;
        const sx = mapSpatialX(cfg.x(t));
        const sy = mapSpatialY(cfg.y(t));
        const tx = mapTimeX(t);
        const xy = mapTimeValY(cfg.x(t), 38);
        const yy = mapTimeValY(cfg.y(t), 168);
        sD += (i === 0 ? `M ${sx.toFixed(1)} ${sy.toFixed(1)}` : ` L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
        xD += (i === 0 ? `M ${tx.toFixed(1)} ${xy.toFixed(1)}` : ` L ${tx.toFixed(1)} ${xy.toFixed(1)}`);
        yD += (i === 0 ? `M ${tx.toFixed(1)} ${yy.toFixed(1)}` : ` L ${tx.toFixed(1)} ${yy.toFixed(1)}`);
      }
      spatialPath.setAttribute('d', sD);
      xCurvePath.setAttribute('d', xD);
      yCurvePath.setAttribute('d', yD);
    };

    const drawArrow = (lineEl, headEl, x1, y1, x2, y2) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      lineEl.setAttribute('x1', x1.toFixed(1));
      lineEl.setAttribute('y1', y1.toFixed(1));
      lineEl.setAttribute('x2', x2.toFixed(1));
      lineEl.setAttribute('y2', y2.toFixed(1));
      const tipX = x2 + ux * 6;
      const tipY = y2 + uy * 6;
      const b1x = x2 - ux * 2 + nx * 4;
      const b1y = y2 - uy * 2 + ny * 4;
      const b2x = x2 - ux * 2 - nx * 4;
      const b2y = y2 - uy * 2 - ny * 4;
      headEl.setAttribute('points', `${tipX.toFixed(1)},${tipY.toFixed(1)} ${b1x.toFixed(1)},${b1y.toFixed(1)} ${b2x.toFixed(1)},${b2y.toFixed(1)}`);
    };

    const draw = () => {
      const cfg = paths[state.pathKey];
      const t = state.t;
      const dt = state.dt;

      const x0 = cfg.x(t);
      const y0 = cfg.y(t);
      const px = mapSpatialX(x0);
      const py = mapSpatialY(y0);

      const vx = cfg.vx(t);
      const vy = cfg.vy(t);

      // Visual scale for velocity vector in spatial coords
      const vecScaleX = 296 * 0.22;
      const vecScaleY = 196 * 0.22;
      const txEnd = px + vx * vecScaleX;
      const tyEnd = py + vy * vecScaleY;

      // Component decomposition (X arrow + Y arrow)
      vxVecLine.setAttribute('x1', px.toFixed(1));
      vxVecLine.setAttribute('y1', py.toFixed(1));
      vxVecLine.setAttribute('x2', txEnd.toFixed(1));
      vxVecLine.setAttribute('y2', py.toFixed(1));
      vyVecLine.setAttribute('x1', txEnd.toFixed(1));
      vyVecLine.setAttribute('y1', py.toFixed(1));
      vyVecLine.setAttribute('x2', txEnd.toFixed(1));
      vyVecLine.setAttribute('y2', tyEnd.toFixed(1));

      drawArrow(tangentArrow, tangentHead, px, py, txEnd, tyEnd);

      // Finite-difference scaled chord vector: (pos(t + dt) - pos(t)) / dt
      const tLook = state.pathKey === 'orbit' ? (t + dt) % 1 : Math.min(1, t + dt);
      const x1 = cfg.x(tLook);
      const y1 = cfg.y(tLook);
      const lx = mapSpatialX(x1);
      const ly = mapSpatialY(y1);
      lookAheadDot.setAttribute('cx', lx.toFixed(1));
      lookAheadDot.setAttribute('cy', ly.toFixed(1));

      const actualDt = state.pathKey === 'orbit' ? dt : Math.max(0.002, tLook - t);
      const cvx = (x1 - x0) / actualDt;
      const cvy = (y1 - y0) / actualDt;
      const cxEnd = px + cvx * vecScaleX;
      const cyEnd = py + cvy * vecScaleY;
      drawArrow(chordArrow, chordHead, px, py, cxEnd, cyEnd);

      // Ship orientation aligned to true tangent
      const tLen = Math.hypot(txEnd - px, tyEnd - py) || 1;
      const sux = (txEnd - px) / tLen;
      const suy = (tyEnd - py) / tLen;
      const snx = -suy;
      const sny = sux;
      shipTri.setAttribute('points',
        `${(px + sux * 9).toFixed(1)},${(py + suy * 9).toFixed(1)} ` +
        `${(px - sux * 6 + snx * 5.5).toFixed(1)},${(py - suy * 6 + sny * 5.5).toFixed(1)} ` +
        `${(px - sux * 6 - snx * 5.5).toFixed(1)},${(py - suy * 6 - sny * 5.5).toFixed(1)}`
      );

      // Right mini-graphs
      const tx = mapTimeX(t);
      const xGraphY = mapTimeValY(x0, 38);
      const yGraphY = mapTimeValY(y0, 168);
      xDot.setAttribute('cx', tx.toFixed(1));
      xDot.setAttribute('cy', xGraphY.toFixed(1));
      yDot.setAttribute('cx', tx.toFixed(1));
      yDot.setAttribute('cy', yGraphY.toFixed(1));

      const dxSlopePx = 28;
      const xSlopeDy = -(vx * 68) * (dxSlopePx / 296);
      xTangentLine.setAttribute('x1', (tx - dxSlopePx).toFixed(1));
      xTangentLine.setAttribute('y1', (xGraphY - xSlopeDy).toFixed(1));
      xTangentLine.setAttribute('x2', (tx + dxSlopePx).toFixed(1));
      xTangentLine.setAttribute('y2', (xGraphY + xSlopeDy).toFixed(1));

      const ySlopeDy = -(vy * 68) * (dxSlopePx / 296);
      yTangentLine.setAttribute('x1', (tx - dxSlopePx).toFixed(1));
      yTangentLine.setAttribute('y1', (yGraphY - ySlopeDy).toFixed(1));
      yTangentLine.setAttribute('x2', (tx + dxSlopePx).toFixed(1));
      yTangentLine.setAttribute('y2', (yGraphY + ySlopeDy).toFixed(1));

      vxLabel.textContent = `vx: ${vx >= 0 ? '+' : ''}${vx.toFixed(2)}`;
      vyLabel.textContent = `vy: ${(-vy) >= 0 ? '+' : ''}${(-vy).toFixed(2)}`;

      const angTan = Math.atan2(tyEnd - py, txEnd - px);
      const angChord = Math.atan2(cyEnd - py, cxEnd - px);
      let diffDeg = Math.abs((angChord - angTan) * (180 / Math.PI));
      if (diffDeg > 180) diffDeg = 360 - diffDeg;

      stepPill.textContent = `Step dt: ${dt.toFixed(3)}s`;
      aimPill.textContent = diffDeg < 0.8 ? 'Aim Error: ~0.0° (Locked!)' : `Aim Error: ${diffDeg.toFixed(1)}°`;
      aimPill.style.color = diffDeg < 1.5 ? '#10b981' : '#00f2fe';
    };

    let last = performance.now();
    const tick = (now) => {
      if (!wrap.isConnected) return;
      const fdt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (state.flying) {
        state.t += fdt * 0.14;
        if (state.pathKey === 'orbit') {
          if (state.t >= 1) state.t -= 1;
        } else if (state.t >= 0.94) {
          state.t = 0.04;
        }
        draw();
      }
      requestAnimationFrame(tick);
    };

    rebuildPaths();
    draw();
    requestAnimationFrame(tick);
  }
}

class CalVisCurveDetective {
  static render(container) {
    container.innerHTML = '';
    let activeIdx = 0;

    const challenges = [
      {
        title: 'Challenge 1 of 3: Spot the Zero-Speed Moment',
        prompt: 'A drone flies up, crests a hill, and dips into a valley. Which point has a Change Curve height of ZERO right now?',
        type: 'points',
        curve: (t) => 0.55 - 0.34 * Math.sin(t * Math.PI * 2),
        options: [
          { t: 0.12, label: 'A (Steep Drop)', correct: false, explain: 'Here the curve is diving fast—steep downward slope means big negative speed, not zero!' },
          { t: 0.25, label: 'B (Bottom Valley)', correct: true, explain: 'Bingo! At the very bottom of a smooth valley, zooming in shows a completely flat horizontal line—speed hits zero just as it turns around.' },
          { t: 0.50, label: 'C (Fast Climb)', correct: false, explain: 'Here it is climbing at maximum steepness—that is peak positive speed!' },
          { t: 0.75, label: 'D (Top Peak)', correct: true, explain: 'Bingo! Right at a smooth crest, the zoomed-in tangent goes dead-flat—zero vertical speed for one instant.' }
        ]
      },
      {
        title: 'Challenge 2 of 3: What Does Steady Acceleration Look Like?',
        prompt: 'Look at this Position curve: it starts flat and curves upward steeper and steeper (like a rocket gaining speed). Which Change Curve matches its slope?',
        type: 'match',
        curve: (t) => t * t,
        options: [
          {
            id: 'flat',
            label: 'Flat Horizontal Line',
            preview: (t) => 0.5,
            correct: false,
            explain: 'A flat speed line means constant speed (a straight diagonal ramp on top), not a curve getting steeper!'
          },
          {
            id: 'ramp',
            label: 'Straight Rising Ramp',
            preview: (t) => t,
            correct: true,
            explain: 'Spot on! Starts near zero slope, then gets steadily steeper at a uniform pace—producing a straight rising speed ramp.'
          },
          {
            id: 'drop',
            label: 'Falling Ramp',
            preview: (t) => 1 - t,
            correct: false,
            explain: 'A falling ramp would mean slowing down—flattening out near the right instead of getting steeper.'
          }
        ]
      },
      {
        title: 'Challenge 3 of 3: Going Below Zero',
        prompt: 'Suppose the Change Curve (Velocity) dips BELOW the zero line in the middle. What is the rover doing during that dip?',
        type: 'concept',
        options: [
          {
            id: 'slowing',
            label: 'Slowing down while still moving forward',
            correct: false,
            explain: 'Slowing down forward still means POSITIVE velocity (above the zero line, just getting closer to zero).'
          },
          {
            id: 'reverse',
            label: 'Moving backward (reversing along the track)',
            correct: true,
            explain: 'Exactly! Below zero means the Position curve is tilting downhill—position is decreasing, so the rover is moving backward.'
          },
          {
            id: 'paused',
            label: 'Sitting completely still',
            correct: false,
            explain: 'Sitting still means velocity is ON the zero line, not below it.'
          }
        ]
      }
    ];

    const wrap = makeElement('div', { className: 'ec-lab-card' });
    const headerTitle = makeElement('strong', { style: { fontSize: '13px', color: '#00f2fe' } }, '');
    const navGroup = makeElement('div', { style: { display: 'flex', gap: '6px' } });
    const stage = makeElement('div', { className: 'ec-lab-stage' });

    wrap.appendChild(makeElement('div', { className: 'ec-lab-header' }, [
      makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
        makeElement('span', { style: { fontSize: '15px' } }, '🕵️'),
        headerTitle
      ]),
      navGroup
    ]));
    wrap.appendChild(stage);
    container.appendChild(wrap);

    const renderChallenge = () => {
      const ch = challenges[activeIdx];
      headerTitle.textContent = ch.title;
      navGroup.innerHTML = '';
      challenges.forEach((_, idx) => {
        navGroup.appendChild(makeElement('button', {
          className: `ec-preset-btn ${idx === activeIdx ? 'active' : ''}`,
          onclick: () => { activeIdx = idx; renderChallenge(); }
        }, `#${idx + 1}`));
      });

      stage.innerHTML = '';
      stage.appendChild(makeElement('div', { style: { fontSize: '12.5px', color: '#f8fafc', fontWeight: '600' } }, ch.prompt));

      const feedbackBox = makeElement('div', {
        style: {
          padding: '10px 12px', borderRadius: '8px', background: '#0b1120', border: '1px solid #1e293b',
          fontSize: '12px', color: '#94a3b8', minHeight: '38px', display: 'flex', alignItems: 'center'
        }
      }, 'Pick an option below to test your intuition.');

      if (ch.type === 'points') {
        const svg = makeElement('svg:svg', {
          viewBox: '0 0 680 180', width: '100%',
          style: { display: 'block', background: '#04070e', border: '1px solid #1e293b', borderRadius: '8px' }
        });
        let d = '';
        for (let i = 0; i <= 100; i++) {
          const t = i / 100;
          const x = 40 + t * 600;
          const y = 152 - ch.curve(t) * 120;
          d += (i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`);
        }
        svg.appendChild(makeElement('svg:path', { d, fill: 'none', stroke: '#c084fc', 'stroke-width': '3' }));
        const tangentPreview = makeElement('svg:line', { stroke: '#00f2fe', 'stroke-width': '3', style: { display: 'none' } });
        svg.appendChild(tangentPreview);

        const btnRow = makeElement('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } });
        ch.options.forEach(opt => {
          const px = 40 + opt.t * 600;
          const py = 152 - ch.curve(opt.t) * 120;
          const dot = makeElement('svg:circle', {
            cx: px.toFixed(1), cy: py.toFixed(1), r: 8,
            fill: '#38bdf8', stroke: '#04070e', 'stroke-width': '2', style: { cursor: 'pointer' }
          });
          const lbl = makeElement('svg:text', {
            x: px.toFixed(1), y: (py - 13).toFixed(1), fill: '#f8fafc', 'font-size': '10.5',
            'text-anchor': 'middle', 'font-family': 'monospace', 'font-weight': 'bold'
          }, opt.label.split(' ')[0]);

          const trigger = () => {
            const slope = (ch.curve(opt.t + 0.002) - ch.curve(opt.t - 0.002)) / 0.004;
            const dx = 36;
            const dy = -(slope * 120) * (dx / 600);
            tangentPreview.setAttribute('x1', (px - dx).toFixed(1));
            tangentPreview.setAttribute('y1', (py - dy).toFixed(1));
            tangentPreview.setAttribute('x2', (px + dx).toFixed(1));
            tangentPreview.setAttribute('y2', (py + dy).toFixed(1));
            tangentPreview.setAttribute('stroke', opt.correct ? '#10b981' : '#f59e0b');
            tangentPreview.style.display = 'block';
            feedbackBox.textContent = (opt.correct ? '✓ ' : '✗ ') + opt.explain;
            feedbackBox.style.borderColor = opt.correct ? '#10b981' : '#f59e0b';
            feedbackBox.style.color = opt.correct ? '#a7f3d0' : '#fde68a';
          };

          dot.onclick = trigger;
          svg.append(dot, lbl);
          btnRow.appendChild(makeElement('button', { className: 'ec-preset-btn', onclick: trigger }, opt.label));
        });

        stage.append(svg, btnRow, feedbackBox);
      } else if (ch.type === 'match') {
        const topSvg = makeElement('svg:svg', {
          viewBox: '0 0 680 120', width: '100%',
          style: { display: 'block', background: '#04070e', border: '1px solid #1e293b', borderRadius: '8px' }
        });
        let d = '';
        for (let i = 0; i <= 80; i++) {
          const t = i / 80;
          d += (i === 0 ? `M ${(40 + t * 600).toFixed(1)} ${(104 - ch.curve(t) * 84).toFixed(1)}` : ` L ${(40 + t * 600).toFixed(1)} ${(104 - ch.curve(t) * 84).toFixed(1)}`);
        }
        topSvg.appendChild(makeElement('svg:path', { d, fill: 'none', stroke: '#c084fc', 'stroke-width': '3' }));
        topSvg.appendChild(makeElement('svg:text', { x: 20, y: 20, fill: '#c084fc', 'font-size': '10', 'font-family': 'monospace' }, 'POSITION CURVE (Steepness grows steadily!)'));

        const cardGrid = makeElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' } });
        ch.options.forEach(opt => {
          const miniSvg = makeElement('svg:svg', { viewBox: '0 0 180 70', width: '100%', style: { display: 'block' } });
          let md = '';
          for (let i = 0; i <= 30; i++) {
            const t = i / 30;
            md += (i === 0 ? `M ${(15 + t * 150).toFixed(1)} ${(58 - opt.preview(t) * 44).toFixed(1)}` : ` L ${(15 + t * 150).toFixed(1)} ${(58 - opt.preview(t) * 44).toFixed(1)}`);
          }
          miniSvg.appendChild(makeElement('svg:path', { d: md, fill: 'none', stroke: '#10b981', 'stroke-width': '2.5' }));

          const cardBtn = makeElement('button', {
            className: 'ec-preset-btn',
            style: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '8px', gap: '6px' },
            onclick: () => {
              feedbackBox.textContent = (opt.correct ? '✓ ' : '✗ ') + opt.explain;
              feedbackBox.style.borderColor = opt.correct ? '#10b981' : '#f59e0b';
              feedbackBox.style.color = opt.correct ? '#a7f3d0' : '#fde68a';
            }
          }, [miniSvg, makeElement('span', {}, opt.label)]);
          cardGrid.appendChild(cardBtn);
        });
        stage.append(topSvg, cardGrid, feedbackBox);
      } else {
        const btnCol = makeElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } });
        ch.options.forEach(opt => {
          btnCol.appendChild(makeElement('button', {
            className: 'ec-preset-btn',
            style: { textAlign: 'left', padding: '8px 12px' },
            onclick: () => {
              feedbackBox.textContent = (opt.correct ? '✓ ' : '✗ ') + opt.explain;
              feedbackBox.style.borderColor = opt.correct ? '#10b981' : '#f59e0b';
              feedbackBox.style.color = opt.correct ? '#a7f3d0' : '#fde68a';
            }
          }, opt.label));
        });
        stage.append(btnCol, feedbackBox);
      }
    };

    renderChallenge();
  }
}

globalThis.CalVisTwoCurves = CalVisTwoCurves;
globalThis.CalVis3DTangentVector = CalVis3DTangentVector;
globalThis.CalVisCurveDetective = CalVisCurveDetective;
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CalVisTwoCurves, CalVis3DTangentVector, CalVisCurveDetective };
}