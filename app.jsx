/* global React, ReactDOM */
// App root — wires content, tweaks, accent palette, and smooth scroll.

const { useRef, useEffect } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/ {
  "layout": "lowerleft",
  "palette": ["#ff7a2f", "#6b9bff"],
  "videoFit": "cover",
  "density": 220,
  "blur": 64,
  "headScale": 1.0,
  "vignette": 0.62,
  "grain": true
} /*EDITMODE-END*/;

// fixed identity content (from résumé)
const CONTENT = {
  first: "SAHITHI KALUVAKOLANU",
  last: "",
  tagline: "Cloud Architect · Automation · Pipelines",
  role: "<b>AWS DevOps Engineer</b> & <b>LogicMonitor SME</b> —<br>Associate Consultant at Infosys. Five years architecting scalable, automated, secure cloud infrastructure across AWS at <b>Infosys</b> & <b>TCS</b>.",
  email: "sahithi1061@gmail.com",
  phone: "+91 9963592412",
  linkedin: "linkedin.com/in/sahithi-kaluvakolanu",
  location: "Hyderabad, India",
};

const PALETTES = [
  ["#ff7a2f", "#6b9bff"], // warm orange + soft blue (briefed)
  ["#ffb347", "#ffd27a"], // amber / gold
  ["#37d6c0", "#6be0ff"], // cinematic teal
];

function App() {
  const [tw, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const workRef = useRef(null);

  // push accent + atmosphere vars to :root
  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty("--warm", tw.palette[0]);
    r.setProperty("--cool", tw.palette[1]);
    r.setProperty("--warm-soft", mix(tw.palette[0], "#ffffff", 0.42));
    r.setProperty("--video-fit", tw.videoFit);
    r.setProperty("--blur", tw.blur + "px");
    r.setProperty("--vignette", String(tw.vignette));
    r.setProperty("--grain", tw.grain ? "0.06" : "0");
    r.setProperty("--head-scale", String(tw.headScale));
  }, [tw]);

  const scrollNext = () => {
    const el = workRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const t = { ...CONTENT, ...tw };

  return React.createElement(
    React.Fragment, null,
    React.createElement(
      "div", { className: "scroll-root", id: "top" },
      React.createElement(window.VideoIntro, { t, onScrollNext: scrollNext }),
      React.createElement(window.Portfolio, { t, innerRef: workRef })
    ),

    React.createElement(
      TweaksPanel, null,
      React.createElement(TweakSection, { label: "Layout" }),
      React.createElement(TweakRadio, {
        label: "Composition", value: tw.layout,
        options: ["lowerleft", "centered", "split"],
        onChange: (v) => setTweak("layout", v),
      }),
      React.createElement(TweakSelect, {
        label: "Video fit", value: tw.videoFit,
        options: ["cover", "contain"],
        onChange: (v) => setTweak("videoFit", v),
      }),
      React.createElement(TweakSlider, {
        label: "Headline size", value: tw.headScale, min: 0.7, max: 1.3, step: 0.05,
        onChange: (v) => setTweak("headScale", v),
      }),

      React.createElement(TweakSection, { label: "Cinematic light" }),
      React.createElement(TweakColor, {
        label: "Accent palette", value: tw.palette, options: PALETTES,
        onChange: (v) => setTweak("palette", v),
      }),
      React.createElement(TweakSlider, {
        label: "Particle density", value: tw.density, min: 60, max: 420, step: 20,
        onChange: (v) => setTweak("density", v),
      }),
      React.createElement(TweakSlider, {
        label: "Ambient blur", value: tw.blur, min: 20, max: 110, step: 2, unit: "px",
        onChange: (v) => setTweak("blur", v),
      }),
      React.createElement(TweakSlider, {
        label: "Vignette", value: tw.vignette, min: 0, max: 0.9, step: 0.05,
        onChange: (v) => setTweak("vignette", v),
      }),
      React.createElement(TweakToggle, {
        label: "Film grain", value: tw.grain,
        onChange: (v) => setTweak("grain", v),
      })
    )
  );
}

// small hex mixer for --warm-soft
function mix(a, b, amt) {
  const pa = parseInt(a.replace("#", ""), 16);
  const pb = parseInt(b.replace("#", ""), 16);
  const ar = (pa >> 16) & 255, ag = (pa >> 8) & 255, ab = pa & 255;
  const br = (pb >> 16) & 255, bg = (pb >> 8) & 255, bb = pb & 255;
  const r = Math.round(ar + (br - ar) * amt);
  const g = Math.round(ag + (bg - ag) * amt);
  const bl = Math.round(ab + (bb - ab) * amt);
  return "#" + [r, g, bl].map((x) => x.toString(16).padStart(2, "0")).join("");
}

const root = document.getElementById("root");
if (root) {
  ReactDOM.createRoot(root).render(React.createElement(App));
}
