import { motion, useReducedMotion } from "framer-motion";

export default function LandingHero({ onBrowse, onTryAI }) {
  const prefersReduced = useReducedMotion();
  const hoverScale = prefersReduced ? 1 : 1.05;
  const slide = prefersReduced ? 0 : -28;

  const slideFadeLeft = {
    hidden: { opacity: 0, x: slide },
    show: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: 0.08 * i,
        duration: 0.55,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start justify-between px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10 md:px-12 lg:flex-row lg:px-20 lg:pt-16">

      {/* LEFT SIDE */}
      <motion.div
        className="flex w-full max-w-xl flex-col items-start self-start space-y-7 text-left lg:w-1/2 lg:mr-auto"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: { staggerChildren: 0.05, delayChildren: 0.05 },
          },
        }}
      >

        {/* AI BADGE */}
        <motion.div variants={slideFadeLeft} custom={0}>
          <div className="inline-flex max-w-full cursor-default items-center rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.03] hover:border-white/35 hover:bg-white/10 hover:shadow-[0_0_28px_rgba(168,85,247,0.45)] sm:px-5 sm:text-[11px] sm:tracking-[0.18em]">
            🤖 AI POWERED RECOMMENDATIONS
          </div>
        </motion.div>

        {/* HEADING — upper two lines smaller; “Mood” ~step larger + hover polish */}
        <motion.h1
          variants={slideFadeLeft}
          custom={1}
          className="group/hero w-full max-w-3xl cursor-default text-left align-top tracking-[-0.03em]"
        >
          <span className="block w-full text-left text-[clamp(1.85rem,8vw,2.5rem)] font-extrabold leading-[1.08] text-white transition-[transform,text-shadow,letter-spacing] duration-300 ease-out group-hover/hero:translate-x-1 group-hover/hero:tracking-[-0.04em] group-hover/hero:drop-shadow-[0_0_22px_rgba(255,255,255,0.14)] motion-reduce:transition-none motion-reduce:group-hover/hero:translate-x-0 sm:text-5xl lg:text-6xl">
            Discover Movies
          </span>
          <span className="block w-full text-left text-[clamp(1.85rem,8vw,2.5rem)] font-extrabold leading-[1.08] text-white transition-[transform,text-shadow,letter-spacing] duration-300 ease-out group-hover/hero:translate-x-1 group-hover/hero:tracking-[-0.04em] group-hover/hero:drop-shadow-[0_0_22px_rgba(255,255,255,0.14)] motion-reduce:transition-none motion-reduce:group-hover/hero:translate-x-0 sm:text-5xl lg:text-6xl">
            Based on Your
          </span>

          <span className="mt-1.5 flex w-full flex-wrap items-end justify-start gap-x-2 sm:gap-x-3 text-left">
            <span className="bg-[length:220%_100%] bg-[position:0%_50%] bg-gradient-to-r from-[#5DAEFF] via-[#A855F7] to-[#F472B6] bg-clip-text text-[clamp(2.25rem,10vw,3rem)] font-extrabold leading-[0.98] text-transparent transition-[background-position,transform] duration-700 ease-out drop-shadow-[0_0_28px_rgba(168,85,247,0.4)] group-hover/hero:bg-[position:100%_50%] group-hover/hero:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover/hero:scale-100 sm:text-6xl lg:text-8xl">
              Mood
            </span>
            <span
              className="inline-flex origin-bottom-left pb-1 text-5xl leading-none text-purple-300 transition-transform duration-500 ease-out drop-shadow-[0_0_18px_rgba(168,85,247,0.75)] group-hover/hero:-translate-y-1 group-hover/hero:rotate-12 group-hover/hero:scale-110 group-hover/hero:drop-shadow-[0_0_28px_rgba(192,132,252,0.95)] motion-reduce:transition-none motion-reduce:group-hover/hero:translate-y-0 motion-reduce:group-hover/hero:rotate-0 motion-reduce:group-hover/hero:scale-100 sm:text-6xl lg:text-7xl"
              aria-hidden
            >
              ✨
            </span>
          </span>
        </motion.h1>

        {/* SUBTEXT */}
        <motion.p
          variants={slideFadeLeft}
          custom={2}
          className="max-w-md text-left text-gray-400 text-base md:text-lg leading-relaxed"
        >
          AI-powered movie recommendations that understand you.
        </motion.p>

        {/* BUTTONS */}
        <motion.div
          variants={fadeUp}
          className="flex flex-col sm:flex-row items-start gap-4 pt-2 w-full sm:w-auto"
        >
          {/* AI BUTTON */}
          <motion.button
            onClick={onTryAI}
            whileHover={{ scale: hoverScale }}
            whileTap={{ scale: 0.97 }}
            className="flex min-h-[50px] w-full sm:w-auto items-center justify-center rounded-full px-7 py-3 text-base font-semibold text-white 
            bg-gradient-to-r from-[#9333EA] via-[#A855F7] to-[#22D3EE] 
            shadow-[0_0_35px_rgba(168,85,247,0.6)] 
            transition-all duration-300"
          >
            ✨ Try AI Mode
          </motion.button>

          {/* BASIC BUTTON */}
          <motion.button
            onClick={onBrowse}
            whileHover={{ scale: hoverScale }}
            whileTap={{ scale: 0.97 }}
            className="flex min-h-[50px] w-full sm:w-auto items-center justify-center rounded-full border border-cyan-400/60 px-7 py-3 text-base font-semibold text-white 
            hover:border-cyan-300 hover:shadow-[0_0_25px_rgba(34,211,238,0.4)] 
            transition-all duration-300"
          >
            ▶ Basic Mode
          </motion.button>
        </motion.div>

      </motion.div>

      {/* RIGHT SIDE (SPACE / FUTURE SLIDER) */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center">
        {/* You will add astronaut + movie slider here */}
      </div>

    </div>
  );
}