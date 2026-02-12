import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FlowButton } from "@/components/ui/flow-button";

const colorOptions = [
  { name: "warm beige", value: "#f2e9e4" },
  { name: "soft rose", value: "#f4e4e8" },
  { name: "soft sky", value: "#e4e9f4" },
  { name: "soft sage", value: "#e8f4e4" },
];

export default function ColorPicker() {
  const navigate = useNavigate();
  const [selectedColor, setSelectedColor] = useState(colorOptions[0].value);

  const handleContinue = () => {
    const storeName = sessionStorage.getItem("storeName");
    if (storeName) {
      sessionStorage.setItem("storeColor", selectedColor);
      navigate("/onboarding/loading");
    }
  };

  return (
    <main
      className="relative flex min-h-screen w-full flex-col items-center justify-center px-6 text-[#22223b] transition-colors duration-500"
      style={{
        fontFamily: "'Sk-Modernist', sans-serif",
        backgroundColor: selectedColor,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <p className="mb-8 text-center text-sm lowercase tracking-wide text-[#9a8c98]">
          choose a background color for your store
        </p>

        <div className="mb-8 grid grid-cols-2 gap-4">
          {colorOptions.map((color) => (
            <button
              key={color.value}
              onClick={() => setSelectedColor(color.value)}
              className={`group relative overflow-hidden border-2 p-6 transition-all ${
                selectedColor === color.value
                  ? "border-[#4a4e69] shadow-lg"
                  : "border-[#c9ada7] hover:border-[#4a4e69]"
              }`}
              style={{ backgroundColor: color.value }}
            >
              <div className="flex flex-col items-center gap-2">
                <div
                  className="h-16 w-16 border-2 border-[#4a4e69] transition-transform group-hover:scale-110"
                  style={{ backgroundColor: color.value }}
                />
                <span className="text-sm lowercase tracking-wide text-[#4a4e69]">
                  {color.name}
                </span>
              </div>
              {selectedColor === color.value && (
                <motion.div
                  layoutId="selected"
                  className="absolute right-2 top-2 h-6 w-6 bg-[#4a4e69] flex items-center justify-center"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <span className="text-xs text-[#f2e9e4]">✓</span>
                </motion.div>
              )}
            </button>
          ))}
        </div>

        <div className="flex justify-center">
          <FlowButton
            text="continue"
            onClick={handleContinue}
          />
        </div>
      </motion.div>
    </main>
  );
}
