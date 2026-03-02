"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Plus,
  Eye,
  Users,
  MoreHorizontal,
  Edit,
  Trash2,
  ExternalLink,
  MapPin,
  Clock,
  DollarSign,
  Building,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Job {
  id: string;
  title: string;
  slug: string;
  companyName: string;
  companyLogo: string | null;
  jobType: string;
  workMode: string;
  experienceLevel: string;
  location: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  showSalary: boolean;
  status: string;
  isFeatured: boolean;
  viewCount: number;
  applicationCount: number;
  publishedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

interface JobsClientProps {
  isHiring: boolean;
}

export default function JobsClient({ isHiring }: JobsClientProps) {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/jobs?mine=true");
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm("Are you sure you want to delete this job listing?")) return;

    try {
      const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
      if (res.ok) {
        setJobs((prev) => prev.filter((j) => j.id !== jobId));
      }
    } catch (error) {
      console.error("Error deleting job:", error);
    }
  };

  const formatSalary = (job: Job) => {
    if (!job.showSalary || (!job.salaryMin && !job.salaryMax)) return null;
    const currency = job.salaryCurrency || "USD";
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });
    if (job.salaryMin && job.salaryMax) {
      return `${formatter.format(job.salaryMin)} - ${formatter.format(job.salaryMax)}`;
    }
    return formatter.format(job.salaryMin || job.salaryMax || 0);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "DRAFT":
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400";
      case "PAUSED":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "CLOSED":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatJobType = (type: string) => {
    return type.replace("_", " ").toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());
  };

  if (!isHiring) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <AlertCircle className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Hiring Mode Disabled</h2>
        <p className="text-muted-foreground text-center max-w-md mb-6">
          Enable hiring mode in your settings to post job listings and find talent.
        </p>
        <Link href="/dashboard/settings">
          <Button>Go to Settings</Button>
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Job Listings</h1>
          <p className="text-muted-foreground">
            Manage your job postings and track applications
          </p>
        </div>
        <Link href="/dashboard/jobs/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Post New Job
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Briefcase className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{jobs.length}</p>
              <p className="text-sm text-muted-foreground">Total Jobs</p>
            </div>
          </div>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Eye className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {jobs.filter((j) => j.status === "PUBLISHED").length}
              </p>
              <p className="text-sm text-muted-foreground">Active Jobs</p>
            </div>
          </div>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Users className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {jobs.reduce((sum, j) => sum + j.applicationCount, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Applications</p>
            </div>
          </div>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <Eye className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {jobs.reduce((sum, j) => sum + j.viewCount, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Total Views</p>
            </div>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      {jobs.length === 0 ? (
        <div className="text-center py-16 border rounded-lg bg-card">
          <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No job listings yet</h3>
          <p className="text-muted-foreground mb-6">
            Create your first job posting to start finding talent.
          </p>
          <Link href="/dashboard/jobs/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Job Listing
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  {/* Company Logo */}
                  <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                    {job.companyLogo ? (
                      <img
                        src={job.companyLogo}
                        alt={job.companyName}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <Building className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>

                  {/* Job Details */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Link
                        href={`/dashboard/jobs/${job.id}`}
                        className="text-lg font-semibold hover:text-primary transition-colors"
                      >
                        {job.title}
                      </Link>
                      {job.isFeatured && (
                        <span className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-full">
                          Featured
                        </span>
                      )}
                      <span className={`px-2 py-0.5 text-xs rounded-full ${getStatusColor(job.status)}`}>
                        {job.status}
                      </span>
                    </div>

                    <p className="text-sm text-muted-foreground mb-2">
                      {job.companyName}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatJobType(job.jobType)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location || job.workMode}
                      </span>
                      {formatSalary(job) && (
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3.5 w-3.5" />
                          {formatSalary(job)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 mt-3 text-sm">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Eye className="h-4 w-4" />
                        {job.viewCount} views
                      </span>
                      <Link
                        href={`/dashboard/jobs/${job.id}/applications`}
                        className="flex items-center gap-1 text-primary hover:underline"
                      >
                        <Users className="h-4 w-4" />
                        {job.applicationCount} applications
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="relative">
                  <button
                    onClick={() => setActiveMenu(activeMenu === job.id ? null : job.id)}
                    className="p-2 hover:bg-muted rounded-md transition-colors"
                  >
                    <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
                  </button>

                  {activeMenu === job.id && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setActiveMenu(null)}
                      />
                      <div className="absolute right-0 mt-1 w-48 bg-card border rounded-lg shadow-lg z-50 py-1">
                        <Link
                          href={`/dashboard/jobs/${job.id}/edit`}
                          className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted transition-colors"
                          onClick={() => setActiveMenu(null)}
                        >
                          <Edit className="h-4 w-4" />
                          Edit Job
                        </Link>
                        <Link
                          href={`/jobs/${job.slug}`}
                          target="_blank"
                          className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted transition-colors"
                          onClick={() => setActiveMenu(null)}
                        >
                          <ExternalLink className="h-4 w-4" />
                          View Public Page
                        </Link>
                        <button
                          onClick={() => {
                            setActiveMenu(null);
                            handleDeleteJob(job.id);
                          }}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-muted transition-colors w-full text-left"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete Job
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
