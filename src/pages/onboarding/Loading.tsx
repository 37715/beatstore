import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const buildSteps = [
  "creating your space...",
  "setting up profile...",
  "preparing your studio...",
  "finalizing details...",
];

export default function Loading() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [backgroundColor, setBackgroundColor] = useState("#f2e9e4");

  useEffect(() => {
    const storedColor = sessionStorage.getItem("storeColor");
    if (storedColor) {
      setBackgroundColor(storedColor);
    }
  }, []);

  useEffect(() => {
    // Progress through steps
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < buildSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 800);

    // Navigate to store after all steps
    const navigateTimer = setTimeout(() => {
      const storeName = sessionStorage.getItem("storeName");
      if (storeName) {
        navigate(`/producer/${storeName}`);
      }
    }, 3500);

    return () => {
      clearInterval(stepInterval);
      clearTimeout(navigateTimer);
    };
  }, [navigate]);

  return (
    <main
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden transition-colors duration-500"
      style={{
        fontFamily: "'Sk-Modernist', sans-serif",
        backgroundColor: backgroundColor,
      }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-8"
      >
        {/* Animated squares */}
        <div className="relative h-24 w-24">
          <motion.div
            className="absolute inset-0 border-2 border-[#4a4e69]"
            initial={{ scale: 0, rotate: 0 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
          <motion.div
            className="absolute inset-2 border-2 border-[#4a4e69]/60"
            initial={{ scale: 0, rotate: 0 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          />
          <motion.div
            className="absolute inset-4 bg-[#4a4e69]"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
          />
        </div>

        {/* Building text */}
        <div className="text-center">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="mb-4 text-2xl lowercase tracking-wide text-[#4a4e69]"
          >
            building your store
          </motion.h2>

          {/* Progress steps */}
          <div className="h-8">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="text-sm lowercase tracking-wide text-[#9a8c98]"
              >
                {buildSteps[currentStep]}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Progress bar */}
          <div className="mt-6 h-1 w-64 overflow-hidden bg-[#c9ada7]/30">
            <motion.div
              className="h-full bg-[#4a4e69]"
              initial={{ width: "0%" }}
              animate={{ width: `${((currentStep + 1) / buildSteps.length) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          </div>
        </div>
      </motion.div>
    </main>
  );
}
