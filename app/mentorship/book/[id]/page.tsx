"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Calendar,
  Clock,
  ArrowLeft,
  CheckCircle2,
  Star,
  CreditCard,
  Video,
  MessageCircle,
  Info,
} from "lucide-react";

interface MentorProfile {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  headline: string | null;
  hourlyRate: number;
  currency: string;
  sessionDurations: number[];
  averageRating: number;
  reviewCount: number;
  isVerified: boolean;
  timezone: string | null;
}

interface TimeSlot {
  time: string;
  available: boolean;
}

export default function BookSessionPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const mentorId = params.id as string;
  const defaultDuration = searchParams.get("duration");

  const [mentor, setMentor] = useState<MentorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  // Booking state
  const [selectedDuration, setSelectedDuration] = useState<number | null>(
    defaultDuration ? parseInt(defaultDuration) : null
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [step, setStep] = useState(1);

  // Generate dates for the next 14 days
  const availableDates = Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i + 1);
    return date;
  });

  // Generate time slots (simplified - in production, fetch from mentor's availability)
  const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    for (let hour = 9; hour < 21; hour++) {
      slots.push({
        time: `${hour.toString().padStart(2, "0")}:00`,
        available: Math.random() > 0.3, // Simulate availability
      });
      slots.push({
        time: `${hour.toString().padStart(2, "0")}:30`,
        available: Math.random() > 0.3,
      });
    }
    return slots;
  };

  const [timeSlots] = useState<TimeSlot[]>(generateTimeSlots());

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.push(`/auth/signin?callbackUrl=/mentorship/book/${mentorId}`);
      return;
    }
    fetchMentor();
  }, [status, mentorId]);

  const fetchMentor = async () => {
    try {
      const res = await fetch(`/api/mentorship/mentors/${mentorId}`);
      if (!res.ok) {
        router.push("/mentorship");
        return;
      }
      const data = await res.json();
      setMentor(data.mentor);
      if (!selectedDuration && data.mentor.sessionDurations?.length > 0) {
        setSelectedDuration(data.mentor.sessionDurations[0]);
      }
    } catch (error) {
      console.error("Error fetching mentor:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookSession = async () => {
    if (!mentor || !selectedDuration || !selectedDate || !selectedTime) return;

    try {
      setBooking(true);

      // Combine date and time
      const [hours, minutes] = selectedTime.split(":");
      const scheduledAt = new Date(selectedDate);
      scheduledAt.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const res = await fetch("/api/mentorship/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorId: mentor.id,
          type: "ONE_ON_ONE",
          duration: selectedDuration,
          scheduledAt: scheduledAt.toISOString(),
          notes,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/mentorship/sessions/${data.session.id}?booked=true`);
      } else {
        const data = await res.json();
        alert(data.error || "Failed to book session");
      }
    } catch (error) {
      console.error("Error booking session:", error);
      alert("Failed to book session");
    } finally {
      setBooking(false);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const calculatePrice = () => {
    if (!mentor || !selectedDuration) return 0;
    return (mentor.hourlyRate * selectedDuration) / 60;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Mentor not found
          </h1>
          <Link href="/mentorship">
            <Button>Browse Mentors</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back Link */}
        <Link
          href={`/mentorship/mentors/${mentorId}`}
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Profile
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Book a Session with {mentor.user.name}
              </h1>

              {/* Step 1: Duration */}
              <div className={step === 1 ? "block" : "hidden"}>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Select Session Duration
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {mentor.sessionDurations.map((duration) => (
                    <button
                      key={duration}
                      onClick={() => setSelectedDuration(duration)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        selectedDuration === duration
                          ? "border-purple-600 bg-purple-50 dark:bg-purple-900/30 dark:border-purple-500"
                          : "border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-700"
                      }`}
                    >
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {duration}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">minutes</div>
                      <div className="mt-2 font-semibold text-purple-600 dark:text-purple-400">
                        {formatCurrency((mentor.hourlyRate * duration) / 60, mentor.currency)}
                      </div>
                    </button>
                  ))}
                </div>

                <Button
                  onClick={() => setStep(2)}
                  disabled={!selectedDuration}
                  className="mt-6 w-full bg-gradient-to-r from-purple-600 to-indigo-600"
                >
                  Continue
                </Button>
              </div>

              {/* Step 2: Date & Time */}
              <div className={step === 2 ? "block" : "hidden"}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Select Date & Time
                  </h2>
                  <button
                    onClick={() => setStep(1)}
                    className="text-sm text-purple-600 hover:text-purple-700"
                  >
                    Change duration
                  </button>
                </div>

                {/* Date Selection */}
                <div className="mb-6">
                  <Label className="mb-2 block">Date</Label>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {availableDates.map((date) => (
                      <button
                        key={date.toISOString()}
                        onClick={() => setSelectedDate(date)}
                        className={`flex-shrink-0 p-3 rounded-xl text-center min-w-[80px] transition-all ${
                          selectedDate?.toDateString() === date.toDateString()
                            ? "bg-purple-600 text-white"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                      >
                        <div className="text-xs uppercase">
                          {date.toLocaleDateString("en-US", { weekday: "short" })}
                        </div>
                        <div className="text-lg font-bold">{date.getDate()}</div>
                        <div className="text-xs">
                          {date.toLocaleDateString("en-US", { month: "short" })}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Selection */}
                {selectedDate && (
                  <div className="mb-6">
                    <Label className="mb-2 block">Time ({mentor.timezone || "Local time"})</Label>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-[300px] overflow-y-auto">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot.time}
                          onClick={() => slot.available && setSelectedTime(slot.time)}
                          disabled={!slot.available}
                          className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                            selectedTime === slot.time
                              ? "bg-purple-600 text-white"
                              : slot.available
                              ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                              : "bg-gray-50 dark:bg-gray-900 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                          }`}
                        >
                          {slot.time}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                    Back
                  </Button>
                  <Button
                    onClick={() => setStep(3)}
                    disabled={!selectedDate || !selectedTime}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600"
                  >
                    Continue
                  </Button>
                </div>
              </div>

              {/* Step 3: Notes & Confirm */}
              <div className={step === 3 ? "block" : "hidden"}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Session Details
                  </h2>
                  <button
                    onClick={() => setStep(2)}
                    className="text-sm text-purple-600 hover:text-purple-700"
                  >
                    Change time
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="notes">What would you like to discuss?</Label>
                    <textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share your goals for this session, specific questions, or topics you'd like to cover..."
                      rows={4}
                      className="mt-1.5 w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                    />
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      This helps your mentor prepare for the session
                    </p>
                  </div>

                  {/* Session Summary */}
                  <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Date
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedDate && formatDate(selectedDate)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Time
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <Video className="h-4 w-4" />
                        Duration
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {selectedDuration} minutes
                      </span>
                    </div>
                    <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        Total
                      </span>
                      <span className="text-xl font-bold text-gray-900 dark:text-white">
                        {formatCurrency(calculatePrice(), mentor.currency)}
                      </span>
                    </div>
                  </div>

                  {/* Info Box */}
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex gap-3">
                    <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-700 dark:text-blue-300">
                      <p className="font-medium mb-1">What happens next?</p>
                      <ul className="list-disc list-inside space-y-1 text-blue-600 dark:text-blue-400">
                        <li>You&apos;ll receive a confirmation email</li>
                        <li>The mentor will confirm the session</li>
                        <li>Meeting link will be shared before the session</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                    Back
                  </Button>
                  <Button
                    onClick={handleBookSession}
                    disabled={booking}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600"
                  >
                    {booking ? (
                      "Booking..."
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Confirm Booking
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Mentor Card Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                      {mentor.user.image ? (
                        <Image
                          src={mentor.user.image}
                          alt={mentor.user.name || "Mentor"}
                          width={64}
                          height={64}
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-400">
                          {mentor.user.name?.[0] || "M"}
                        </div>
                      )}
                    </div>
                    {mentor.isVerified && (
                      <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-lg p-1">
                        <CheckCircle2 className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {mentor.user.name}
                    </h3>
                    {mentor.headline && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                        {mentor.headline}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    {mentor.averageRating.toFixed(1)}
                  </span>
                  <span>({mentor.reviewCount} reviews)</span>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-600 dark:text-gray-400">Hourly rate</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(mentor.hourlyRate, mentor.currency)}
                    </span>
                  </div>
                  {selectedDuration && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        {selectedDuration}min session
                      </span>
                      <span className="font-bold text-lg text-purple-600 dark:text-purple-400">
                        {formatCurrency(calculatePrice(), mentor.currency)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Trust Badges */}
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Free cancellation up to 24h before</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Secure payment processing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span>Money-back guarantee</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
