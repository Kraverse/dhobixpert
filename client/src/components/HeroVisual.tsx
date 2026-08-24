/** Aqueous Atelier: a static textile-machine composition with a lazy, replaceable Spline layer. */
import { lazy, Suspense, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { assetUrls } from "@/config/business";

const SplineScene = lazy(() =>
  import("@splinetool/react-spline").then((module) => ({ default: module.default })),
);

// Set this to the supplied .splinecode URL when the production scene is ready.
const SPLINE_SCENE_URL: string | undefined = undefined;

export function HeroVisual() {
  const reduceMotion = useReducedMotion();
  const [canUse3d, setCanUse3d] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const update = () => setCanUse3d(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[680px]" aria-label="DhobyExpert laundry care visual">
      <motion.div
        aria-hidden="true"
        className="absolute left-[7%] top-[12%] h-44 w-44 rounded-full border border-[#1D67E8]/20 bg-[#BFE7F1]/35 blur-[1px]"
        animate={reduceMotion ? {} : { y: [0, -11, 0], x: [0, 5, 0] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute bottom-[6%] right-[2%] h-24 w-24 rounded-full border border-[#1D67E8]/25 bg-white/70 shadow-[0_20px_55px_rgba(38,107,155,0.14)]"
        animate={reduceMotion ? {} : { y: [0, 10, 0] }}
        transition={{ duration: 6.4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      />
      <div className="relative overflow-hidden rounded-[2.2rem_2.2rem_7rem_2.2rem] border border-white/85 bg-[#D7EDF3] p-3 shadow-[0_40px_80px_rgba(19,61,91,0.16)] sm:p-5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(255,255,255,0.9),transparent_34%),linear-gradient(150deg,rgba(255,255,255,0.18),transparent_55%)]" />
        {SPLINE_SCENE_URL && canUse3d ? (
          <Suspense fallback={<HeroImage />}>
            <SplineScene scene={SPLINE_SCENE_URL} className="relative h-[430px] w-full sm:h-[530px]" />
          </Suspense>
        ) : (
          <HeroImage />
        )}
        <div className="absolute bottom-7 left-7 flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3.5 py-2 text-[11px] font-semibold tracking-[0.1em] text-[#102B46] backdrop-blur-sm sm:bottom-9 sm:left-9">
          <Sparkles className="h-3.5 w-3.5 text-[#1D67E8]" />
          CARE, IN MOTION
        </div>
      </div>
      <p className="mt-3 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#688299]">
        Static fallback active until the 3D scene is supplied
      </p>
    </div>
  );
}

function HeroImage() {
  return (
    <img
      src={assetUrls.hero}
      alt="Futuristic DhobyExpert laundry care machine with freshly folded fabric"
      className="relative h-[430px] w-full rounded-[1.65rem_1.65rem_6.25rem_1.65rem] object-cover object-[70%_center] sm:h-[530px]"
    />
  );
}
