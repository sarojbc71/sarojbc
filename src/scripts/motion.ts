// Content is fully rendered before any of this runs, so the page still works
// without JavaScript. With reduced motion requested, nothing here runs.
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

async function start() {
  if (reduce.matches) return;
  const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("lenis"),
  ]);
  if (reduce.matches) return;
  gsap.registerPlugin(ScrollTrigger);

  // Smooth, eased scrolling between sections.
  const lenis = new Lenis({
    duration: 1.15,
    easing: (t: number) => 1 - Math.pow(1 - t, 4),
    smoothWheel: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  // The open mobile menu holds the page still.
  window.addEventListener("menu", (e) =>
    (e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start(),
  );
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]').forEach((a) => {
    const hash = a.getAttribute("href")!.replace(/^\//, "");
    if (a.getAttribute("href")!.startsWith("/#") && location.pathname !== "/") return;
    a.addEventListener("click", (e) => {
      const target = hash === "#top" ? 0 : document.querySelector<HTMLElement>(hash);
      if (target === null) return;
      e.preventDefault();
      // A link in the open mobile menu waits for the menu to finish closing
      // (0.6s) before the page scrolls.
      const fromMenu =
        a.closest("#nav") !== null &&
        matchMedia("(max-width: 599px)").matches &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches;
      history.pushState(null, "", hash);
      setTimeout(() => {
        lenis.start();
        lenis.scrollTo(target, { duration: 1.4, force: true });
      }, fromMenu ? 600 : 0);
    });
  });

  // Hero entrance: each piece eases in, one after another.
  const hero = document.querySelector(".hero");
  if (hero) {
    // The buttons' own CSS transform transition would fight the tween and can
    // leave them stuck part-way down, so it is switched off for the entrance
    // and every inline style is removed once the buttons land.
    const btns = hero.querySelectorAll<HTMLElement>(".actions .btn");
    btns.forEach((b) => (b.style.transition = "none"));
    const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1 } });
    tl.from(hero.querySelectorAll(".tag, h1, .sub"), { y: 40, autoAlpha: 0, stagger: 0.12 })
      .from(btns, { y: 24, autoAlpha: 0, stagger: 0.1, clearProps: "all" }, "-=0.6")
      .from(hero.querySelector(".portrait"), { y: 60, rotate: 3, autoAlpha: 0, duration: 1.2 }, 0.15)
      .from(hero.querySelector(".sticker"), { scale: 0.6, autoAlpha: 0, ease: "back.out(2)", duration: 0.8 }, "-=0.5");

    // About hero: the three labels pop in one by one after the text, each
    // with its own delay, speed and bounce, then drift at their own pace as
    // the page scrolls, so they sit at different depths.
    const labels = gsap.utils.toArray<HTMLElement>(".label", hero);
    const pop = [
      { at: "-=0.35", duration: 0.7, ease: "back.out(2.4)", from: -8 },
      { at: "-=0.45", duration: 0.95, ease: "back.out(1.6)", from: 10 },
      { at: "-=0.6", duration: 0.8, ease: "back.out(2)", from: -6 },
    ];
    const drift = [-50, -90, -30];
    labels.forEach((label, i) => {
      const p = pop[i % pop.length];
      // Animate CSS variables, not transform, so the label's own CSS position
      // (which changes per breakpoint) is never copied into inline styles.
      tl.fromTo(
        label,
        { "--pop": 0.4, "--spin": `${p.from}deg`, autoAlpha: 0 },
        { "--pop": 1, "--spin": "0deg", autoAlpha: 1, duration: p.duration, ease: p.ease },
        p.at,
      );
      gsap.fromTo(
        label,
        { "--dy": "0px" },
        {
          "--dy": `${drift[i % drift.length]}px`,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 },
        },
      );
    });
  }

  // Scroll reveals: elements rise and fade in as they enter the viewport.
  const items = gsap.utils
    .toArray<HTMLElement>("[data-reveal]")
    .filter((el) => !el.closest(".hero"));
  gsap.set(items, { y: 56, autoAlpha: 0 });
  ScrollTrigger.batch(items, {
    start: "top 90%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        y: 0,
        autoAlpha: 1,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.1,
        overwrite: true,
        clearProps: "transform,visibility,opacity",
      }),
  });

  // Balloons float up as the footer scrolls into view.
  const sky = document.querySelector<HTMLElement>("[data-sky]");
  if (sky) {
    // Four depth layers: the far balloons drift a little, the near ones rise
    // twice as far, so the sky reads as having depth.
    const speeds = [1, 1.25, 1.6, 2];
    sky.querySelectorAll<HTMLElement>(".lyr[data-depth]").forEach((img) => {
      gsap.from(img, {
        yPercent: 12 * speeds[Number(img.dataset.depth)],
        ease: "none",
        scrollTrigger: { trigger: sky, start: "top bottom", end: "bottom bottom", scrub: 1.2 },
      });
    });
  }

  // Story connectors draw in.
  gsap.utils.toArray<SVGElement>(".journey .link").forEach((svg) => {
    gsap.from(svg, {
      x: -16,
      autoAlpha: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: { trigger: svg, start: "top 85%", once: true },
    });
  });

  reduce.addEventListener("change", () => location.reload(), { once: true });
}

start();
export {};
