import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AudioWaveform, Mic2 } from "lucide-react";
import { motion, useAnimate } from "framer-motion";

const getViewTransition = () => {
  if (typeof document === "undefined") return null;
  const start = (document as any).startViewTransition;
  return typeof start === "function" ? start.bind(document) : null;
};

const iconVariants = {
  initial: { scale: 1, rotate: 0, opacity: 0.45 },
  hover: {
    scale: 1.28,
    rotate: 4,
    opacity: 1,
    transition: { duration: 0.18, ease: "easeOut" },
  },
};

const swoopVariants = {
  visible: {
    y: 0,
    opacity: 1,
    rotate: 0,
    scale: 1,
  },
  exit: {
    y: "150vh",
    opacity: 0,
    rotate: 8,
    scale: 0.8,
  },
};

const transitionTiming = {
  duration: 720,
  easing: "cubic-bezier(0.65, 0.05, 0.36, 1)",
  fill: "both" as const,
};

export default function Home() {
  const navigate = useNavigate();
  const [isSwooping, setIsSwooping] = useState(false);

  const handleNavigate = useCallback(
    (path: string, direction: "left" | "right") => async () => {
      // Start the swoop animation
      setIsSwooping(true);

      // Wait for the swoop animation to complete (traktrain text: 600ms delay + 1000ms animation + 50ms buffer)
      await new Promise((resolve) => setTimeout(resolve, 1650));

      const startTransition = getViewTransition();

      if (!startTransition) {
        navigate(path);
        return;
      }

      const transition = startTransition(() => navigate(path));

      if (!transition) {
        navigate(path);
        return;
      }

      await transition.ready;

      const entering =
        direction === "left"
          ? { transform: ["translateX(100%)", "translateX(0%)"] }
          : { transform: ["translateX(-100%)", "translateX(0%)"] };

      const exiting =
        direction === "left"
          ? { transform: ["translateX(0%)", "translateX(-100%)"] }
          : { transform: ["translateX(0%)", "translateX(100%)"] };

      document.documentElement.animate(entering, {
        ...transitionTiming,
        pseudoElement: "::view-transition-new(root)",
      });

      document.documentElement.animate(exiting, {
        ...transitionTiming,
        pseudoElement: "::view-transition-old(root)",
      });
    },
    [navigate],
  );

  return (
    <main
      className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#f2e9e4] text-[#22223b] overflow-hidden"
      style={{ fontFamily: "'Sk-Modernist', sans-serif" }}
    >
      <motion.p
        initial={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
        animate={
          isSwooping
            ? { y: "150vh", opacity: 0, rotate: 8, scale: 0.8 }
            : { y: 0, opacity: 1, rotate: 0, scale: 1 }
        }
        transition={{
          duration: 1.0,
          ease: [0.7, 0, 0.9, 0.2],
          delay: 0.6,
        }}
        className="absolute top-12 text-6xl lowercase tracking-[0.04em] text-[#4a4e69] md:text-7xl"
      >
        traktrain
      </motion.p>

      <div className="flex flex-col items-center gap-8 text-[#4a4e69]">
        <motion.button
          initial={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
          animate={
            isSwooping
              ? { y: "150vh", opacity: 0, rotate: 8, scale: 0.8 }
              : { y: 0, opacity: 1, rotate: 0, scale: 1 }
          }
          transition={{
            duration: 1.0,
            ease: [0.7, 0, 0.9, 0.2],
            delay: 0.15,
          }}
          onClick={handleNavigate("/onboarding/store-name", "left")}
          className="group flex cursor-pointer flex-col items-center gap-3 text-sm lowercase transition-colors duration-200 hover:text-[#22223b]"
          type="button"
        >
          <motion.span
            variants={iconVariants}
            initial="initial"
            whileHover="hover"
            className="transition-colors duration-200 group-hover:text-[#22223b]"
          >
            <AudioWaveform className="h-8 w-8" />
          </motion.span>
          <span className="tracking-wide">i make beats</span>
        </motion.button>

        <motion.button
          initial={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
          animate={
            isSwooping
              ? { y: "150vh", opacity: 0, rotate: 8, scale: 0.8 }
              : { y: 0, opacity: 1, rotate: 0, scale: 1 }
          }
          transition={{
            duration: 1.0,
            ease: [0.7, 0, 0.9, 0.2],
            delay: 0,
          }}
          onClick={handleNavigate("/artist", "right")}
          className="group flex cursor-pointer flex-col items-center gap-3 text-sm lowercase transition-colors duration-200 hover:text-[#22223b]"
          type="button"
        >
          <motion.span
            variants={iconVariants}
            initial="initial"
            whileHover="hover"
            className="transition-colors duration-200 group-hover:text-[#22223b]"
          >
            <Mic2 className="h-8 w-8" />
          </motion.span>
          <span className="tracking-wide">i need beats</span>
        </motion.button>
      </div>
    </main>
  );
}
