import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FlowButton } from "@/components/ui/flow-button";

export default function StoreName() {
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState("");

  const handleContinue = () => {
    if (storeName.trim()) {
      // Store the name and navigate to color selection
      sessionStorage.setItem("storeName", storeName.trim().toLowerCase());
      navigate("/onboarding/color");
    }
  };

  const sanitizedStoreName = storeName
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return (
    <main
      className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#f2e9e4] px-6 text-[#22223b]"
      style={{ fontFamily: "'Sk-Modernist', sans-serif" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <h1 className="mb-2 text-center text-4xl lowercase tracking-wide text-[#4a4e69]">
          choose your store name
        </h1>

        <p className="mb-8 text-center text-sm lowercase tracking-wide text-[#9a8c98]">
          this will be your unique store url
        </p>

        <div className="mb-4">
          <input
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleContinue()}
            placeholder="enter store name"
            className="w-full border-2 border-[#c9ada7] bg-transparent px-4 py-3 text-center lowercase tracking-wide text-[#22223b] placeholder-[#9a8c98] outline-none transition-colors focus:border-[#4a4e69]"
            autoFocus
          />
        </div>

        {sanitizedStoreName && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 text-center text-sm lowercase tracking-wide text-[#9a8c98]"
          >
            traktrain.com/<span className="text-[#4a4e69]">{sanitizedStoreName}</span>
          </motion.div>
        )}

        <div className="flex justify-center">
          <FlowButton
            text="continue"
            onClick={handleContinue}
            disabled={!storeName.trim()}
          />
        </div>
      </motion.div>
    </main>
  );
}
