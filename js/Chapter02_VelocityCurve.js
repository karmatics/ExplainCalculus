class Chapter02_VelocityCurve {
  static getMeta() {
    return {
      kicker: 'ExplainCalculus • Chapter 2',
      title: '2. Tracing the Change Curve: Turning Motion Into Speed & Vectors',
      subtitle: 'What happens when we slide our Chapter 1 magnifying glass across an entire path and graph the steepness at every moment.'
    };
  }

  static manifest() {
    return [
      {
        section: 'sec_change_curve',
        partLabel: 'Part 1 • Sliding the Magnifier',
        title: 'One Curve Generates a Second Curve',
        blocks: [
          { id: 'p_ch2_intro_1', type: 'p' },
          { id: 'comp_two_curves', type: 'component', component: 'CalVisTwoCurves' },
          { id: 'p_ch2_intro_2', type: 'p' },
          { id: 'sidebar_peak_trick', type: 'sidebar', kicker: 'Visual Rule of Thumb', title: 'Three Instant Clues Between the Two Graphs' }
        ]
      },
      {
        section: 'sec_3d_vectors',
        partLabel: 'Part 2 • Multi-Axis Motion',
        title: 'Why 3D Programmers Get Tangent Vectors for Free',
        blocks: [
          { id: 'p_ch2_vec_1', type: 'p' },
          { id: 'comp_3d_vector', type: 'component', component: 'CalVis3DTangentVector' },
          { id: 'p_ch2_vec_2', type: 'p' },
          { id: 'sidebar_dt_division', type: 'sidebar', kicker: 'Why Divide by dt?', title: 'Scaling the Step Arrow So It Doesn’t Vanish' }
        ]
      },
      {
        section: 'sec_detective',
        partLabel: 'Part 3 • Quick Check',
        title: 'Visual Slope Detective',
        blocks: [
          { id: 'p_ch2_check_1', type: 'p' },
          { id: 'comp_curve_detective', type: 'component', component: 'CalVisCurveDetective' }
        ]
      }
    ];
  }

  static p_ch2_intro_1() {
    return [
      "In Chapter 1, we parked our magnifying glass on **one single spot** of a curve and zoomed in until it flattened into a straight line. That gave us the direction right at that instant.",
      "Now ask the next natural question: **what if we slide that magnifying glass smoothly from start to finish and record the tilt at every single millisecond as a brand-new graph?**"
    ];
  }

  static p_ch2_intro_2() {
    return [
      "Play with **Lab 1** above—especially **Ball Tossed Up** and **Smooth S-Curve**. As the scanner sweeps across time, the top graph shows **where the drone is**, while the bottom graph plots the **steepness of the zoomed-in tangent triangle** at that exact same moment.",
      "Also try dragging the **Compare Coarse Step** slider slightly right (`0.08s` or `0.15s`): notice how the amber dashed curve (just subtracting two points a coarse step apart) lags behind the true green Change Curve—and snaps right onto it as you shrink the step back toward zero."
    ];
  }

  static sidebar_peak_trick() {
    return [
      "How to Read Any Change Curve at a Glance:\n" +
      "• **Flat Spot / Peak / Valley on Top** -> The Change Curve crosses **ZERO** (the drone stopped climbing and is about to reverse).\n" +
      "• **Climbing Uphill on Top** -> The Change Curve sits **ABOVE zero** (positive speed).\n" +
      "• **Dropping Downhill on Top** -> The Change Curve dips **BELOW zero** (reversing backward)."
    ];
  }

  static p_ch2_vec_1() {
    return [
      "Here is where your 3D math background makes everything click immediately. Suppose you aren't just moving along a 1D line—suppose you are flying a spaceship along a curved 2D or 3D spline.",
      "You don't need a whole new kind of calculus for 2D or 3D curves! Just break the ship's position into its separate **X coordinate over time** and **Y coordinate over time** (and **Z** in 3D). Each coordinate is just a plain 1D curve like the ones above."
    ];
  }

  static p_ch2_vec_2() {
    return [
      "Watch **Lab 2** above: the top-right graph finds the zoomed-in slope of **X** (`vx`), and the bottom-right graph finds the zoomed-in slope of **Y** (`vy`). Stick those two numbers together into a vector `(vx, vy)`, and the resulting cyan arrow points **straight out the nose of the ship**, tangent to the curved flight path!",
      "Try sliding **Shrink Step (`dt`)** from `0.25s` down toward `0.005s`. With a big step, taking `(next position - current position) / dt` gives the amber chord cutting across the curve's corner. Shrink `dt`, and the amber arrow rotates cleanly onto the cyan nose vector."
    ];
  }

  static sidebar_dt_division() {
    return [
      "Why `(next - now) / dt` Doesn’t Shrink to Zero:\n" +
      "• As `dt` gets 10x smaller, the tiny position step `next - now` ALSO gets 10x smaller—if you didn't divide by `dt`, the arrow would shrink into an invisible dot!\n" +
      "• Dividing by `dt` normalizes the tiny step back into **units per second**—keeping the arrow full-sized while letting its angle settle onto the true tangent direction."
    ];
  }

  static p_ch2_check_1() {
    return [
      "Before we flip the whole system upside-down in Chapter 3 (going **backward** from a Change Curve back to a Position Curve via slicing & adding area), test your eye on these three quick visual scenarios:"
    ];
  }
}

globalThis.Chapter02_VelocityCurve = Chapter02_VelocityCurve;
if (typeof module !== 'undefined' && module.exports) module.exports = Chapter02_VelocityCurve;