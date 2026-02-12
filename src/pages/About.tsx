import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function About() {
  const navigate = useNavigate();

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="min-h-screen w-full bg-[#f2e9e4] text-[#1d1d2f]"
      style={{ fontFamily: "'Sk-Modernist', sans-serif" }}
    >
      <div className="mx-auto max-w-4xl px-6 py-16">
        <button
          onClick={() => navigate(-1)}
          className="mb-8 flex items-center gap-2 text-sm uppercase tracking-wide transition-opacity duration-200 hover:opacity-70"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>back</span>
        </button>

        <h1 className="mb-8 text-4xl lowercase tracking-tight">about us</h1>

        <div className="space-y-6 text-sm lowercase leading-relaxed" style={{ color: "#4a4e69" }}>
          <p>
            traktrain is a platform for music producers to showcase and sell their beats.
            we believe in empowering creators with the tools they need to build their own brand.
          </p>
          <p>
            our mission is to make music production accessible and profitable for everyone,
            from bedroom producers to industry professionals.
          </p>
        </div>
      </div>
    </motion.main>
  );
}
