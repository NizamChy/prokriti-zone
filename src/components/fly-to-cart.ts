/**
 * "Fly to cart": a copy of the product photo arcs from where it is shown into
 * the header cart button, shrinking as it goes. Resolves when it lands (or
 * straight away if there is nothing to animate or the user prefers less motion).
 */
export function flyToCart(source: Element | null | undefined): Promise<void> {
  const img = source instanceof HTMLImageElement ? source : source?.querySelector("img");
  // Prefer the floating cart (desktop); fall back to the header button (mobile).
  const visible = [...document.querySelectorAll<HTMLElement>("[data-cart-target]")].filter(
    (el) => el.getClientRects().length > 0,
  );
  const cart = visible.find((el) => el.dataset.cartTarget === "float") ?? visible[0];
  const target = cart?.querySelector<HTMLElement>("[data-cart-icon]") ?? cart;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!img || !target || reduce || typeof img.animate !== "function") return Promise.resolve();

  const from = img.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (!from.width || !from.height) return Promise.resolve();

  // Start as a square the size of the shorter side, centred on the photo.
  const size = Math.min(from.width, from.height, 260);
  const startX = from.left + from.width / 2 - size / 2;
  const startY = from.top + from.height / 2 - size / 2;
  const endX = to.left + to.width / 2 - size / 2;
  const endY = to.top + to.height / 2 - size / 2;
  const endScale = Math.max(to.width / size, 0.08) * 0.6;
  // Lift the midpoint above both ends so the path arcs instead of sliding.
  const midX = startX + (endX - startX) * 0.55;
  // ...but keep the (55%-scaled, centre-origin) ghost on screen at the top of the arc.
  const midY = Math.max(
    12 - (size * 0.45) / 2,
    Math.min(startY, endY) - Math.min(160, Math.abs(endX - startX) * 0.35 + 60),
  );

  const ghost = document.createElement("img");
  ghost.src = img.currentSrc || img.src;
  ghost.alt = "";
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    left: "0px",
    top: "0px",
    width: `${size}px`,
    height: `${size}px`,
    objectFit: "cover",
    borderRadius: "18px",
    boxShadow: "0 18px 40px -12px rgba(28,27,24,.45)",
    zIndex: "70",
    pointerEvents: "none",
    willChange: "transform, opacity",
  });
  document.body.appendChild(ghost);

  const animation = ghost.animate(
    [
      { transform: `translate(${startX}px, ${startY}px) scale(1)`, opacity: 1, borderRadius: "18px", easing: "cubic-bezier(.3,.6,.4,1)" },
      { transform: `translate(${midX}px, ${midY}px) scale(.55)`, opacity: 0.95, borderRadius: "40%", offset: 0.5, easing: "cubic-bezier(.6,0,.8,.4)" },
      { transform: `translate(${endX}px, ${endY}px) scale(${endScale})`, opacity: 0.35, borderRadius: "50%" },
    ],
    { duration: 760, fill: "forwards" },
  );

  return new Promise((resolve) => {
    let landed = false;
    const done = () => {
      if (landed) return;
      landed = true;
      // Fade the ghost out over the icon; the icon's own hop (bumpKey) takes over.
      ghost.animate([{ opacity: 0.35 }, { opacity: 0 }], { duration: 140, fill: "forwards" });
      setTimeout(() => ghost.remove(), 160);
      resolve();
    };
    animation.finished.then(done, done);
    // Never hold the cart hostage to an animation (e.g. a throttled background tab).
    setTimeout(done, 1100);
  });
}
