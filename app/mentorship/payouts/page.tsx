"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    ArrowLeft,
    CreditCard,
    Building2,
    Smartphone,
    CheckCircle,
    AlertCircle,
    Loader2,
    IndianRupee,
    ArrowDownToLine,
    Clock,
} from "lucide-react";

interface PayoutMethod {
    id: string;
    type: string;
    isPrimary: boolean;
    isVerified: boolean;
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    upiId?: string;
    stripeConnected?: boolean;
    razorpayConnected?: boolean;
}

interface Transaction {
    id: string;
    amount: number;
    currency: string;
    type: string;
    description: string;
    status: string;
    createdAt: string;
}

export default function PayoutsPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [payoutMethods, setPayoutMethods] = useState<PayoutMethod[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [balance, setBalance] = useState(0);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"stripe" | "bank">("bank");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Bank Transfer Form (India)
    const [bankForm, setBankForm] = useState({
        accountHolderName: "",
        bankName: "",
        accountNumber: "",
        confirmAccountNumber: "",
        ifscCode: "",
        branchName: "",
    });

    // UPI Form (India)
    const [upiForm, setUpiForm] = useState({
        upiId: "",
    });

    useEffect(() => {
        if (status === "authenticated") {
            fetchPayoutData();
        }
    }, [status]);

    const fetchPayoutData = async () => {
        try {
            const res = await fetch("/api/mentorship/payouts");
            if (res.ok) {
                const data = await res.json();
                setPayoutMethods(data.methods || []);
                setTransactions(data.transactions || []);
                setBalance(data.balance || 0);
            }
        } catch (err) {
            console.error("Error fetching payout data:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleBankSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        if (bankForm.accountNumber !== bankForm.confirmAccountNumber) {
            setError("Account numbers do not match");
            setSaving(false);
            return;
        }

        try {
            const res = await fetch("/api/mentorship/payouts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "bank_transfer",
                    ...bankForm,
                }),
            });

            if (res.ok) {
                setSuccess("Bank account added successfully!");
                fetchPayoutData();
                setBankForm({
                    accountHolderName: "",
                    bankName: "",
                    accountNumber: "",
                    confirmAccountNumber: "",
                    ifscCode: "",
                    branchName: "",
                });
            } else {
                const data = await res.json();
                setError(data.error || "Failed to add bank account");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleUpiSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const res = await fetch("/api/mentorship/payouts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    type: "upi",
                    upiId: upiForm.upiId,
                }),
            });

            if (res.ok) {
                setSuccess("UPI ID added successfully!");
                fetchPayoutData();
                setUpiForm({ upiId: "" });
            } else {
                const data = await res.json();
                setError(data.error || "Failed to add UPI ID");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatAmount = (amount: number, currency: string) => {
        const value = amount / 100;
        if (currency === "INR") {
            return `₹${value.toLocaleString("en-IN")}`;
        }
        return `$${value.toLocaleString("en-US")}`;
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
            </div>
        );
    }

    if (!session) {
        router.push("/auth/signin?callbackUrl=/mentorship/payouts");
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/mentorship/dashboard"
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        <span className="text-indigo-600">Payout</span> Methods, <span className="text-green-500">Transactions</span> & Balance
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Set up your payout methods to receive payments from your mentorship sessions
                    </p>
                </div>

                {/* Balance Card */}
                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-6 text-white mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-indigo-200 text-sm">Available Balance</p>
                            <p className="text-4xl font-bold mt-1">
                                ₹{(balance / 100).toLocaleString("en-IN")}
                            </p>
                        </div>
                        <Button className="bg-white text-indigo-600 hover:bg-indigo-50">
                            <ArrowDownToLine className="h-4 w-4 mr-2" />
                            Withdraw
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Stripe Section */}
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <CreditCard className="h-5 w-5 text-indigo-600" />
                            <h2 className="font-semibold text-gray-900 dark:text-white">Stripe</h2>
                            <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300">
                                Recommended
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                            Stripe is our go-to payout option. Please check whether Stripe Connect is available in your country to benefit from our quickest and cheapest payout option.
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                            Verify the list of{" "}
                            <a href="https://stripe.com/global" target="_blank" className="text-indigo-600 hover:underline">
                                supported countries
                            </a>{" "}
                            or consider choosing Bank Transfer.
                        </p>
                        <Button variant="outline" className="w-full">
                            Connect with Stripe
                        </Button>
                    </div>

                    {/* Bank Transfer Section */}
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Building2 className="h-5 w-5 text-indigo-600" />
                            <h2 className="font-semibold text-gray-900 dark:text-white">Bank Transfer</h2>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                            Bank Transfers that are sent over a traditional wire transfers. Payouts are sent to your bank account once per month.
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                            This option is suitable for countries where Stripe is not available, including India.
                        </p>

                        <form onSubmit={handleBankSubmit} className="space-y-4">
                            <div>
                                <Label>Account Holder Name *</Label>
                                <Input
                                    value={bankForm.accountHolderName}
                                    onChange={(e) => setBankForm({ ...bankForm, accountHolderName: e.target.value })}
                                    placeholder="Your legal name as on bank records"
                                    required
                                />
                            </div>
                            <div>
                                <Label>Bank Name *</Label>
                                <Input
                                    value={bankForm.bankName}
                                    onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                                    placeholder="e.g., State Bank of India"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Account Number *</Label>
                                    <Input
                                        type="password"
                                        value={bankForm.accountNumber}
                                        onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                                        placeholder="Account number"
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>Confirm Account Number *</Label>
                                    <Input
                                        value={bankForm.confirmAccountNumber}
                                        onChange={(e) => setBankForm({ ...bankForm, confirmAccountNumber: e.target.value })}
                                        placeholder="Re-enter account number"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>IFSC Code *</Label>
                                    <Input
                                        value={bankForm.ifscCode}
                                        onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value.toUpperCase() })}
                                        placeholder="e.g., SBIN0001234"
                                        required
                                    />
                                </div>
                                <div>
                                    <Label>Branch Name</Label>
                                    <Input
                                        value={bankForm.branchName}
                                        onChange={(e) => setBankForm({ ...bankForm, branchName: e.target.value })}
                                        placeholder="Branch name"
                                    />
                                </div>
                            </div>
                            <Button type="submit" className="w-full" disabled={saving}>
                                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Bank Account"}
                            </Button>
                        </form>
                    </div>
                </div>

                {/* UPI Section (India) */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6 mt-8">
                    <div className="flex items-center gap-2 mb-4">
                        <Smartphone className="h-5 w-5 text-indigo-600" />
                        <h2 className="font-semibold text-gray-900 dark:text-white">UPI (India)</h2>
                        <span className="px-2 py-0.5 text-xs rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300">
                            Instant
                        </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        Add your UPI ID for instant payouts directly to your bank account. Available for Indian bank accounts only.
                    </p>
                    <form onSubmit={handleUpiSubmit} className="flex gap-4">
                        <Input
                            value={upiForm.upiId}
                            onChange={(e) => setUpiForm({ upiId: e.target.value })}
                            placeholder="yourname@upi or yourname@paytm"
                            className="flex-1"
                            required
                        />
                        <Button type="submit" disabled={saving}>
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add UPI"}
                        </Button>
                    </form>
                </div>

                {/* Saved Payment Methods */}
                {payoutMethods.length > 0 && (
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6 mt-8">
                        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">
                            Your Payment Methods
                        </h2>
                        <div className="divide-y divide-gray-100 dark:divide-gray-800">
                            {payoutMethods.map((method) => (
                                <div key={method.id} className="flex items-center justify-between py-4">
                                    <div className="flex items-center gap-3">
                                        {method.type === "bank_transfer" && <Building2 className="h-5 w-5 text-gray-400" />}
                                        {method.type === "upi" && <Smartphone className="h-5 w-5 text-gray-400" />}
                                        {method.type === "stripe" && <CreditCard className="h-5 w-5 text-gray-400" />}
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {method.type === "bank_transfer" && `${method.bankName} - ****${method.accountNumber?.slice(-4)}`}
                                                {method.type === "upi" && method.upiId}
                                                {method.type === "stripe" && "Stripe Connect"}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {method.isPrimary ? "Primary" : ""} {method.type.replace("_", " ")}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {method.isVerified ? (
                                            <span className="flex items-center gap-1 text-green-600 text-sm">
                                                <CheckCircle className="h-4 w-4" />
                                                Verified
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-yellow-600 text-sm">
                                                <AlertCircle className="h-4 w-4" />
                                                Pending
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg mt-4">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 p-4 rounded-lg mt-4">
                        {success}
                    </div>
                )}

                {/* Transaction History */}
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 mt-8">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                        <h2 className="font-semibold text-gray-900 dark:text-white">
                            Transaction History
                        </h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-800">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Date & Time
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Type
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Description
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        Amount
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {transactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-12 text-center text-gray-500">
                                            There are no transactions here yet. Here's a turtle 🐢
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.map((tx) => (
                                        <tr key={tx.id}>
                                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                                                {formatDate(tx.createdAt)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                                                {tx.type.replace("_", " ")}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                                                {tx.description}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-right font-medium text-gray-900 dark:text-white">
                                                {formatAmount(tx.amount, tx.currency)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
