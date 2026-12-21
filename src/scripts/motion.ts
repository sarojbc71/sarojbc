// Content stays rendered and readable before GSAP loads, including when JS is disabled.
const preference = matchMedia("(prefers-reduced-motion: reduce)");
let dispose: (() => void) | undefined;
let generation = 0;
async function configureMotion() {
  const id = ++generation;
  dispose?.();
  dispose = undefined;
  if (preference.matches) return;
  const { gsap } = await import("gsap");
  if (preference.matches || id !== generation) return;
  const controller = new AbortController();
  const { signal } = controller;
  const records = new Map<Element, { enter: () => void; leave: () => void }>();
  const visible = new Set<Element>();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
      const record = records.get(target);
      if (isIntersecting && !document.hidden) record?.enter();
      else record?.leave();
    }
  });
  document.addEventListener(
    "visibilitychange",
    () => {
      for (const target of visible) {
        const record = records.get(target);
        if (document.hidden) record?.leave();
        else record?.enter();
      }
    },
    { signal },
  );

  function animate(el: Element, fn: () => gsap.core.Animation) {
    let tween: gsap.core.Animation | undefined;
    const record = {
      enter() {
        if (!tween) tween = fn();
        else tween.resume();
      },
      leave() {
        tween?.pause();
      },
    };
    records.set(el, record);
    observer.observe(el);
    return () => tween?.revert();
  }
  const cleanups: Array<() => void> = [];
  const each = (
    selector: string,
    create: (el: HTMLElement, i: number) => gsap.core.Animation,
  ) => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el, i) => {
      cleanups.push(animate(el, () => create(el, i)));
    });
  };
  // Whole elements only. No split spans, duplicate text, or temporary ARIA labels.
  each("main h2, footer h2, .hero .intro .pill", (el) =>
    gsap.from(el, {
      y: 16,
      opacity: 0.7,
      duration: 0.55,
      ease: "power3.out",
      clearProps: "transform,opacity",
    }),
  );
  each(".grid article, .timeline article, .rail figure", (el, i) =>
    gsap.from(el, {
      y: 22,
      opacity: 0.75,
      duration: 0.5,
      delay: (i % 2) * 0.065,
      ease: "power3.out",
      clearProps: "transform,opacity",
    }),
  );
  each(".hero figure span", (el, i) =>
    gsap.from(el, {
      scale: 0.84,
      duration: 0.62,
      delay: 0.07 * i,
      ease: "back.out(2)",
      clearProps: "transform",
    }),
  );
  each(".skill .track div", (el) =>
    gsap.from(el, {
      scaleX: 0,
      transformOrigin: "left center",
      duration: 0.8,
      ease: "power3.out",
      clearProps: "transform,transformOrigin",
    }),
  );
  each(".sky svg", (svg) => {
    const tl = gsap.timeline();
    const balloons = Array.from(svg.querySelectorAll(".balloon")).sort(
      (a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left,
    );
    tl.from(
      balloons,
      {
        y: 52,
        rotation: (i) => (i % 2 ? 4 : -4),
        transformOrigin: "50% 100%",
        duration: 1.05,
        stagger: 0.045,
        ease: "power3.out",
      },
      0,
    );
    tl.from(
      svg.querySelectorAll(".butterfly"),
      {
        x: -20,
        y: 16,
        rotation: -12,
        transformOrigin: "50% 50%",
        duration: 1.1,
        ease: "sine.out",
        stagger: 0.13,
      },
      0.25,
    );
    return tl;
  });
  // Pointer and keyboard interactions have the same visual feedback.
  document
    .querySelectorAll<HTMLElement | SVGElement>(
      ".grid .go, .btn, .sky .balloon, .sky .butterfly",
    )
    .forEach((el) => {
      const vector = el instanceof SVGElement;
      const arrow = el.classList.contains("go");
      let tween: gsap.core.Tween | undefined;
      const reset = () => {
        tween?.revert();
        tween = undefined;
      };
      const play = () => {
        if (
          !visible.has(el) ||
          document.hidden ||
          (vector && gsap.isTweening(el))
        )
          return;
        reset();
        tween = gsap.fromTo(
          el,
          { scale: 1, rotation: 0, y: 0 },
          {
            scale: vector ? 1.025 : arrow ? 1.09 : 1.035,
            rotation: vector ? 4 : arrow ? 12 : 0,
            y: vector ? -6 : -2,
            transformOrigin: vector ? "50% 100%" : "50% 50%",
            duration: vector ? 0.4 : 0.21,
            repeat: 1,
            yoyo: true,
            ease: "sine.inOut",
          },
        );
      };
      el.addEventListener("pointerenter", play, { signal });
      el.addEventListener("focus", play, { signal });
      records.set(el, { enter: () => {}, leave: reset });
      observer.observe(el);
      cleanups.push(reset);
    });
  document.querySelectorAll("details").forEach((el) => {
    const answer = el.querySelector("p")!;
    let tween: gsap.core.Tween | undefined;
    const reset = () => {
      tween?.revert();
      tween = undefined;
    };
    el.addEventListener(
      "toggle",
      () => {
        reset();
        if (el.open && visible.has(el) && !document.hidden)
          tween = gsap.from(answer, {
            y: -5,
            opacity: 0.5,
            duration: 0.22,
            clearProps: "transform,opacity",
          });
      },
      { signal },
    );
    records.set(el, { enter: () => {}, leave: reset });
    observer.observe(el);
    cleanups.push(reset);
  });
  dispose = () => {
    controller.abort();
    observer.disconnect();
    cleanups.reverse().forEach((fn) => fn());
  };
}
if ("IntersectionObserver" in window) {
  preference.addEventListener("change", configureMotion);
  configureMotion();
}
export {};
