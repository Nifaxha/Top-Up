import { useState, type FormEvent } from "react";
import { router, usePage } from "@inertiajs/react";
import StoreLayout from "@/layouts/StoreLayout";

interface TrackedOrder {
    invoice_number: string;
    game_user_id: string;
    game_server_id: string | null;
    game_nickname: string | null;
    product_price: number;
    payment_fee: number;
    discount_amount: number;
    total_amount: number;
    payment_status: string;
    fulfillment_status: string;
    payment_url: string | null;
    supplier_sn: string | null;
    supplier_message: string | null;
    game?: { name: string } | null;
    product?: { name: string } | null;
}

interface TrackOrderProps {
    invoice: string;
    order: TrackedOrder | null;
    canSimulatePay: boolean;
}

export default function TrackOrder({
    invoice,
    order,
    canSimulatePay,
}: TrackOrderProps) {
    const [code, setCode] = useState(invoice || "");
    const { props } = usePage<{
        flash?: { success?: string; error?: string };
    }>();

    const handleTrack = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        router.get("/cek-transaksi", { invoice: code });
    };

    const handleSimulatePay = () => {
        if (!order) return;
        router.post(`/sandbox/pay/${order.invoice_number}`);
    };

    return (
        <StoreLayout>
            <h1 className="mb-4 text-2xl font-extrabold">Cek Transaksi</h1>

            {props.flash?.success && (
                <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                    {props.flash.success}
                </div>
            )}

            <form onSubmit={handleTrack} className="mb-6 flex gap-2">
                <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Masukkan Nomor Invoice (contoh: INV-...)"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm"
                />
                <button
                    type="submit"
                    className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500"
                >
                    Lacak
                </button>
            </form>

            {order ? (
                <div className="space-y-3 rounded-2xl border border-purple-500/30 bg-[#121222] p-5 text-sm">
                    <p>
                        <span className="text-gray-400">Invoice:</span>{" "}
                        <strong>{order.invoice_number}</strong>
                    </p>
                    <p>
                        <span className="text-gray-400">Produk:</span>{" "}
                        {order.game?.name} — {order.product?.name}
                    </p>
                    <p>
                        <span className="text-gray-400">ID Tujuan:</span>{" "}
                        {order.game_user_id} {order.game_server_id}
                        {order.game_nickname ? ` (${order.game_nickname})` : ""}
                    </p>
                    <div className="space-y-1 border-y border-white/10 py-3 text-xs text-gray-300">
                        <p>
                            Harga Produk: Rp{" "}
                            {order.product_price.toLocaleString("id-ID")}
                        </p>
                        <p>
                            Biaya Layanan: Rp{" "}
                            {order.payment_fee.toLocaleString("id-ID")}
                        </p>
                        {order.discount_amount > 0 && (
                            <p className="text-emerald-400">
                                Diskon Promo: -Rp{" "}
                                {order.discount_amount.toLocaleString("id-ID")}
                            </p>
                        )}
                        <p className="pt-1 text-sm font-bold text-white">
                            Total Tagihan: Rp{" "}
                            {order.total_amount.toLocaleString("id-ID")}
                        </p>
                    </div>
                    <p>
                        <span className="text-gray-400">Status Bayar:</span>{" "}
                        <span className="uppercase text-cyan-300">
                            {order.payment_status}
                        </span>
                    </p>
                    <p>
                        <span className="text-gray-400">Status Kirim:</span>{" "}
                        <span className="uppercase text-emerald-400">
                            {order.fulfillment_status}
                        </span>
                    </p>
                    {order.supplier_sn && (
                        <p>
                            <span className="text-gray-400">
                                Serial Number:
                            </span>{" "}
                            <code className="rounded bg-black/40 px-2 py-0.5 text-cyan-300">
                                {order.supplier_sn}
                            </code>
                        </p>
                    )}
                    {order.supplier_message && (
                        <p className="text-xs text-gray-400">
                            Catatan: {order.supplier_message}
                        </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-2">
                        {canSimulatePay && (
                            <button
                                type="button"
                                onClick={handleSimulatePay}
                                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                                Simulasi Bayar Lunas (Mode Lokal)
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => router.reload()}
                            className="rounded-xl border border-white/15 px-4 py-2.5 text-xs text-gray-200 hover:bg-white/5"
                        >
                            Muat Ulang Status
                        </button>
                    </div>
                </div>
            ) : invoice ? (
                <p className="text-sm text-rose-400">
                    Invoice <strong>{invoice}</strong> tidak ditemukan.
                </p>
            ) : null}
        </StoreLayout>
    );
}
