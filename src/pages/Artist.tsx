import { Link } from "react-router-dom";

export default function Artist() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#4a4e69]" style={{ fontFamily: "'Sk-Modernist', sans-serif" }}>
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="mb-8 text-5xl font-normal lowercase text-[#f2e9e4]">
          artist home page
        </h1>
        <p className="mb-8 text-2xl lowercase text-[#c9ada7]">
          placeholder for artist marketplace
        </p>
        <Link
          to="/"
          className="inline-block lowercase text-[#c9ada7] transition-colors hover:text-[#f2e9e4]"
        >
          back
        </Link>
      </div>
    </div>
  );
}
