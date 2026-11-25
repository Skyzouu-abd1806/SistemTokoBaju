import { LoginForm } from "@/components/LoginForm";

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#17110c] px-4 py-10">
      {/* Warm atmospheric gradient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            "radial-gradient(circle at 18% 12%, rgba(214, 182, 114, 0.72) 0%, rgba(168, 136, 78, 0.35) 26%, rgba(23, 17, 12, 0) 58%)",
            "radial-gradient(circle at 86% 92%, rgba(224, 118, 54, 0.8) 0%, rgba(173, 86, 40, 0.38) 28%, rgba(23, 17, 12, 0) 60%)",
            "radial-gradient(circle at 68% 28%, rgba(112, 74, 46, 0.45) 0%, rgba(23, 17, 12, 0) 52%)",
          ].join(", "),
        }}
      />

      <div className="relative z-10 flex w-full justify-center">
        <LoginForm />
      </div>
    </main>
  );
}
