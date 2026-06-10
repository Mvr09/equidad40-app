import { useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";

type Props = {
    onLogin: () => void;
};

const VALID_USER = "elena martín";
const VALID_PASS = "médico1234";

export function LoginScreen({ onLogin }: Props) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        // Simulated async — 600ms "loading"
        setTimeout(() => {
            const userMatch = username.trim().toLowerCase() === VALID_USER;
            const passMatch = password === VALID_PASS;
            if (userMatch && passMatch) {
                onLogin();
            } else {
                setError("Usuario o contraseña incorrectos. Inténtalo de nuevo.");
                setLoading(false);
            }
        }, 600);
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f5f2ee] via-[#fafaf8] to-[#f0f5f2] p-4">
            {/* Símbolo médico de fondo */}
            <span
                aria-hidden="true"
                className="pointer-events-none fixed right-[-4vw] top-1/2 -translate-y-1/2 select-none text-[480px] leading-none text-[#1f2b29] opacity-[0.025]"
                style={{ fontFamily: "Georgia, serif", zIndex: 0 }}
            >⚕</span>

            <div className="relative z-10 w-full max-w-md animate-fade-slide">
                {/* Card */}
                <div className="rounded-[32px] border border-[rgba(59,71,67,0.14)] bg-[rgba(255,253,248,0.97)] p-8 shadow-[0_28px_80px_rgba(28,39,36,0.18)]">

                    {/* Logo producto */}
                    <div className="mb-8 text-center">
                        <img
                            src="/doctors-care-logo.svg"
                            alt="Doctor's Care"
                            className="mx-auto h-12 w-auto"
                            style={{ color: "#16352f" }}
                        />
                        <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-[#5e6b68]">
                            Plataforma clínica de equidad
                        </p>
                    </div>

                    {/* Divider */}
                    <div className="mb-6 h-px bg-[rgba(59,71,67,0.10)]" />

                    <form onSubmit={handleSubmit} className="grid gap-5">
                        {/* Username */}
                        <div>
                            <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#5e6b68]">
                                Usuario
                            </label>
                            <input
                                type="text"
                                autoComplete="username"
                                placeholder="Nombre de usuario"
                                value={username}
                                onChange={(e) => { setUsername(e.target.value); setError(""); }}
                                className="w-full rounded-[16px] border border-[rgba(59,71,67,0.16)] bg-white px-4 py-3 text-sm outline-none placeholder:text-[#9eaaa7] focus:border-[#16352f] focus:ring-2 focus:ring-[#16352f]/10 transition"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[#5e6b68]">
                                Contraseña
                            </label>
                            <div className="relative">
                                <input
                                    type={showPass ? "text" : "password"}
                                    autoComplete="current-password"
                                    placeholder="Contraseña"
                                    value={password}
                                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                                    className="w-full rounded-[16px] border border-[rgba(59,71,67,0.16)] bg-white px-4 py-3 pr-12 text-sm outline-none placeholder:text-[#9eaaa7] focus:border-[#16352f] focus:ring-2 focus:ring-[#16352f]/10 transition"
                                />
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => setShowPass((v) => !v)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9eaaa7] transition hover:text-[#5e6b68]"
                                >
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="rounded-[14px] bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading || !username || !password}
                            className="flex items-center justify-center gap-2 rounded-[16px] bg-[#16352f] px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(22,53,47,0.35)] active:scale-[0.98] disabled:opacity-50 disabled:translate-y-0"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                    </svg>
                                    Entrando…
                                </span>
                            ) : (
                                <>
                                    <LogIn size={16} />
                                    Iniciar sesión
                                </>
                            )}
                        </button>
                    </form>

                    {/* Hint para demo */}
                    <p className="mt-6 text-center text-[11px] text-[#9eaaa7]">
                        Entorno de demostración · Datos sintéticos
                    </p>
                </div>

            </div>
        </div>
    );
}
