/* global React, gsap */
// VideoIntro — fullscreen cinematic video hero.
// Layers: ambient blurred video -> sharp foreground video -> gradient grades
// -> CinematicLayer (Three.js bokeh) -> animated content -> glass controls.

const { useRef, useEffect, useState, useCallback } = React;

const VIDEO_SRC = "uploads/Use_the_uploaded_image_as_the.mp4";

// --- inline icons ---
const Icon = {
  play: "M8 5v14l11-7z",
  pause: "M6 5h4v14H6zM14 5h4v14h-4z",
};
function Svg({ d, stroke }) {
  return React.createElement(
    "svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
    React.createElement("path", {
      d,
      fill: stroke ? "none" : "currentColor",
      stroke: stroke ? "currentColor" : "none",
      strokeWidth: stroke ? 1.7 : 0,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    })
  );
}
// speaker icons need multiple paths -> build separately
function SpeakerOn() {
  return React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
    React.createElement("path", { d: "M4 9v6h4l5 4V5L8 9H4z", fill: "currentColor" }),
    React.createElement("path", { d: "M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" })
  );
}
function SpeakerOff() {
  return React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
    React.createElement("path", { d: "M4 9v6h4l5 4V5L8 9H4z", fill: "currentColor" }),
    React.createElement("path", { d: "M17 9.5l4 5M21 9.5l-4 5", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" })
  );
}

function VideoIntro({ t, onScrollNext }) {
  const fgRef = useRef(null);
  const ambRef = useRef(null);
  const rootRef = useRef(null);

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [hintHidden, setHintHidden] = useState(false);

  // keep ambient layer in sync with foreground
  const syncAmbient = useCallback(() => {
    const fg = fgRef.current, amb = ambRef.current;
    if (fg && amb && Math.abs(fg.currentTime - amb.currentTime) > 0.18) {
      amb.currentTime = fg.currentTime;
    }
  }, []);

  useEffect(() => {
    const fg = fgRef.current, amb = ambRef.current;
    if (!fg) return;
    fg.muted = true; amb && (amb.muted = true);
    const tryPlay = () => { fg.play().catch(() => {}); amb && amb.play().catch(() => {}); };
    tryPlay();
    const id = setInterval(syncAmbient, 2000);
    return () => clearInterval(id);
  }, [syncAmbient]);

  // auto-hide the sound hint
  useEffect(() => {
    const id = setTimeout(() => setHintHidden(true), 6500);
    return () => clearTimeout(id);
  }, []);

  const togglePlay = () => {
    const fg = fgRef.current, amb = ambRef.current;
    if (!fg) return;
    if (fg.paused) { fg.play().catch(() => {}); amb && amb.play().catch(() => {}); setPlaying(true); }
    else { fg.pause(); amb && amb.pause(); setPlaying(false); }
  };

  const toggleMute = () => {
    const fg = fgRef.current;
    if (!fg) return;
    const next = !fg.muted;
    fg.muted = next;
    if (!next) fg.play().catch(() => {});
    setMuted(next);
    setHintHidden(true);
  };

  const enableSound = () => {
    const fg = fgRef.current;
    if (!fg) return;
    fg.muted = false;
    fg.play().catch(() => {});
    setMuted(false);
    setHintHidden(true);
  };

  // GSAP entrance
  useEffect(() => {
    if (!window.gsap) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      gsap.set(".anim", { opacity: 0 });
      if (reduce) { gsap.set(".anim", { opacity: 1, y: 0 }); return; }
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(".hero__video", { scale: 1.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.8, ease: "power2.out" }, 0)
        .fromTo(".hero__ambient", { opacity: 0 }, { opacity: 0.95, duration: 2.0 }, 0)
        .to(".anim-tag", { opacity: 1, y: 0, duration: 1.0 }, 0.5)
        .to(".anim-l1", { opacity: 1, y: 0, duration: 1.2 }, 0.7)
        .to(".anim-l2", { opacity: 1, y: 0, duration: 1.2 }, 0.86)
        .to(".anim-role", { opacity: 1, y: 0, duration: 1.0 }, 1.1)
        .to(".anim-contact", { opacity: 1, y: 0, duration: 1.0 }, 1.28)
        .to(".controls", { opacity: 1, y: 0, duration: 0.9 }, 1.0)
        .to(".scroll-ind", { opacity: 1, y: 0, duration: 0.9 }, 1.5)
        .to(".sound-hint", { opacity: 1, x: 0, duration: 0.8 }, 1.4);
      gsap.set([".anim-tag", ".anim-l1", ".anim-l2", ".anim-role", ".anim-contact"], { y: 26 });
      gsap.set(".controls", { y: -14 });
      gsap.set(".scroll-ind", { y: 14 });
      gsap.set(".sound-hint", { x: 14 });
      // safety: if rAF never fired (tab loaded in background), force final state
      window.__heroFallback = setTimeout(() => { if (tl.progress() < 1) tl.progress(1); }, 3200);
    }, rootRef);
    return () => { clearTimeout(window.__heroFallback); ctx.revert(); };
  }, []);

  const layout = t.layout || "lowerleft";

  return React.createElement(
    "section",
    { className: "hero", "data-layout": layout, "data-screen-label": "Hero", ref: rootRef },

    React.createElement("video", {
      className: "hero__ambient", ref: ambRef, src: VIDEO_SRC,
      autoPlay: true, loop: true, muted: true, playsInline: true, "aria-hidden": "true",
      preload: "auto", controls: false,
    }),
    React.createElement("video", {
      className: "hero__video", ref: fgRef, src: VIDEO_SRC,
      autoPlay: true, loop: true, muted: true, playsInline: true, preload: "auto", controls: false,
    }),

    React.createElement("div", { className: "hero__grade hero__grade--top" }),
    React.createElement("div", { className: "hero__grade hero__grade--bottom" }),
    layout !== "centered" && React.createElement("div", { className: "hero__grade hero__grade--side" }),
    React.createElement("div", { className: "hero__grade hero__grade--light" }),

    React.createElement(window.CinematicLayer, {
      warm: t.palette[0], cool: t.palette[1], count: t.density,
      key: t.palette.join() + t.density,
    }),

    React.createElement("div", { className: "hero__vignette" }),
    t.grain && React.createElement("div", { className: "hero__grain" }),

    // ---- content ----
    React.createElement(
      "div", { className: "hero__content" },
      React.createElement(
        "div", { className: "stack" },
        React.createElement(
          "h1", { className: "name" },
          React.createElement("span", { className: "ln ln--1 anim anim-l1" },
            React.createElement("span", { className: "accent" }, t.first)),
          t.last && React.createElement("span", { className: "ln ln--2 anim anim-l2" }, t.last)
        ),
        React.createElement("p", { className: "tagline anim anim-tag" }, t.tagline),
        React.createElement("p", { className: "role anim anim-role",
          dangerouslySetInnerHTML: { __html: t.role } }),

        layout !== "split" && React.createElement(
          "div", { className: "contact anim anim-contact" },
          React.createElement("a", { href: "mailto:" + t.email },
            React.createElement("span", { className: "dot" }), t.email),
          React.createElement("a", { href: "tel:" + t.phone.replace(/\s/g, "") }, t.phone),
          React.createElement("a", { href: "https://" + t.linkedin, target: "_blank", rel: "noopener" }, t.linkedin),
          React.createElement("span", null, t.location)
        )
      ),

      // split-layout meta column (right)
      layout === "split" && React.createElement(
        "div", { className: "meta-col",
          style: { position: "absolute", right: "clamp(28px,6vw,96px)", bottom: "clamp(28px,6vh,72px)", flexDirection: "column", gap: "12px", alignItems: "flex-end", textAlign: "right" } },
        React.createElement("a", { className: "contact", style: { display: "block" }, href: "mailto:" + t.email }, t.email),
        React.createElement("span", { className: "contact", style: { display: "block" } }, t.phone),
        React.createElement("a", { className: "contact", style: { display: "block" }, href: "https://" + t.linkedin, target: "_blank", rel: "noopener" }, t.linkedin),
        React.createElement("span", { className: "contact", style: { display: "block", color: "var(--faint)" } }, t.location)
      )
    ),

    // ---- controls ----
    React.createElement(
      "div", { className: "controls anim" },
      !hintHidden && React.createElement(
        "button", { className: "sound-hint anim" + (hintHidden ? " hide" : ""), onClick: enableSound, type: "button" },
        React.createElement("span", { className: "pulse" }),
        "Tap for sound"
      ),
      React.createElement("button", { className: "gbtn", onClick: togglePlay, type: "button", "aria-label": playing ? "Pause" : "Play" },
        React.createElement(Svg, { d: playing ? Icon.pause : Icon.play })),
      React.createElement("button", { className: "gbtn", onClick: toggleMute, type: "button", "aria-label": muted ? "Unmute" : "Mute" },
        muted ? React.createElement(SpeakerOff) : React.createElement(SpeakerOn))
    ),

    // ---- scroll indicator ----
    React.createElement(
      "button", { className: "scroll-ind anim", onClick: onScrollNext, type: "button", "aria-label": "Scroll to work" },
      React.createElement("span", { className: "scroll-ind__label" }, "Scroll"),
      React.createElement("span", { className: "scroll-ind__line" })
    )
  );
}

window.VideoIntro = VideoIntro;
