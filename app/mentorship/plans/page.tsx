"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    ArrowLeft,
    Plus,
    Edit,
    Trash2,
    Eye,
    EyeOff,
    Loader2,
    IndianRupee,
    Clock,
    Users,
} from "lucide-react";

interface Plan {
    id: string;
    title: string;
    description: string;
    planType: string;
    price: number;
    currency: string;
    sessionsIncluded: number;
    sessionDuration: number;
    isFree: boolean;
    isHidden: boolean;
    isPublished: boolean;
    subscriberCount: number;
    _count?: { subscriptions: number };
}

const PLAN_TYPES = [
    { value: "intro", label: "Intro Session", description: "Short one-time introductory session to get to know each other." },
    { value: "subscription", label: "Subscription Plan", description: "Ongoing mentorship with regular sessions." },
    { value: "one-time", label: "One-Time Session", description: "Single focused session for specific topics." },
];

export default function PlansPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        planType: "intro",
        price: 22000, // ₹220 in paise
        currency: "INR",
        sessionsIncluded: 1,
        sessionDuration: 30,
        welcomeMessage: "",
        isFree: false,
        isHidden: false,
        goals: [] as string[],
        includedFeatures: [] as string[],
        durationWeeks: 1,
    });

    useEffect(() => {
        if (status === "authenticated") {
            fetchPlans();
        }
    }, [status]);

    const fetchPlans = async () => {
        try {
            const res = await fetch("/api/mentorship/plans?mentorId=current");
            if (res.ok) {
                const data = await res.json();
                setPlans(data.plans || []);
            }
        } catch (err) {
            console.error("Error fetching plans:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        setError("");

        try {
            const res = await fetch("/api/mentorship/plans", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    careerPath: formData.planType === "intro" ? "Introductory Session" : "General Mentorship",
                }),
            });

            if (res.ok) {
                const data = await res.json();
                setPlans([data.plan, ...plans]);
                setShowCreateForm(false);
                resetForm();
            } else {
                const data = await res.json();
                setError(data.error || "Failed to create plan");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setCreating(false);
        }
    };

    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            planType: "intro",
            price: 22000,
            currency: "INR",
            sessionsIncluded: 1,
            sessionDuration: 30,
            welcomeMessage: "",
            isFree: false,
            isHidden: false,
            goals: [],
            includedFeatures: [],
            durationWeeks: 1,
        });
    };

    const formatPrice = (price: number, currency: string) => {
        const amount = price / 100;
        if (currency === "INR") {
            return `₹${amount}`;
        }
        return `$${amount}`;
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
            </div>
        );
    }

    if (!session) {
        router.push("/auth/signin?callbackUrl=/mentorship/plans");
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/mentorship/dashboard"
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Dashboard
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Your Mentorship <span className="text-indigo-600">Plans</span>
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">
                                Create and edit subscription plans for your mentorship services
                            </p>
                        </div>
                        <Button onClick={() => setShowCreateForm(!showCreateForm)}>
                            <Plus className="h-4 w-4 mr-2" />
                            Create New Plan
                        </Button>
                    </div>
                </div>

                {/* Create Form */}
                {showCreateForm && (
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6 mb-8">
                        <h2 className="font-semibold text-gray-900 dark:text-white mb-2">
                            Create New Plan
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                            Fill out the information below to create a new subscription plan for your mentorship services
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Plan Type */}
                                <div>
                                    <Label>Plan Type *</Label>
                                    <p className="text-xs text-gray-500 mb-2">
                                        Choose the type of mentorship plan you want to offer
                                    </p>
                                    <select
                                        value={formData.planType}
                                        onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
                                        className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                                    >
                                        {PLAN_TYPES.map((type) => (
                                            <option key={type.value} value={type.value}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {PLAN_TYPES.find((t) => t.value === formData.planType)?.description}
                                    </p>

                                    <div className="mt-4 space-y-2">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.isFree}
                                                onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
                                                className="w-4 h-4 text-indigo-600 rounded"
                                            />
                                            <span className="text-sm text-gray-700 dark:text-gray-300">
                                                Make this plan free
                                            </span>
                                        </label>
                                        <p className="text-xs text-gray-500 ml-6">
                                            Free plans skip payment and start immediately after mentor approval.
                                        </p>

                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.isHidden}
                                                onChange={(e) => setFormData({ ...formData, isHidden: e.target.checked })}
                                                className="w-4 h-4 text-indigo-600 rounded"
                                            />
                                            <span className="text-sm text-gray-700 dark:text-gray-300">
                                                Hide Plan
                                            </span>
                                        </label>
                                        <p className="text-xs text-gray-500 ml-6">
                                            Hide this plan from the public.
                                        </p>
                                    </div>
                                </div>

                                {/* Pricing */}
                                <div>
                                    <Label>Pricing *</Label>
                                    <p className="text-xs text-gray-500 mb-2">
                                        Set the pricing for your subscription plan
                                    </p>

                                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                            Half an Hour Price ({formData.currency === "INR" ? "₹" : "$"})
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100000"
                                            step="500"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) })}
                                            className="w-full"
                                            disabled={formData.isFree}
                                        />
                                        <div className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                                            {formData.isFree ? "Free" : `${formatPrice(formData.price, formData.currency)}/${formData.sessionDuration}min`}
                                        </div>
                                        {!formData.isFree && (
                                            <p className="text-sm text-gray-500 mt-1">
                                                Public price is {formatPrice(Math.round(formData.price * 1.22), formData.currency)}/{formData.sessionDuration}min
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-4 mt-4">
                                        <label className="flex items-center gap-2">
                                            <input
                                                type="radio"
                                                name="currency"
                                                value="INR"
                                                checked={formData.currency === "INR"}
                                                onChange={() => setFormData({ ...formData, currency: "INR" })}
                                            />
                                            <span className="text-sm">₹ INR</span>
                                        </label>
                                        <label className="flex items-center gap-2">
                                            <input
                                                type="radio"
                                                name="currency"
                                                value="USD"
                                                checked={formData.currency === "USD"}
                                                onChange={() => setFormData({ ...formData, currency: "USD" })}
                                            />
                                            <span className="text-sm">$ USD</span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Description */}
                                <div>
                                    <Label htmlFor="description">Description *</Label>
                                    <p className="text-xs text-gray-500 mb-2">
                                        Describe the benefits of your subscription plan
                                    </p>
                                    <Textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="This plan is for mentees who are looking to..."
                                        rows={4}
                                        maxLength={300}
                                        required
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        {formData.description.length}/300 characters
                                    </p>
                                </div>

                                {/* Welcome Message */}
                                <div>
                                    <Label htmlFor="welcomeMessage">Welcome Message *</Label>
                                    <p className="text-xs text-gray-500 mb-2">
                                        Send a welcome message to your mentees when they subscribe
                                    </p>
                                    <Textarea
                                        id="welcomeMessage"
                                        value={formData.welcomeMessage}
                                        onChange={(e) => setFormData({ ...formData, welcomeMessage: e.target.value })}
                                        placeholder="Thanks for getting in touch! I am excited to start working with you, ${NAME}."
                                        rows={4}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        You can use {"${NAME}"} as a placeholder for the mentee's first name
                                    </p>
                                </div>
                            </div>

                            {/* Title */}
                            <div>
                                <Label htmlFor="title">Plan Title *</Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="e.g., Career Growth Coaching"
                                    required
                                />
                            </div>

                            {error && (
                                <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg">
                                    {error}
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setShowCreateForm(false);
                                        resetForm();
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={creating}>
                                    {creating ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Plan"
                                    )}
                                </Button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Plans List */}
                <div className="space-y-4">
                    {plans.length === 0 ? (
                        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-12 text-center">
                            <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                <Plus className="h-8 w-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                No plans yet
                            </h3>
                            <p className="text-gray-500 dark:text-gray-400 mb-4">
                                Create your first mentorship plan to start accepting subscribers
                            </p>
                            <Button onClick={() => setShowCreateForm(true)}>
                                <Plus className="h-4 w-4 mr-2" />
                                Create Your First Plan
                            </Button>
                        </div>
                    ) : (
                        plans.map((plan) => (
                            <div
                                key={plan.id}
                                className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                                {plan.title}
                                            </h3>
                                            <span className="px-2 py-0.5 text-xs rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300">
                                                {plan.planType}
                                            </span>
                                            {plan.isHidden && (
                                                <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                                    Hidden
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                                            {plan.description}
                                        </p>
                                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                                            <span className="flex items-center gap-1">
                                                {plan.currency === "INR" ? (
                                                    <IndianRupee className="h-4 w-4" />
                                                ) : (
                                                    "$"
                                                )}
                                                {plan.isFree ? "Free" : formatPrice(plan.price, plan.currency)}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-4 w-4" />
                                                {plan.sessionDuration} min
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Users className="h-4 w-4" />
                                                {plan._count?.subscriptions || plan.subscriberCount || 0} subscribers
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm">
                                            <Edit className="h-4 w-4 mr-1" />
                                            Edit
                                        </Button>
                                        <Button variant="outline" size="sm">
                                            {plan.isHidden ? (
                                                <Eye className="h-4 w-4" />
                                            ) : (
                                                <EyeOff className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
