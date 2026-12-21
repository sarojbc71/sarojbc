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
      // Links in the mobile menu fire while it still holds the page; the menu
      // closes on the same click, so start scrolling regardless.
      lenis.start();
      lenis.scrollTo(target, { duration: 1.4, force: true });
      history.pushState(null, "", hash);
    });
  });

  // Hero entrance: each piece eases in, one after another.
  const hero = document.querySelector(".hero");
  if (hero) {
    const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1 } });
    tl.from(hero.querySelectorAll(".tag, h1, .sub"), { y: 40, autoAlpha: 0, stagger: 0.12 })
      .from(hero.querySelectorAll(".actions .btn"), { y: 24, autoAlpha: 0, stagger: 0.1 }, "-=0.6")
      .from(hero.querySelector(".portrait"), { y: 60, rotate: 3, autoAlpha: 0, duration: 1.2 }, 0.15)
      .from(hero.querySelector(".sticker"), { scale: 0.6, autoAlpha: 0, ease: "back.out(2)", duration: 0.8 }, "-=0.5");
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

  // Section transitions drift slightly while scrolling past.
  gsap.utils.toArray<HTMLElement>(".edge img").forEach((img) => {
    gsap.fromTo(
      img,
      { xPercent: -2 },
      {
        xPercent: 2,
        ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: 1 },
      },
    );
  });

  // Balloons float up as the footer scrolls into view.
  const sky = document.querySelector<HTMLElement>("[data-sky]");
  if (sky) {
    gsap.from(sky.querySelectorAll("img"), {
      yPercent: 18,
      ease: "none",
      scrollTrigger: { trigger: sky, start: "top bottom", end: "bottom bottom", scrub: 1.2 },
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
