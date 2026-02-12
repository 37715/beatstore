import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Producer from "./pages/Producer";
import Artist from "./pages/Artist";
import StoreName from "./pages/onboarding/StoreName";
import ColorPicker from "./pages/onboarding/ColorPicker";
import Loading from "./pages/onboarding/Loading";
import About from "./pages/About";
import Settings from "./pages/Settings";
import Support from "./pages/Support";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/onboarding/store-name" element={<StoreName />} />
        <Route path="/onboarding/color" element={<ColorPicker />} />
        <Route path="/onboarding/loading" element={<Loading />} />
        <Route path="/producer/:storeName" element={<Producer />} />
        <Route path="/artist" element={<Artist />} />
        <Route path="/about" element={<About />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/support" element={<Support />} />
      </Routes>
    </Router>
  );
}

export default App;
