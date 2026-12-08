class CalVisTwoQuestions {
  static render(container) {
    container.innerHTML = '';
    let playing = true;
    let phase = 0;

    const wrap = makeElement('div', { className: 'ec-lab-card' });

    const toggleBtn = makeElement('button', {
      className: 'ec-preset-btn active',
      onclick: () => {
        playing = !playing;
        toggleBtn.textContent = playing ? '⏸ Pause Motion' : '▶ Play Motion';
        toggleBtn.classList.toggle('active', playing);
      }
    }, '⏸ Pause Motion');

    wrap.appendChild(makeElement('div', { className: 'ec-lab-header' }, [
      makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
        makeElement('span', { style: { fontSize: '15px' } }, '🧭'),
        makeElement('strong', { style: { fontSize: '13px', color: '#00f2fe' } }, 'One Curve, Two Twin Questions'),
        makeElement('span', { className: 'ec-lab-badge' }, 'LIVE SVG')
      ]),
      toggleBtn
    ]));

    const stage = makeElement('div', { className: 'ec-lab-stage' });
    const svg = makeElement('svg:svg', {
      viewBox: '0 0 720 250',
      width: '100%',
      style: { display: 'block', background: '#04070e', border: '1px solid #1e293b', borderRadius: '8px' }
    });

    const curveFn = (u) => {
      return 155 - 52 * Math.sin(u * Math.PI * 1.4 - 0.35) - 18 * Math.cos(u * Math.PI * 2.5);
    };
    const slopeFn = (u) => {
      const eps = 0.001;
      return (curveFn(u + eps) - curveFn(u - eps)) / (2 * eps);
    };

    // Left Panel: Instant Direction (x: 20..340)
    const leftGroup = makeElement('svg:g');
    leftGroup.appendChild(makeElement('svg:rect', {
      x: 14, y: 12, width: 332, height: 226, rx: 8,
      fill: 'rgba(15, 23, 42, 0.55)', stroke: '#1e293b'
    }));
    leftGroup.appendChild(makeElement('svg:text', {
      x: 28, y: 34, fill: '#00f2fe', 'font-size': '11.5', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'QUESTION 1: WHICH WAY RIGHT NOW?'));
    leftGroup.appendChild(makeElement('svg:text', {
      x: 28, y: 50, fill: '#94a3b8', 'font-size': '10', 'font-family': 'sans-serif'
    }, 'Zoomed-in direction arrow (speed & steepness)'));

    let leftPathD = '';
    for (let i = 0; i <= 70; i++) {
      const u = i / 70;
      const x = 34 + u * 292;
      const y = curveFn(u);
      leftPathD += (i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    leftGroup.appendChild(makeElement('svg:path', {
      d: leftPathD, fill: 'none', stroke: '#38bdf8', 'stroke-width': '2.5', opacity: '0.75'
    }));

    const tangentLine = makeElement('svg:line', {
      stroke: '#00f2fe', 'stroke-width': '2.5', 'stroke-linecap': 'round'
    });
    const tangentArrowHead = makeElement('svg:polygon', { fill: '#00f2fe' });
    const riderDot = makeElement('svg:circle', {
      r: 5.5, fill: '#ffffff', stroke: '#00f2fe', 'stroke-width': '2.5'
    });
    const slopeBadge = makeElement('svg:text', {
      x: 28, y: 224, fill: '#00f2fe', 'font-size': '10.5', 'font-family': 'monospace'
    }, 'Heading: climbing');

    leftGroup.append(tangentLine, tangentArrowHead, riderDot, slopeBadge);

    // Right Panel: Accumulated Total (x: 374..706)
    const rightGroup = makeElement('svg:g');
    rightGroup.appendChild(makeElement('svg:rect', {
      x: 374, y: 12, width: 332, height: 226, rx: 8,
      fill: 'rgba(15, 23, 42, 0.55)', stroke: '#1e293b'
    }));
    rightGroup.appendChild(makeElement('svg:text', {
      x: 388, y: 34, fill: '#10b981', 'font-size': '11.5', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'QUESTION 2: HOW MUCH TOTAL SO FAR?'));
    rightGroup.appendChild(makeElement('svg:text', {
      x: 388, y: 50, fill: '#94a3b8', 'font-size': '10', 'font-family': 'sans-serif'
    }, 'Adding up thin slices underneath the curve'));

    const baselineY = 200;
    const areaFillPath = makeElement('svg:path', {
      fill: 'rgba(16, 185, 129, 0.24)', stroke: 'none'
    });

    const sliceCount = 26;
    const sliceRects = [];
    for (let i = 0; i < sliceCount; i++) {
      const r = makeElement('svg:rect', {
        fill: 'rgba(16, 185, 129, 0.35)', stroke: 'rgba(16, 185, 129, 0.65)', 'stroke-width': '0.6'
      });
      sliceRects.push(r);
    }

    let rightCurveD = '';
    for (let i = 0; i <= 70; i++) {
      const u = i / 70;
      const x = 394 + u * 252;
      const y = curveFn(u);
      rightCurveD += (i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    const rightBaseline = makeElement('svg:line', {
      x1: 394, y1: baselineY, x2: 646, y2: baselineY, stroke: '#334155', 'stroke-width': '1.2'
    });
    const rightCurve = makeElement('svg:path', {
      d: rightCurveD, fill: 'none', stroke: '#34d399', 'stroke-width': '2.5'
    });
    const scanLine = makeElement('svg:line', {
      y1: 68, y2: baselineY, stroke: '#10b981', 'stroke-width': '1.5', 'stroke-dasharray': '3,3'
    });

    // Total meter bar on far right
    rightGroup.appendChild(makeElement('svg:rect', {
      x: 664, y: 74, width: 22, height: 126, rx: 4, fill: '#070a13', stroke: '#334155'
    }));
    const meterFill = makeElement('svg:rect', {
      x: 666, y: 200, width: 18, height: 0, rx: 3, fill: '#10b981'
    });
    rightGroup.appendChild(makeElement('svg:text', {
      x: 675, y: 66, fill: '#10b981', 'font-size': '9', 'text-anchor': 'middle', 'font-family': 'monospace'
    }, 'TOTAL'));
    const totalLabel = makeElement('svg:text', {
      x: 388, y: 224, fill: '#10b981', 'font-size': '10.5', 'font-family': 'monospace'
    }, 'Accumulated: 0%');

    rightGroup.append(rightBaseline, areaFillPath, ...sliceRects, rightCurve, scanLine, meterFill, totalLabel);
    svg.append(leftGroup, rightGroup);
    stage.appendChild(svg);
    wrap.appendChild(stage);
    container.appendChild(wrap);

    let lastTime = performance.now();
    const tick = (now) => {
      if (!wrap.isConnected) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (playing) {
        phase = (phase + dt * 0.22) % 1;
      }

      // Smooth ping-pong or loop u from 0.04 to 0.96
      const u = 0.04 + phase * 0.92;
      const px = 34 + u * 292;
      const py = curveFn(u);
      const dyDu = slopeFn(u);
      const dx = 292;
      const len = Math.hypot(dx, dyDu);
      const ux = dx / len;
      const uy = dyDu / len;
      const arrowLen = 46;
      const x2 = px + ux * arrowLen;
      const y2 = py + uy * arrowLen;

      riderDot.setAttribute('cx', px.toFixed(1));
      riderDot.setAttribute('cy', py.toFixed(1));
      tangentLine.setAttribute('x1', (px - ux * 16).toFixed(1));
      tangentLine.setAttribute('y1', (py - uy * 16).toFixed(1));
      tangentLine.setAttribute('x2', x2.toFixed(1));
      tangentLine.setAttribute('y2', y2.toFixed(1));

      const nx = -uy;
      const ny = ux;
      const tipX = x2 + ux * 7;
      const tipY = y2 + uy * 7;
      const b1x = x2 - ux * 2 + nx * 4.5;
      const b1y = y2 - uy * 2 + ny * 4.5;
      const b2x = x2 - ux * 2 - nx * 4.5;
      const b2y = y2 - uy * 2 - ny * 4.5;
      tangentArrowHead.setAttribute('points', `${tipX.toFixed(1)},${tipY.toFixed(1)} ${b1x.toFixed(1)},${b1y.toFixed(1)} ${b2x.toFixed(1)},${b2y.toFixed(1)}`);

      const visualSlope = -dyDu / 292;
      let statusTxt = 'Heading: almost level';
      if (visualSlope > 0.14) statusTxt = 'Heading: climbing steeply ↗';
      else if (visualSlope > 0.03) statusTxt = 'Heading: gentle climb ↗';
      else if (visualSlope < -0.14) statusTxt = 'Heading: diving steeply ↘';
      else if (visualSlope < -0.03) statusTxt = 'Heading: easing down ↘';
      slopeBadge.textContent = statusTxt;

      // Update right accumulation slices up to u
      const scanX = 394 + u * 252;
      scanLine.setAttribute('x1', scanX.toFixed(1));
      scanLine.setAttribute('x2', scanX.toFixed(1));

      let areaD = `M 394 ${baselineY}`;
      let totalArea = 0;
      const maxSteps = 50;
      for (let i = 0; i <= maxSteps; i++) {
        const uu = (i / maxSteps) * u;
        const ax = 394 + uu * 252;
        const ay = curveFn(uu);
        areaD += ` L ${ax.toFixed(1)} ${ay.toFixed(1)}`;
        if (i > 0) totalArea += (baselineY - ay);
      }
      areaD += ` L ${scanX.toFixed(1)} ${baselineY} Z`;
      areaFillPath.setAttribute('d', areaD);

      const sliceW = 252 / sliceCount;
      for (let i = 0; i < sliceCount; i++) {
        const sliceU = (i + 0.5) / sliceCount;
        const rect = sliceRects[i];
        if (sliceU <= u) {
          const sx = 394 + i * sliceW;
          const sy = curveFn(sliceU);
          rect.setAttribute('x', sx.toFixed(1));
          rect.setAttribute('y', sy.toFixed(1));
          rect.setAttribute('width', Math.max(1, sliceW - 1.2).toFixed(1));
          rect.setAttribute('height', Math.max(0, baselineY - sy).toFixed(1));
          rect.style.display = 'block';
        } else {
          rect.style.display = 'none';
        }
      }

      const pct = Math.min(100, Math.round(phase * 100));
      const meterH = Math.round(phase * 122);
      meterFill.setAttribute('y', String(200 - meterH));
      meterFill.setAttribute('height', String(meterH));
      totalLabel.textContent = `Accumulated ground: ${pct}% of path`;

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }
}

class CalVisZoomLinearity {
  static render(container) {
    container.innerHTML = '';
    const state = {
      u0: 0.28,
      zoom: 1,
      animatingZoom: false,
      zoomDir: 1
    };

    const yCurve = (u) => 0.48 - 0.27 * Math.sin(u * Math.PI * 1.65 - 0.35) + 0.11 * Math.cos(u * Math.PI * 2.5);
    const slopeAt = (u) => {
      const eps = 0.0005;
      return (yCurve(u + eps) - yCurve(u - eps)) / (2 * eps);
    };

    const wrap = makeElement('div', { className: 'ec-lab-card' });

    const presets = [
      { label: 'Steep Climb', u: 0.22 },
      { label: 'Peak Crest', u: 0.445 },
      { label: 'Downhill Dive', u: 0.72 }
    ];
    const presetBtns = presets.map(p => makeElement('button', {
      className: `ec-preset-btn ${Math.abs(state.u0 - p.u) < 0.03 ? 'active' : ''}`,
      onclick: () => {
        state.u0 = p.u;
        updatePresetStyles();
        draw();
      }
    }, p.label));

    const updatePresetStyles = () => {
      presets.forEach((p, idx) => {
        presetBtns[idx].classList.toggle('active', Math.abs(state.u0 - p.u) < 0.03);
      });
    };

    wrap.appendChild(makeElement('div', { className: 'ec-lab-header' }, [
      makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
        makeElement('span', { style: { fontSize: '15px' } }, '🔍'),
        makeElement('strong', { style: { fontSize: '13px', color: '#00f2fe' } }, 'Lab 1: Zoom In Until the Curve Turns Straight'),
        makeElement('span', { className: 'ec-lab-badge' }, 'DRAG OR ZOOM')
      ]),
      makeElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, presetBtns)
    ]));

    const stage = makeElement('div', { className: 'ec-lab-stage' });

    const svg = makeElement('svg:svg', {
      viewBox: '0 0 720 270',
      width: '100%',
      style: { display: 'block', background: '#04070e', border: '1px solid #1e293b', borderRadius: '8px', touchAction: 'none' }
    });

    // Left viewport (Overview: x 16..340, y 16..254)
    const ovBox = makeElement('svg:g');
    ovBox.appendChild(makeElement('svg:rect', {
      x: 16, y: 16, width: 324, height: 238, rx: 8, fill: '#080e1a', stroke: '#1e293b'
    }));
    ovBox.appendChild(makeElement('svg:text', {
      x: 28, y: 36, fill: '#94a3b8', 'font-size': '10.5', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'WORLD VIEW (Drag cyan dot anywhere)'));

    let ovCurveD = '';
    for (let i = 0; i <= 100; i++) {
      const u = i / 100;
      const px = 34 + u * 288;
      const py = 46 + yCurve(u) * 190;
      ovCurveD += (i === 0 ? `M ${px.toFixed(1)} ${py.toFixed(1)}` : ` L ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    ovBox.appendChild(makeElement('svg:path', {
      d: ovCurveD, fill: 'none', stroke: '#c084fc', 'stroke-width': '3', opacity: '0.85'
    }));

    const lensRect = makeElement('svg:rect', {
      fill: 'rgba(0, 242, 254, 0.1)', stroke: '#00f2fe', 'stroke-width': '1.5', 'stroke-dasharray': '4,3', rx: 3
    });
    const ovSecant = makeElement('svg:line', { stroke: '#f59e0b', 'stroke-width': '2' });
    const ovDotA = makeElement('svg:circle', { r: 6, fill: '#00f2fe', stroke: '#04070e', 'stroke-width': '2', style: { cursor: 'ew-resize' } });
    const ovDotB = makeElement('svg:circle', { r: 4.5, fill: '#f59e0b', stroke: '#04070e', 'stroke-width': '1.5' });
    ovBox.append(lensRect, ovSecant, ovDotB, ovDotA);

    // Right viewport (Magnified: x 376..704, y 16..254)
    const defs = makeElement('svg:defs');
    const clip = makeElement('svg:clipPath', { id: 'ec-zoom-clip' }, [
      makeElement('svg:rect', { x: 376, y: 16, width: 328, height: 238, rx: 8 })
    ]);
    defs.appendChild(clip);

    const magBox = makeElement('svg:g');
    magBox.appendChild(makeElement('svg:rect', {
      x: 376, y: 16, width: 328, height: 238, rx: 8, fill: '#060c17', stroke: '#00f2fe', 'stroke-width': '1.5'
    }));

    const magContent = makeElement('svg:g', { 'clip-path': 'url(#ec-zoom-clip)' });
    const magGrid = makeElement('svg:g', { opacity: '0.25' });
    for (let g = -4; g <= 4; g++) {
      magGrid.appendChild(makeElement('svg:line', {
        x1: 376, y1: 135 + g * 28, x2: 704, y2: 135 + g * 28, stroke: '#334155', 'stroke-width': '1'
      }));
      magGrid.appendChild(makeElement('svg:line', {
        x1: 540 + g * 34, y1: 16, x2: 540 + g * 34, y2: 254, stroke: '#334155', 'stroke-width': '1'
      }));
    }
    const magTrueTangent = makeElement('svg:line', {
      stroke: '#10b981', 'stroke-width': '2', 'stroke-dasharray': '6,4', opacity: '0.9'
    });
    const magCurvePath = makeElement('svg:path', {
      fill: 'none', stroke: '#c084fc', 'stroke-width': '4'
    });
    const magChordLine = makeElement('svg:line', {
      stroke: '#f59e0b', 'stroke-width': '2.5'
    });
    const magStepBracket = makeElement('svg:path', {
      fill: 'none', stroke: '#94a3b8', 'stroke-width': '1.3', 'stroke-dasharray': '3,2'
    });
    const magCenterDot = makeElement('svg:circle', {
      cx: 540, cy: 135, r: 6, fill: '#00f2fe', stroke: '#04070e', 'stroke-width': '2'
    });
    const magStepDot = makeElement('svg:circle', {
      r: 5, fill: '#f59e0b', stroke: '#04070e', 'stroke-width': '1.8'
    });

    magContent.append(magGrid, magTrueTangent, magCurvePath, magStepBracket, magChordLine, magStepDot, magCenterDot);
    magBox.appendChild(magContent);

    const magTitleText = makeElement('svg:text', {
      x: 390, y: 36, fill: '#00f2fe', 'font-size': '10.5', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'MAGNIFIER: 1x ZOOM');
    const magLegend = makeElement('svg:text', {
      x: 390, y: 242, fill: '#cbd5e1', 'font-size': '9.5', 'font-family': 'monospace'
    }, 'Purple: actual curve | Amber: step chord | Green: true direction');
    magBox.append(magTitleText, magLegend);

    const tetherLine1 = makeElement('svg:line', { stroke: '#00f2fe', 'stroke-width': '1', 'stroke-dasharray': '3,3', opacity: '0.45' });
    const tetherLine2 = makeElement('svg:line', { stroke: '#00f2fe', 'stroke-width': '1', 'stroke-dasharray': '3,3', opacity: '0.45' });

    svg.append(defs, ovBox, tetherLine1, tetherLine2, magBox);
    stage.appendChild(svg);

    // Controls row
    const zoomSlider = makeElement('input', {
      type: 'range', min: '1', max: '80', step: '0.5', value: '1',
      oninput: (e) => {
        state.animatingZoom = false;
        autoBtn.textContent = '▶ Auto-Zoom';
        state.zoom = parseFloat(e.target.value);
        draw();
      }
    });

    const autoBtn = makeElement('button', {
      className: 'dr-nav-btn primary',
      style: { padding: '5px 12px', fontSize: '11px' },
      onclick: () => {
        state.animatingZoom = !state.animatingZoom;
        if (state.animatingZoom) {
          if (state.zoom >= 78) state.zoom = 1;
          autoBtn.textContent = '⏸ Pause Zoom';
          animateZoom();
        } else {
          autoBtn.textContent = '▶ Auto-Zoom';
        }
      }
    }, '▶ Auto-Zoom');

    const metricZoom = makeElement('span', { className: 'ec-metric-pill', style: { color: '#00f2fe' } }, 'Zoom: 1x');
    const metricAngle = makeElement('span', { className: 'ec-metric-pill', style: { color: '#f59e0b' } }, 'Direction Gap: 18.0°');

    const controls = makeElement('div', { className: 'ec-controls-row' }, [
      makeElement('div', { className: 'ec-slider-group' }, [
        makeElement('span', { style: { fontSize: '11px', fontWeight: '700', color: '#cbd5e1', whiteSpace: 'nowrap' } }, 'Zoom & Shrink Step:'),
        zoomSlider
      ]),
      autoBtn,
      metricZoom,
      metricAngle
    ]);

    stage.appendChild(controls);
    wrap.appendChild(stage);
    container.appendChild(wrap);

    const draw = () => {
      const z = state.zoom;
      const u0 = state.u0;
      const y0 = yCurve(u0);
      const stepU = 0.22 / z;
      const u1 = Math.min(0.98, u0 + stepU);
      const y1 = yCurve(u1);

      // Left world coords
      const ox0 = 34 + u0 * 288;
      const oy0 = 46 + y0 * 190;
      const ox1 = 34 + u1 * 288;
      const oy1 = 46 + y1 * 190;

      ovDotA.setAttribute('cx', ox0.toFixed(1));
      ovDotA.setAttribute('cy', oy0.toFixed(1));
      ovDotB.setAttribute('cx', ox1.toFixed(1));
      ovDotB.setAttribute('cy', oy1.toFixed(1));
      ovSecant.setAttribute('x1', ox0.toFixed(1));
      ovSecant.setAttribute('y1', oy0.toFixed(1));
      ovSecant.setAttribute('x2', ox1.toFixed(1));
      ovSecant.setAttribute('y2', oy1.toFixed(1));

      const lensW = Math.max(8, 120 / z);
      const lensH = Math.max(8, 95 / z);
      const lx = ox0 - lensW / 2;
      const ly = oy0 - lensH / 2;
      lensRect.setAttribute('x', lx.toFixed(1));
      lensRect.setAttribute('y', ly.toFixed(1));
      lensRect.setAttribute('width', lensW.toFixed(1));
      lensRect.setAttribute('height', lensH.toFixed(1));

      tetherLine1.setAttribute('x1', (lx + lensW).toFixed(1));
      tetherLine1.setAttribute('y1', ly.toFixed(1));
      tetherLine1.setAttribute('x2', '376');
      tetherLine1.setAttribute('y2', '16');

      tetherLine2.setAttribute('x1', (lx + lensW).toFixed(1));
      tetherLine2.setAttribute('y1', (ly + lensH).toFixed(1));
      tetherLine2.setAttribute('x2', '376');
      tetherLine2.setAttribute('y2', '254');

      // Right magnified view centered at (540, 135)
      const halfSpanU = 0.28 / z;
      const scaleX = 164 / halfSpanU; // maps halfSpanU to 164px
      const scaleY = 190 * z * 1.15;

      let magD = '';
      for (let i = 0; i <= 80; i++) {
        const t = -1 + (2 * i) / 80;
        const du = t * halfSpanU;
        const sampleU = u0 + du;
        const mx = 540 + du * scaleX;
        const my = 135 + (yCurve(sampleU) - y0) * scaleY;
        magD += (i === 0 ? `M ${mx.toFixed(1)} ${my.toFixed(1)}` : ` L ${mx.toFixed(1)} ${my.toFixed(1)}`);
      }
      magCurvePath.setAttribute('d', magD);

      // True tangent line inside magnifier
      const trueDyDu = slopeAt(u0);
      const tx1 = 540 - halfSpanU * scaleX;
      const ty1 = 135 - halfSpanU * trueDyDu * scaleY;
      const tx2 = 540 + halfSpanU * scaleX;
      const ty2 = 135 + halfSpanU * trueDyDu * scaleY;
      magTrueTangent.setAttribute('x1', tx1.toFixed(1));
      magTrueTangent.setAttribute('y1', ty1.toFixed(1));
      magTrueTangent.setAttribute('x2', tx2.toFixed(1));
      magTrueTangent.setAttribute('y2', ty2.toFixed(1));

      // Step point & secant chord in magnifier
      const duStep = u1 - u0;
      const mx1 = 540 + duStep * scaleX;
      const my1 = 135 + (y1 - y0) * scaleY;
      magStepDot.setAttribute('cx', mx1.toFixed(1));
      magStepDot.setAttribute('cy', my1.toFixed(1));
      magChordLine.setAttribute('x1', '540');
      magChordLine.setAttribute('y1', '135');
      magChordLine.setAttribute('x2', mx1.toFixed(1));
      magChordLine.setAttribute('y2', my1.toFixed(1));

      magStepBracket.setAttribute('d', `M 540 135 L ${mx1.toFixed(1)} 135 L ${mx1.toFixed(1)} ${my1.toFixed(1)}`);

      // Compute angle gap between true tangent and secant chord in screen space
      const secAngle = Math.atan2(my1 - 135, mx1 - 540) * (180 / Math.PI);
      const tanAngle = Math.atan2(ty2 - 135, tx2 - 540) * (180 / Math.PI);
      const gapDeg = Math.abs(secAngle - tanAngle);

      magTitleText.textContent = `MAGNIFIER: ${z.toFixed(0)}x ZOOM (Step = ${(stepU * 10).toFixed(2)}s)`;
      metricZoom.textContent = `Zoom: ${z.toFixed(0)}x`;
      metricAngle.textContent = gapDeg < 0.25 ? 'Direction Gap: ~0.0° (Flat!)' : `Direction Gap: ${gapDeg.toFixed(1)}°`;
      metricAngle.style.color = gapDeg < 0.5 ? '#10b981' : '#f59e0b';
    };

    const animateZoom = () => {
      if (!state.animatingZoom || !wrap.isConnected) return;
      state.zoom = state.zoom * 1.03 + 0.15;
      if (state.zoom >= 80) {
        state.zoom = 80;
        state.animatingZoom = false;
        autoBtn.textContent = '▶ Auto-Zoom';
      }
      zoomSlider.value = String(state.zoom);
      draw();
      if (state.animatingZoom) requestAnimationFrame(animateZoom);
    };

    // Dragging on world view
    let dragging = false;
    const updateFromPointer = (e) => {
      const rect = svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * 720;
      if (svgX > 355 && dragging === false) return;
      const u = Math.max(0.06, Math.min(0.88, (svgX - 34) / 288));
      state.u0 = u;
      updatePresetStyles();
      draw();
    };
    svg.addEventListener('pointerdown', (e) => {
      const rect = svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * 720;
      if (svgX <= 345) {
        dragging = true;
        svg.setPointerCapture(e.pointerId);
        updateFromPointer(e);
      }
    });
    svg.addEventListener('pointermove', (e) => { if (dragging) updateFromPointer(e); });
    svg.addEventListener('pointerup', () => { dragging = false; });

    draw();
  }
}

class CalVisInfiniteFps {
  static render(container) {
    container.innerHTML = '';
    const state = {
      slices: 5,
      raceTime: 1,
      racing: false,
      ramping: false
    };

    // Speed profile v(t), t in [0, 1]
    const speedAt = (t) => 0.24 + 0.52 * Math.sin(t * Math.PI * 0.92) + 0.16 * Math.sin(t * Math.PI * 2.2) * (1 - t);

    // Precompute exact smooth cumulative distance table
    const samples = 400;
    const smoothCum = [0];
    for (let i = 1; i <= samples; i++) {
      const tMid = (i - 0.5) / samples;
      smoothCum.push(smoothCum[i - 1] + speedAt(tMid) / samples);
    }
    const maxSmoothDist = smoothCum[samples];
    const smoothDistAt = (t) => {
      const idx = Math.max(0, Math.min(samples - 1, Math.floor(t * samples)));
      const frac = t * samples - idx;
      return (smoothCum[idx] + frac * (smoothCum[idx + 1] - smoothCum[idx])) / maxSmoothDist;
    };

    const wrap = makeElement('div', { className: 'ec-lab-card' });

    const raceBtn = makeElement('button', {
      className: 'ec-preset-btn',
      onclick: () => {
        state.racing = true;
        state.raceTime = 0;
        runAnimation();
      }
    }, '🏁 Run Rover Race');

    const rampBtn = makeElement('button', {
      className: 'dr-nav-btn primary',
      style: { padding: '5px 12px', fontSize: '11px' },
      onclick: () => {
        state.ramping = !state.ramping;
        if (state.ramping) {
          if (state.slices >= 115) state.slices = 3;
          state.raceTime = 1;
          rampBtn.textContent = '⏸ Pause FPS';
          runAnimation();
        } else {
          rampBtn.textContent = '▶ Ramp Up FPS';
        }
      }
    }, '▶ Ramp Up FPS');

    wrap.appendChild(makeElement('div', { className: 'ec-lab-header' }, [
      makeElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
        makeElement('span', { style: { fontSize: '15px' } }, '🎞️'),
        makeElement('strong', { style: { fontSize: '13px', color: '#00f2fe' } }, 'Lab 2: Frame Rate Goes to Infinity'),
        makeElement('span', { className: 'ec-lab-badge' }, 'FPS -> CONTINUOUS')
      ]),
      makeElement('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, [raceBtn, rampBtn])
    ]));

    const stage = makeElement('div', { className: 'ec-lab-stage' });
    const svg = makeElement('svg:svg', {
      viewBox: '0 0 720 290',
      width: '100%',
      style: { display: 'block', background: '#04070e', border: '1px solid #1e293b', borderRadius: '8px' }
    });

    // Top Chart: Speed vs Time (x: 54..686, y: 26..182)
    svg.appendChild(makeElement('svg:text', {
      x: 54, y: 20, fill: '#94a3b8', 'font-size': '10', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'SPEEDOMETER CURVE OVER 10 SECONDS (Amber boxes = chunky game-loop steps)'));

    const chartLeft = 54;
    const chartW = 632;
    const chartBottom = 180;
    const chartH = 142;

    const smoothAreaGroup = makeElement('svg:path', { fill: 'rgba(0, 242, 254, 0.14)', stroke: 'none' });
    const barsGroup = makeElement('svg:g');

    let speedPathD = '';
    for (let i = 0; i <= 120; i++) {
      const t = i / 120;
      const sx = chartLeft + t * chartW;
      const sy = chartBottom - speedAt(t) * chartH;
      speedPathD += (i === 0 ? `M ${sx.toFixed(1)} ${sy.toFixed(1)}` : ` L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    const speedCurve = makeElement('svg:path', {
      d: speedPathD, fill: 'none', stroke: '#00f2fe', 'stroke-width': '2.8'
    });
    const baseline = makeElement('svg:line', {
      x1: chartLeft, y1: chartBottom, x2: chartLeft + chartW, y2: chartBottom, stroke: '#334155', 'stroke-width': '1.5'
    });
    const timePlayhead = makeElement('svg:line', {
      y1: 28, y2: chartBottom, stroke: '#ffffff', 'stroke-width': '1.2', 'stroke-dasharray': '3,3', opacity: '0.65'
    });

    // Bottom Track: Rover Comparison (y: 202..282)
    svg.appendChild(makeElement('svg:rect', {
      x: 16, y: 196, width: 688, height: 84, rx: 8, fill: '#080e1a', stroke: '#1e293b'
    }));
    svg.appendChild(makeElement('svg:text', {
      x: 28, y: 214, fill: '#94a3b8', 'font-size': '9.5', 'font-family': 'monospace'
    }, 'ROVER TRACK: Chunky Stepped Simulation vs. Continuous Reality'));

    const trackStart = 120;
    const trackLen = 550;
    svg.appendChild(makeElement('svg:line', {
      x1: trackStart, y1: 235, x2: trackStart + trackLen, y2: 235, stroke: '#334155', 'stroke-width': '2'
    }));
    svg.appendChild(makeElement('svg:line', {
      x1: trackStart, y1: 263, x2: trackStart + trackLen, y2: 263, stroke: '#334155', 'stroke-width': '2'
    }));

    svg.appendChild(makeElement('svg:text', {
      x: 28, y: 238, fill: '#f59e0b', 'font-size': '10', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'Stepped FPS:'));
    svg.appendChild(makeElement('svg:text', {
      x: 28, y: 266, fill: '#00f2fe', 'font-size': '10', 'font-weight': 'bold', 'font-family': 'monospace'
    }, 'Smooth (∞):'));

    const steppedTrail = makeElement('svg:line', {
      x1: trackStart, y1: 235, x2: trackStart, y2: 235, stroke: '#f59e0b', 'stroke-width': '4', opacity: '0.55'
    });
    const smoothTrail = makeElement('svg:line', {
      x1: trackStart, y1: 263, x2: trackStart, y2: 263, stroke: '#00f2fe', 'stroke-width': '4', opacity: '0.55'
    });

    const steppedRover = makeElement('svg:circle', {
      cy: 235, r: 7, fill: '#f59e0b', stroke: '#04070e', 'stroke-width': '2'
    });
    const smoothRover = makeElement('svg:circle', {
      cy: 263, r: 7, fill: '#00f2fe', stroke: '#04070e', 'stroke-width': '2'
    });
    const diffLine = makeElement('svg:line', {
      y1: 235, y2: 263, stroke: '#ef4444', 'stroke-width': '1.5', 'stroke-dasharray': '2,2'
    });

    svg.append(
      smoothAreaGroup, barsGroup, baseline, speedCurve, timePlayhead,
      steppedTrail, smoothTrail, diffLine, steppedRover, smoothRover
    );
    stage.appendChild(svg);

    const fpsSlider = makeElement('input', {
      type: 'range', min: '3', max: '120', step: '1', value: String(state.slices),
      oninput: (e) => {
        state.ramping = false;
        rampBtn.textContent = '▶ Ramp Up FPS';
        state.slices = parseInt(e.target.value, 10);
        draw();
      }
    });

    const slicePill = makeElement('span', { className: 'ec-metric-pill', style: { color: '#00f2fe' } }, 'Slices: 5');
    const errorPill = makeElement('span', { className: 'ec-metric-pill', style: { color: '#f59e0b' } }, 'Distance Error: 11.4%');

    const controls = makeElement('div', { className: 'ec-controls-row' }, [
      makeElement('div', { className: 'ec-slider-group' }, [
        makeElement('span', { style: { fontSize: '11px', fontWeight: '700', color: '#cbd5e1', whiteSpace: 'nowrap' } }, 'Frame Slices (FPS):'),
        fpsSlider
      ]),
      slicePill,
      errorPill
    ]);

    stage.appendChild(controls);
    wrap.appendChild(stage);
    container.appendChild(wrap);

    const steppedDistAt = (t, n) => {
      let acc = 0;
      const dt = 1 / n;
      for (let i = 0; i < n; i++) {
        const tStart = i * dt;
        const tEnd = (i + 1) * dt;
        const v = speedAt(tStart);
        if (t >= tEnd) {
          acc += v * dt;
        } else if (t > tStart) {
          acc += v * (t - tStart);
          break;
        }
      }
      return acc / maxSmoothDist;
    };

    const draw = () => {
      const n = state.slices;
      const tCur = state.raceTime;

      // Smooth filled area up to tCur
      let areaD = `M ${chartLeft} ${chartBottom}`;
      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const tt = (i / steps) * tCur;
        const ax = chartLeft + tt * chartW;
        const ay = chartBottom - speedAt(tt) * chartH;
        areaD += ` L ${ax.toFixed(1)} ${ay.toFixed(1)}`;
      }
      areaD += ` L ${(chartLeft + tCur * chartW).toFixed(1)} ${chartBottom} Z`;
      smoothAreaGroup.setAttribute('d', areaD);

      // Slice bars
      barsGroup.innerHTML = '';
      const barW = chartW / n;
      let absAreaError = 0;
      for (let i = 0; i < n; i++) {
        const tStart = i / n;
        if (tStart > tCur) break;
        const tMid = (i + 0.5) / n;
        const vSample = speedAt(tStart);
        absAreaError += Math.abs(vSample - speedAt(tMid)) / n;

        const bx = chartLeft + tStart * chartW;
        const by = chartBottom - vSample * chartH;
        const bh = vSample * chartH;
        const visibleW = Math.min(barW, Math.max(0.5, (tCur - tStart) * chartW));

        barsGroup.appendChild(makeElement('svg:rect', {
          x: bx.toFixed(2),
          y: by.toFixed(2),
          width: Math.max(0.5, visibleW - (n > 45 ? 0 : 1)).toFixed(2),
          height: bh.toFixed(2),
          fill: n > 50 ? 'rgba(245, 158, 11, 0.25)' : 'rgba(245, 158, 11, 0.34)',
          stroke: n > 50 ? 'none' : 'rgba(245, 158, 11, 0.8)',
          'stroke-width': '0.9'
        }));
      }

      const playX = chartLeft + tCur * chartW;
      timePlayhead.setAttribute('x1', playX.toFixed(1));
      timePlayhead.setAttribute('x2', playX.toFixed(1));

      // Rover positions
      const dSmooth = smoothDistAt(tCur);
      const dStep = steppedDistAt(tCur, n);
      const sx = trackStart + dSmooth * trackLen;
      const rx = trackStart + Math.min(1.06, dStep) * trackLen;

      smoothRover.setAttribute('cx', sx.toFixed(1));
      smoothTrail.setAttribute('x2', sx.toFixed(1));
      steppedRover.setAttribute('cx', rx.toFixed(1));
      steppedTrail.setAttribute('x2', rx.toFixed(1));
      diffLine.setAttribute('x1', rx.toFixed(1));
      diffLine.setAttribute('x2', sx.toFixed(1));
      diffLine.style.display = Math.abs(rx - sx) > 2 ? 'block' : 'none';

      const errPct = ((absAreaError / maxSmoothDist) * 100);
      slicePill.textContent = n >= 120 ? 'Slices: 120 (Smooth!)' : `Slices: ${n}`;
      errorPill.textContent = errPct < 0.3 ? 'Jagged Error: < 0.3% (Locked!)' : `Jagged Error: ${errPct.toFixed(1)}%`;
      errorPill.style.color = errPct < 1.0 ? '#10b981' : '#f59e0b';
    };

    let last = performance.now();
    const runAnimation = () => {
      if (!wrap.isConnected) return;
      if (!state.racing && !state.ramping) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (state.racing) {
        state.raceTime += dt * 0.32;
        if (state.raceTime >= 1) {
          state.raceTime = 1;
          state.racing = false;
        }
      }

      if (state.ramping) {
        state.slices = Math.min(120, state.slices + Math.max(1, Math.round(state.slices * 0.05)));
        fpsSlider.value = String(state.slices);
        if (state.slices >= 120) {
          state.ramping = false;
          rampBtn.textContent = '▶ Ramp Up FPS';
        }
      }

      draw();
      if (state.racing || state.ramping) requestAnimationFrame(runAnimation);
    };

    draw();
  }
}

globalThis.CalVisTwoQuestions = CalVisTwoQuestions;
globalThis.CalVisZoomLinearity = CalVisZoomLinearity;
globalThis.CalVisInfiniteFps = CalVisInfiniteFps;
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CalVisTwoQuestions, CalVisZoomLinearity, CalVisInfiniteFps };
}