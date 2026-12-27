import { useState, type FormEvent } from "react";
import { useForm } from "@inertiajs/react";
import StoreLayout from "@/layouts/StoreLayout";

interface ProductItem {
    id: number;
    name: string;
    selling_price: number;
}

interface GameData {
    id: number;
    slug: string;
    name: string;
    publisher: string;
    server_required: boolean;
    server_options: Record<string, string> | null;
    products: ProductItem[];
}

interface PaymentMethod {
    code: string;
    label: string;
    fee: number;
}

interface GameDetailProps {
    game: GameData;
    paymentMethods: PaymentMethod[];
}

export default function GameDetail({ game, paymentMethods }: GameDetailProps) {
    const [checking, setChecking] = useState(false);
    const [nickMessage, setNickMessage] = useState("");

    const { data, setData, post, processing, errors } = useForm({
        product_id: game.products[0]?.id ?? "",
        game_user_id: "",
        game_server_id: "",
        game_nickname: "",
        whatsapp_number: "",
        payment_method: paymentMethods[0]?.code ?? "qris",
        promo_code: "",
    });

    const selectedProduct = game.products.find(
        (p) => p.id === Number(data.product_id),
    );
    const selectedMethod = paymentMethods.find(
        (m) => m.code === data.payment_method,
    );
    const estimateTotal =
        (selectedProduct?.selling_price ?? 0) + (selectedMethod?.fee ?? 0);

    const handleCheckNickname = async (force = false) => {
        if (!data.game_user_id.trim()) return;
        if (!force && game.server_required && !data.game_server_id.trim()) {
            return;
        }

        setChecking(true);
        setNickMessage("");
        try {
            const res = await fetch("/api/check-nickname", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    game_slug: game.slug,
                    user_id: data.game_user_id,
                    server_id: data.game_server_id,
                }),
            });
            const json = await res.json();
            if (json.valid && json.nickname) {
                setData("game_nickname", json.nickname);
            } else {
                setNickMessage(json.message || "Nickname tidak ditemukan.");
            }
        } catch {
            setNickMessage("Gagal mengecek nickname saat ini.");
        } finally {
            setChecking(false);
        }
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post("/checkout");
    };

    return (
        <StoreLayout>
            <h1 className="mb-1 text-2xl font-extrabold">{game.name}</h1>
            <p className="mb-6 text-sm text-gray-400">{game.publisher}</p>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="rounded-2xl border border-purple-500/20 bg-[#121222] p-4">
                    <h2 className="mb-3 font-semibold text-cyan-300">
                        1. Masukkan Data Akun
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <input
                            value={data.game_user_id}
                            onChange={(e) =>
                                setData("game_user_id", e.target.value)
                            }
                            onBlur={() => handleCheckNickname(false)}
                            placeholder="User ID"
                            className="rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm"
                        />
                        {game.server_required &&
                            (game.server_options ? (
                                <select
                                    value={data.game_server_id}
                                    onChange={(e) =>
                                        setData(
                                            "game_server_id",
                                            e.target.value,
                                        )
                                    }
                                    onBlur={() => handleCheckNickname(false)}
                                    className="rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm"
                                >
                                    <option value="">Pilih Server</option>
                                    {Object.entries(game.server_options).map(
                                        ([k, label]) => (
                                            <option key={k} value={k}>
                                                {label}
                                            </option>
                                        ),
                                    )}
                                </select>
                            ) : (
                                <input
                                    value={data.game_server_id}
                                    onChange={(e) =>
                                        setData(
                                            "game_server_id",
                                            e.target.value,
                                        )
                                    }
                                    onBlur={() => handleCheckNickname(false)}
                                    placeholder="Server / Zone ID"
                                    className="rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm"
                                />
                            ))}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                        <button
                            type="button"
                            onClick={() => handleCheckNickname(true)}
                            className="text-cyan-400 hover:underline"
                        >
                            {checking
                                ? "Mengecek nickname..."
                                : "Cek nickname otomatis"}
                        </button>
                        {data.game_nickname ? (
                            <span className="text-emerald-400">
                                Nickname: {data.game_nickname}
                            </span>
                        ) : nickMessage ? (
                            <span className="text-amber-300">
                                {nickMessage}
                            </span>
                        ) : null}
                    </div>
                    {(errors.game_user_id || errors.game_server_id) && (
                        <p className="mt-1 text-xs text-rose-400">
                            {errors.game_user_id || errors.game_server_id}
                        </p>
                    )}
                </div>

                <div className="rounded-2xl border border-purple-500/20 bg-[#121222] p-4">
                    <h2 className="mb-3 font-semibold text-cyan-300">
                        2. Pilih Nominal
                    </h2>
                    {game.products.length === 0 ? (
                        <p className="text-sm text-gray-400">
                            Belum ada nominal tersedia untuk game ini.
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {game.products.map((product) => (
                                <button
                                    type="button"
                                    key={product.id}
                                    onClick={() =>
                                        setData("product_id", product.id)
                                    }
                                    className={`rounded-xl border p-3 text-left transition ${
                                        Number(data.product_id) === product.id
                                            ? "border-cyan-400 bg-purple-600/25"
                                            : "border-white/10 bg-black/30 hover:border-purple-400/50"
                                    }`}
                                >
                                    <p className="text-sm font-semibold">
                                        {product.name}
                                    </p>
                                    <p className="mt-1 text-xs text-cyan-300">
                                        Rp{" "}
                                        {product.selling_price.toLocaleString(
                                            "id-ID",
                                        )}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                    {errors.product_id && (
                        <p className="mt-2 text-xs text-rose-400">
                            {errors.product_id}
                        </p>
                    )}
                </div>

                <div className="rounded-2xl border border-purple-500/20 bg-[#121222] p-4">
                    <h2 className="mb-3 font-semibold text-cyan-300">
                        3. Metode Pembayaran, WA &amp; Promo
                    </h2>
                    <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {paymentMethods.map((m) => (
                            <button
                                type="button"
                                key={m.code}
                                onClick={() =>
                                    setData("payment_method", m.code)
                                }
                                className={`rounded-xl border p-3 text-left text-xs transition ${
                                    data.payment_method === m.code
                                        ? "border-cyan-400 bg-purple-600/25"
                                        : "border-white/10 bg-black/30"
                                }`}
                            >
                                <p className="font-semibold text-white">
                                    {m.label}
                                </p>
                                <p className="text-gray-400">
                                    Biaya Rp {m.fee.toLocaleString("id-ID")}
                                </p>
                            </button>
                        ))}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <input
                            value={data.whatsapp_number}
                            onChange={(e) =>
                                setData("whatsapp_number", e.target.value)
                            }
                            placeholder="No. WhatsApp (contoh: 081234567890)"
                            className="rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm"
                        />
                        <input
                            value={data.promo_code}
                            onChange={(e) =>
                                setData(
                                    "promo_code",
                                    e.target.value.toUpperCase(),
                                )
                            }
                            placeholder="Kode Promo (opsional: GGWP10)"
                            className="rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm"
                        />
                    </div>
                    {(errors.whatsapp_number ||
                        errors.promo_code ||
                        errors.payment_method) && (
                        <p className="mt-2 text-xs text-rose-400">
                            {errors.whatsapp_number ||
                                errors.promo_code ||
                                errors.payment_method}
                        </p>
                    )}
                </div>

                <div className="safe-area-bottom sticky bottom-0 z-20 -mx-4 mt-4 border-t border-purple-500/30 bg-[#070816]/95 px-4 pt-3 shadow-[0_-10px_30px_rgba(0,0,0,0.65)] backdrop-blur-md sm:static sm:mx-0 sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
                    <div className="flex items-center justify-between gap-3 sm:block">
                        {/* Ringkasan estimasi khusus tampilan HP */}
                        <div className="min-w-0 sm:hidden">
                            <p className="text-[11px] text-slate-400">
                                Estimasi Total
                            </p>
                            <p className="truncate text-base font-extrabold text-cyan-300 tabular-nums">
                                Rp {estimateTotal.toLocaleString("id-ID")}
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={processing || !selectedProduct}
                            className="btn-neon-primary min-h-[46px] shrink-0 px-5 text-sm sm:w-full"
                        >
                            <span>
                                {processing ? "Memproses..." : "Beli Sekarang"}
                            </span>
                            {!processing && (
                                <span className="hidden sm:inline tabular-nums">
                                    {" "}
                                    • Estimasi Rp{" "}
                                    {estimateTotal.toLocaleString("id-ID")}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </StoreLayout>
    );
}
