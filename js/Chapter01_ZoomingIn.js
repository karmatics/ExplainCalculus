class Chapter01_ZoomingIn {
  static getMeta() {
    return {
      kicker: 'ExplainCalculus • Chapter 1',
      title: '1. Zooming In & Slicing Fine: The Programmer’s Secret to Calculus',
      subtitle: 'No equations, no scary Greek letters—just what happens to curves, motion, and area when your step size shrinks toward zero.'
    };
  }

  static manifest() {
    return [
      {
        section: 'sec_big_picture',
        partLabel: 'Part 1 • The Core Idea',
        title: 'Two Sides of One Coin: Speed Now vs. Total So Far',
        blocks: [
          { id: 'p_intro_1', type: 'p' },
          { id: 'comp_two_questions', type: 'component', component: 'CalVisTwoQuestions' },
          { id: 'p_intro_2', type: 'p' }
        ]
      },
      {
        section: 'sec_local_flatness',
        partLabel: 'Part 2 • Question One: Direction Right Now',
        title: 'Why Every Smooth Curve Pretends to Be a Straight Line',
        blocks: [
          { id: 'p_zoom_1', type: 'p' },
          { id: 'comp_zoom_linearity', type: 'component', component: 'CalVisZoomLinearity' },
          { id: 'p_zoom_2', type: 'p' },
          { id: 'sidebar_tessellation_note', type: 'sidebar', kicker: '3D Graphics Connection', title: 'Why You Already Know Half of Calculus' }
        ]
      },
      {
        section: 'sec_infinite_fps',
        partLabel: 'Part 3 • Question Two: Total Ground Covered',
        title: 'Turning Chunky Frame Steps Into Smooth Area',
        blocks: [
          { id: 'p_area_1', type: 'p' },
          { id: 'comp_infinite_fps', type: 'component', component: 'CalVisInfiniteFps' },
          { id: 'p_area_2', type: 'p' }
        ]
      },
      {
        section: 'sec_the_limit',
        partLabel: 'Part 4 • The Engine Underneath Both',
        title: 'What "Tending Toward a Limit" Actually Means',
        blocks: [
          { id: 'p_limit_1', type: 'p' },
          { id: 'p_limit_2', type: 'p' },
          { id: 'sidebar_chapter_roadmap', type: 'sidebar', kicker: 'Your Custom Book', title: 'How This Lesson Evolves With Your Questions' }
        ]
      }
    ];
  }

  static p_intro_1() {
    return [
      "If you have ever written a 3D renderer, a physics loop, or a spline curve, you have already bumped right up against calculus—even if nobody called it that.",
      "Every time a character moves smoothly across a screen, or a camera glides along a curved path, there are two twin questions hiding behind the scenes. Calculus is nothing more than a set of clean tools for jumping back and forth between those two questions."
    ];
  }

  static p_intro_2() {
    return [
      "Look at the two panels above. On the left, a tiny point rides along a path and asks: **\"Which way am I heading right this millisecond, and how steeply?\"** On the right, a scanner sweeps along the exact same curve and asks: **\"If I add up every thin vertical ribbon behind me, how much total ground have I covered so far?\"**",
      "Everything in calculus grows out of those two pictures. One zooms **in** until a bend looks straight. The other slices **finer** until chunky steps turn smooth."
    ];
  }

  static p_zoom_1() {
    return [
      "Suppose you want to know the exact heading of a curve at one single point—say, the cyan dot on the purple hill below. If you measure between the cyan dot and another point further down the path (the amber dot), that line cuts straight across the bend and misses the true direction.",
      "Watch what happens when you **zoom in** and shrink your step size at the same time. Grab the **Zoom & Shrink Step** slider (or press **Auto-Zoom**), and try dragging the cyan dot to different spots along the hill:"
    ];
  }

  static p_zoom_2() {
    return [
      "Notice the surprise inside the magnifier window: **the curve didn't change, yet it flattened out into a straight line.** The closer you zoom, the less the purple curve bends inside your viewport, and the amber step chord snaps cleanly onto the green **true direction arrow**.",
      "Now try clicking the **Peak Crest** button at the top right of the lab. Right at the top of the hill, zooming in flattens the curve into a dead-level horizontal line! Remember that trick—later on, finding the exact highest or lowest point of *any* system just means asking where the zoomed-in direction goes completely flat."
    ];
  }

  static sidebar_tessellation_note() {
    return [
      "Think of 3D mesh tessellation:\n" +
      "• A sphere isn't made of flat triangles, yet if you zoom onto a small enough patch of a basketball, it looks flat (just like Earth looks flat when you stand in a parking lot!).\n" +
      "• The first half of calculus—zooming in to read instantaneous direction or rate of change—works because **smooth curves become flat lines when zoomed in far enough**."
    ];
  }

  static p_area_1() {
    return [
      "Now flip the coin over to the second question: **adding things up**. Imagine driving a rover whose speedometer curve looks like the glowing cyan wave below—accelerating up, cruising fast, then easing back down.",
      "In a normal game loop, you sample the speedometer once per frame and multiply by your frame step. At a terrible frame rate (like 4 or 5 slices over 10 seconds), your rover moves in chunky stairsteps and overshoots or undershoots the true path. Hit **Ramp Up FPS** or **Run Rover Race** to watch what happens as the slices multiply:"
    ];
  }

  static p_area_2() {
    return [
      "At 5 slices, you can clearly see the jagged amber error blocks sticking above or falling short of the cyan curve—and the Amber Rover finishes in the wrong spot. By 60 or 120 slices, those jagged stairsteps turn hairline-thin, the error drops below half a percent, and the stepped rover locks right onto the smooth rover.",
      "That's why people say calculus is about **\"the area under a curve.\"** When the height of a curve represents *speed*, the area of each thin slice is simply `speed × slice width = tiny piece of distance`. Adding up infinitely thin slices under a speed curve gives you total distance traveled."
    ];
  }

  static p_limit_1() {
    return [
      "You already had the right hunch: calculus lives where things **\"tend toward limits.\"** Why can't we just skip the zooming and set the step size straight to **zero**?",
      "As a programmer, you know what happens if your frame step hits `0`: you get a divide-by-zero crash when computing direction, and `speed × 0` gives zero distance per slice—so adding slices gets you nothing! Zero breaks the arithmetic."
    ];
  }

  static p_limit_2() {
    return [
      "So instead of setting the step to zero, we watch what value the answer **settles toward** as the step shrinks closer and closer to zero. Just like a 6-sided polygon looks hexagonal, a 64-sided polygon looks round, and a 10,000-sided polygon locks onto one exact circle perimeter.",
      "Even before you ever reach infinity, the target number stops moving. **That locked-in target is all a limit means.**"
    ];
  }

  static sidebar_chapter_roadmap() {
    return [
      "Where We Go Next (And How To Shape Page 1 First):\n" +
      "• **Ask Anything About Page 1:** If any part of the magnifier, the rover race, or the limit idea feels fuzzy—or if a picture could show it better—ask in chat or click 💬 on any section. We'll refine this page right in place and highlight what changed.\n" +
      "• **Coming Up in Chapter 2:** Zooming in on speed & vectors—how position curves turn into velocity curves (and why 3D tangent vectors fall right out of this).\n" +
      "• **Coming Up in Chapter 3:** Why Zooming In (slope) and Slicing Fine (area) turn out to be exact opposite undo-buttons for each other."
    ];
  }
}

globalThis.Chapter01_ZoomingIn = Chapter01_ZoomingIn;
if (typeof module !== 'undefined' && module.exports) module.exports = Chapter01_ZoomingIn;