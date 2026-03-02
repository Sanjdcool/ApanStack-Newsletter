"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Briefcase,
  MapPin,
  Building,
  Clock,
  DollarSign,
  Globe,
  ArrowLeft,
  ExternalLink,
  Mail,
  Send,
  Loader2,
  Eye,
  Users,
  Calendar,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Job {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  companyName: string | null;
  companyLogo: string | null;
  companyWebsite: string | null;
  jobType: string;
  workMode: string;
  experienceLevel: string;
  location: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  showSalary: boolean;
  industry: string | null;
  skills: string[];
  applicationUrl: string | null;
  applicationEmail: string | null;
  acceptInPlatform: boolean;
  viewCount: number;
  applicationCount: number;
  createdAt: string;
  expiresAt: string | null;
  publication: {
    name: string;
    subdomain: string | null;
  } | null;
}

const JOB_TYPE_LABELS: Record<string, string> = {
  FULL_TIME: "Full Time",
  PART_TIME: "Part Time",
  CONTRACT: "Contract",
  FREELANCE: "Freelance",
  INTERNSHIP: "Internship",
};

const WORK_MODE_LABELS: Record<string, string> = {
  REMOTE: "Remote",
  HYBRID: "Hybrid",
  ONSITE: "On-site",
};

const EXPERIENCE_LABELS: Record<string, string> = {
  ENTRY: "Entry Level",
  MID: "Mid Level",
  SENIOR: "Senior",
  LEAD: "Lead / Manager",
  EXECUTIVE: "Executive",
};

export default function JobDetailClient() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);

  const [applicationForm, setApplicationForm] = useState({
    applicantName: "",
    applicantEmail: "",
    resumeUrl: "",
    coverLetter: "",
  });

  useEffect(() => {
    if (params.slug) {
      fetchJob();
    }
  }, [params.slug]);

  const fetchJob = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs/${params.slug}`);
      if (!res.ok) {
        if (res.status === 404) {
          setError("Job not found");
        } else {
          setError("Failed to load job");
        }
        return;
      }
      const data = await res.json();
      setJob(data.job);
    } catch {
      setError("Failed to load job");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);
    setApplyError(null);

    try {
      const res = await fetch(`/api/jobs/${job?.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(applicationForm),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit application");
      }

      setApplied(true);
      setShowApplyModal(false);
    } catch (err: any) {
      setApplyError(err.message);
    } finally {
      setApplying(false);
    }
  };

  const formatSalary = (min: number | null, max: number | null, currency: string | null) => {
    if (!min && !max) return null;
    const curr = currency || "USD";
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: curr,
      maximumFractionDigits: 0,
    });

    if (min && max) {
      return `${formatter.format(min)} - ${formatter.format(max)}/year`;
    }
    if (min) return `From ${formatter.format(min)}/year`;
    if (max) return `Up to ${formatter.format(max)}/year`;
    return null;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">{error || "Job not found"}</h2>
          <Link href="/jobs">
            <Button variant="outline">Browse all jobs</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <Link
            href="/jobs"
            className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Jobs
          </Link>

          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Building className="h-4 w-4" />
                <span>{job.companyName || job.publication?.name || "Company"}</span>
                {job.companyWebsite && (
                  <>
                    <span>•</span>
                    <a
                      href={job.companyWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center hover:text-foreground"
                    >
                      <Globe className="h-4 w-4 mr-1" />
                      Website
                    </a>
                  </>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-bold mb-3">{job.title}</h1>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-sm">
                  {JOB_TYPE_LABELS[job.jobType] || job.jobType}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm">
                  {WORK_MODE_LABELS[job.workMode] || job.workMode}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-full text-sm">
                  {EXPERIENCE_LABELS[job.experienceLevel] || job.experienceLevel}
                </span>
                {job.location && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-sm">
                    <MapPin className="h-4 w-4" />
                    {job.location}
                  </span>
                )}
              </div>
            </div>

            <div className="flex-shrink-0">
              {applied ? (
                <Button disabled className="bg-green-600">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Applied
                </Button>
              ) : (
                <Button onClick={() => setShowApplyModal(true)} size="lg">
                  Apply Now
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Job Description */}
          <div className="lg:col-span-2">
            <div className="bg-card border rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Job Description</h2>
              <div className="prose dark:prose-invert max-w-none">
                <p className="whitespace-pre-wrap">{job.description}</p>
              </div>

              {job.skills.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-semibold mb-3">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Salary Card */}
            {job.showSalary && (job.salaryMin || job.salaryMax) && (
              <div className="bg-card border rounded-lg p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-500" />
                  Compensation
                </h3>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                </p>
              </div>
            )}

            {/* Job Details Card */}
            <div className="bg-card border rounded-lg p-6">
              <h3 className="font-semibold mb-4">Job Details</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Posted {formatDate(job.createdAt)}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Eye className="h-4 w-4 text-muted-foreground" />
                  <span>{job.viewCount} views</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{job.applicationCount} applicants</span>
                </div>
                {job.industry && (
                  <div className="flex items-center gap-3 text-sm">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                    <span>{job.industry}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Apply Options */}
            <div className="bg-card border rounded-lg p-6">
              <h3 className="font-semibold mb-4">How to Apply</h3>
              <div className="space-y-3">
                {job.acceptInPlatform && (
                  <Button
                    className="w-full"
                    onClick={() => setShowApplyModal(true)}
                    disabled={applied}
                  >
                    {applied ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Applied
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Apply on Platform
                      </>
                    )}
                  </Button>
                )}
                {job.applicationUrl && (
                  <a
                    href={job.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <Button variant="outline" className="w-full">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Apply Externally
                    </Button>
                  </a>
                )}
                {job.applicationEmail && (
                  <a href={`mailto:${job.applicationEmail}`} className="block">
                    <Button variant="outline" className="w-full">
                      <Mail className="h-4 w-4 mr-2" />
                      Email Application
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-lg p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">Apply for {job.title}</h2>

            {applyError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg mb-4">
                {applyError}
              </div>
            )}

            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={applicationForm.applicantName}
                  onChange={(e) =>
                    setApplicationForm({ ...applicationForm, applicantName: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg bg-background"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={applicationForm.applicantEmail}
                  onChange={(e) =>
                    setApplicationForm({ ...applicationForm, applicantEmail: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-lg bg-background"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Resume URL
                </label>
                <input
                  type="url"
                  value={applicationForm.resumeUrl}
                  onChange={(e) =>
                    setApplicationForm({ ...applicationForm, resumeUrl: e.target.value })
                  }
                  placeholder="https://linkedin.com/in/yourprofile or resume link"
                  className="w-full px-3 py-2 border rounded-lg bg-background"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Cover Letter
                </label>
                <textarea
                  value={applicationForm.coverLetter}
                  onChange={(e) =>
                    setApplicationForm({ ...applicationForm, coverLetter: e.target.value })
                  }
                  placeholder="Tell us why you're a great fit for this role..."
                  rows={5}
                  className="w-full px-3 py-2 border rounded-lg bg-background resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowApplyModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={applying} className="flex-1">
                  {applying ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Application
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
