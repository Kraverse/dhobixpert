/** Prototype-aligned laundry-care orbit visual for the public homepage. */
import { motion, useReducedMotion } from "framer-motion";
import { Check, Shirt, Sparkles, Truck } from "lucide-react";
import { assetUrls } from "@/config/business";

const orbitLabels = [
  { label: "Doorstep pickup", icon: Truck, className: "left-0 top-[18%] sm:left-2" },
  { label: "Professional care", icon: Sparkles, className: "right-0 top-[42%] sm:right-1" },
  { label: "Fresh delivery", icon: Shirt, className: "bottom-[12%] left-[12%] sm:left-[14%]" },
];

export function HeroVisual() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[510px]" aria-label="DhobiXpert doorstep laundry pickup and delivery">
      <div aria-hidden="true" className="absolute inset-[8%] rounded-full border border-dashed border-[#084387]/25" />
      <div aria-hidden="true" className="absolute inset-[17%] rounded-full border border-[#F36B1D]/20" />
      <motion.div
        aria-hidden="true"
        className="absolute inset-[25%] rounded-full bg-[radial-gradient(circle,#FFE4D2_0%,#FFF4EC_58%,rgba(255,255,255,0)_72%)]"
        animate={reduceMotion ? {} : { scale: [1, 1.04, 1] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <svg aria-hidden="true" viewBox="0 0 500 500" className="absolute inset-0 h-full w-full">
        <circle cx="250" cy="250" r="190" fill="none" stroke="#084387" strokeOpacity=".18" strokeWidth="1.5" strokeDasharray="4 9" />
        <circle cx="250" cy="250" r="150" fill="none" stroke="#F36B1D" strokeOpacity=".28" strokeWidth="2" />
        <path d="M250 60 A190 190 0 0 1 425 175" fill="none" stroke="#F36B1D" strokeWidth="5" strokeLinecap="round" />
        <circle cx="425" cy="175" r="7" fill="#F36B1D" />
        <circle cx="105" cy="355" r="6" fill="#084387" />
      </svg>
      <motion.div
        className="absolute left-1/2 top-1/2 z-10 grid h-[43%] w-[43%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white bg-white/90 p-7 shadow-[0_24px_65px_rgba(8,67,135,.15)]"
        animate={reduceMotion ? {} : { y: [0, -7, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <img src={assetUrls.logo} alt="DhobiXpert" className="max-h-full max-w-full object-contain" />
      </motion.div>
      {orbitLabels.map(({ label, icon: Icon, className }, index) => (
        <motion.div
          key={label}
          className={`absolute z-20 inline-flex items-center gap-2 rounded-full border border-[#E8E1DA] bg-white px-3 py-2.5 text-[11px] font-extrabold text-[#172B45] shadow-[0_12px_28px_rgba(23,43,69,.09)] sm:px-4 sm:text-xs ${className}`}
          initial={false}
          animate={reduceMotion ? {} : { y: [0, index % 2 ? 6 : -6, 0] }}
          transition={{ duration: 4.5 + index * .6, repeat: Infinity, ease: "easeInOut", delay: index * .25 }}
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#FFF1E8] text-[#F36B1D]"><Icon className="h-3.5 w-3.5" /></span>
          {label}
          <Check className="h-3.5 w-3.5 text-[#0B8A62]" />
        </motion.div>
      ))}
    </div>
  );
}
