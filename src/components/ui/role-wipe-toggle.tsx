"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { flushSync } from "react-dom";
import { Music, Mic } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type RoleWipeToggleProps = {
  className?: string;
  direction?: "left" | "right";
  role: "producer" | "artist";
};

export const RoleWipeToggle = ({
  className,
  direction = "left",
  role,
}: RoleWipeToggleProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isProducer, setIsProducer] = useState(() =>
    role === "producer"
  );

  useEffect(() => {
    setIsProducer(role === "producer");
  }, [role]);

  const onToggle = useCallback(async () => {
    if (!buttonRef.current) return;

    await document.startViewTransition(() => {
      flushSync(() => {
        const toggled = !isProducer;
        setIsProducer(toggled);
      });
    }).ready;

    if (direction === "left") {
      // Left-to-right: reveal from left edge towards right
      document.documentElement.animate(
        {
          clipPath: [
            "inset(0 100% 0 0)", // right side covered (100%), left open (0%)
            "inset(0 0 0 0)", // fully revealed
          ],
        },
        {
          duration: 700,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    } else if (direction === "right") {
      // Right-to-left: reveal from right edge towards left
      document.documentElement.animate(
        {
          clipPath: [
            "inset(0 0 0 100%)", // left side covered (100%), right open (0%)
            "inset(0 0 0 0)", // fully revealed
          ],
        },
        {
          duration: 700,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    }
  }, [isProducer, direction]);

  return (
    <button
      ref={buttonRef}
      onClick={onToggle}
      aria-label="Switch theme"
      className={cn(
        "flex items-center justify-center p-2 rounded-full outline-none focus:outline-none active:outline-none focus:ring-0 cursor-pointer",
        className,
      )}
      type="button"
    >
      <AnimatePresence mode="wait" initial={false}>
        {isProducer ? (
          <motion.span
            key="sun-icon"
            initial={{ opacity: 0, scale: 0.55, rotate: 25 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.33 }}
            className="text-white"
          >
            <Music />
          </motion.span>
        ) : (
          <motion.span
            key="moon-icon"
            initial={{ opacity: 0, scale: 0.55, rotate: -25 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.33 }}
            className="text-black"
          >
            <Mic />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
};
