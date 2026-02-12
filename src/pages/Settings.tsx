import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Settings() {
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

        <h1 className="mb-8 text-4xl lowercase tracking-tight">settings</h1>

        <div className="space-y-8">
          <section>
            <h2 className="mb-4 text-lg lowercase" style={{ color: "#4a4e69" }}>account</h2>
            <div className="space-y-3">
              <div className="text-sm lowercase" style={{ color: "#9a8c98" }}>
                <p>email: producer@traktrain.com</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg lowercase" style={{ color: "#4a4e69" }}>notifications</h2>
            <div className="space-y-3">
              <div className="text-sm lowercase" style={{ color: "#9a8c98" }}>
                <p>notification preferences coming soon</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg lowercase" style={{ color: "#4a4e69" }}>privacy</h2>
            <div className="space-y-3">
              <div className="text-sm lowercase" style={{ color: "#9a8c98" }}>
                <p>privacy settings coming soon</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </motion.main>
  );
}
