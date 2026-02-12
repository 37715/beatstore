import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Support() {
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

        <h1 className="mb-8 text-4xl lowercase tracking-tight">support</h1>

        <div className="space-y-8">
          <section>
            <h2 className="mb-4 text-lg lowercase" style={{ color: "#4a4e69" }}>get help</h2>
            <div className="space-y-3 text-sm lowercase" style={{ color: "#9a8c98" }}>
              <p>need assistance? we're here to help.</p>
              <p>email us at: support@traktrain.com</p>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg lowercase" style={{ color: "#4a4e69" }}>faq</h2>
            <div className="space-y-4 text-sm lowercase" style={{ color: "#9a8c98" }}>
              <div>
                <p className="font-semibold" style={{ color: "#4a4e69" }}>how do i upload beats?</p>
                <p>click the "upload" button in the navigation bar and follow the steps.</p>
              </div>
              <div>
                <p className="font-semibold" style={{ color: "#4a4e69" }}>how do i change my store color?</p>
                <p>go to your profile settings and select "edit profile" to customize your store.</p>
              </div>
              <div>
                <p className="font-semibold" style={{ color: "#4a4e69" }}>how do payments work?</p>
                <p>payment processing and payout information coming soon.</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </motion.main>
  );
}
