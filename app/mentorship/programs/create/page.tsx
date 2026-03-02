"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    ArrowLeft,
    BookOpen,
    Calendar,
    Clock,
    DollarSign,
    Users,
    Plus,
    X,
    Loader2,
} from "lucide-react";

const TOPIC_OPTIONS = [
    "Product Management",
    "Engineering Leadership",
    "Career Growth",
    "Startup Fundamentals",
    "Data Science",
    "UX Design",
    "Marketing",
    "Public Speaking",
    "Interview Prep",
    "System Design",
];

export default function CreateProgramPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        title: "",
        shortDescription: "",
        description: "",
        topics: [] as string[],
        learningOutcomes: [""],
        maxParticipants: 10,
        minParticipants: 3,
        price: 0,
        currency: "USD",
        startDate: "",
        endDate: "",
        totalSessions: 4,
        sessionDuration: 60,
        hasPrivateChat: true,
        hasResourceLibrary: true,
    });

    const handleTopicToggle = (topic: string) => {
        setFormData((prev) => ({
            ...prev,
            topics: prev.topics.includes(topic)
                ? prev.topics.filter((t) => t !== topic)
                : [...prev.topics, topic],
        }));
    };

    const addLearningOutcome = () => {
        setFormData((prev) => ({
            ...prev,
            learningOutcomes: [...prev.learningOutcomes, ""],
        }));
    };

    const updateLearningOutcome = (index: number, value: string) => {
        setFormData((prev) => ({
            ...prev,
            learningOutcomes: prev.learningOutcomes.map((o, i) =>
                i === index ? value : o
            ),
        }));
    };

    const removeLearningOutcome = (index: number) => {
        setFormData((prev) => ({
            ...prev,
            learningOutcomes: prev.learningOutcomes.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/mentorship/programs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    learningOutcomes: formData.learningOutcomes.filter((o) => o.trim()),
                }),
            });

            if (res.ok) {
                const data = await res.json();
                router.push(`/mentorship/programs/${data.program.id}`);
            } else {
                const data = await res.json();
                setError(data.error || "Failed to create program");
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (status === "loading") {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
            </div>
        );
    }

    if (!session) {
        router.push("/auth/signin?callbackUrl=/mentorship/programs/create");
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                        Create a Mentorship Program
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Design a group mentorship program to help multiple mentees at once
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6">
                        <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <BookOpen className="h-5 w-5 text-indigo-600" />
                            Program Details
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="title">Program Title *</Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) =>
                                        setFormData({ ...formData, title: e.target.value })
                                    }
                                    placeholder="e.g., Product Management Masterclass"
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="shortDescription">Short Description</Label>
                                <Input
                                    id="shortDescription"
                                    value={formData.shortDescription}
                                    onChange={(e) =>
                                        setFormData({ ...formData, shortDescription: e.target.value })
                                    }
                                    placeholder="A brief one-liner about the program"
                                    maxLength={150}
                                />
                            </div>

                            <div>
                                <Label htmlFor="description">Full Description *</Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    placeholder="Describe what participants will learn, the format, and what makes this program unique..."
                                    rows={5}
                                    required
                                />
                            </div>

                            <div>
                                <Label>Topics</Label>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {TOPIC_OPTIONS.map((topic) => (
                                        <button
                                            key={topic}
                                            type="button"
                                            onClick={() => handleTopicToggle(topic)}
                                            className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${formData.topics.includes(topic)
                                                    ? "bg-indigo-100 border-indigo-300 text-indigo-700 dark:bg-indigo-900/50 dark:border-indigo-700 dark:text-indigo-300"
                                                    : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                                                }`}
                                        >
                                            {topic}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <Label>Learning Outcomes</Label>
                                <div className="space-y-2 mt-2">
                                    {formData.learningOutcomes.map((outcome, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <Input
                                                value={outcome}
                                                onChange={(e) =>
                                                    updateLearningOutcome(index, e.target.value)
                                                }
                                                placeholder={`Outcome ${index + 1}`}
                                            />
                                            {formData.learningOutcomes.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => removeLearningOutcome(index)}
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    ))}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addLearningOutcome}
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Outcome
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Schedule */}
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6">
                        <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-indigo-600" />
                            Schedule
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="startDate">Start Date *</Label>
                                <Input
                                    id="startDate"
                                    type="date"
                                    value={formData.startDate}
                                    onChange={(e) =>
                                        setFormData({ ...formData, startDate: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="endDate">End Date *</Label>
                                <Input
                                    id="endDate"
                                    type="date"
                                    value={formData.endDate}
                                    onChange={(e) =>
                                        setFormData({ ...formData, endDate: e.target.value })
                                    }
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="totalSessions">Total Sessions *</Label>
                                <Input
                                    id="totalSessions"
                                    type="number"
                                    min="1"
                                    value={formData.totalSessions}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            totalSessions: parseInt(e.target.value) || 1,
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="sessionDuration">Session Duration (minutes)</Label>
                                <Input
                                    id="sessionDuration"
                                    type="number"
                                    min="15"
                                    step="15"
                                    value={formData.sessionDuration}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            sessionDuration: parseInt(e.target.value) || 60,
                                        })
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {/* Participants & Pricing */}
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6">
                        <h2 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Users className="h-5 w-5 text-indigo-600" />
                            Participants & Pricing
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="maxParticipants">Max Participants *</Label>
                                <Input
                                    id="maxParticipants"
                                    type="number"
                                    min="2"
                                    value={formData.maxParticipants}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            maxParticipants: parseInt(e.target.value) || 2,
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div>
                                <Label htmlFor="minParticipants">Min Participants</Label>
                                <Input
                                    id="minParticipants"
                                    type="number"
                                    min="1"
                                    value={formData.minParticipants}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            minParticipants: parseInt(e.target.value) || 1,
                                        })
                                    }
                                />
                            </div>

                            <div>
                                <Label htmlFor="price">Price (USD) *</Label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        id="price"
                                        type="number"
                                        min="0"
                                        className="pl-9"
                                        value={formData.price}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                price: parseInt(e.target.value) || 0,
                                            })
                                        }
                                        required
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Set to 0 for a free program
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Features */}
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6">
                        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">
                            Program Features
                        </h2>

                        <div className="space-y-3">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.hasPrivateChat}
                                    onChange={(e) =>
                                        setFormData({ ...formData, hasPrivateChat: e.target.checked })
                                    }
                                    className="w-4 h-4 text-indigo-600 rounded"
                                />
                                <span className="text-gray-700 dark:text-gray-300">
                                    Private group chat for participants
                                </span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.hasResourceLibrary}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            hasResourceLibrary: e.target.checked,
                                        })
                                    }
                                    className="w-4 h-4 text-indigo-600 rounded"
                                />
                                <span className="text-gray-700 dark:text-gray-300">
                                    Resource library for materials and documents
                                </span>
                            </label>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg">
                            {error}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.back()}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Create Program
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
