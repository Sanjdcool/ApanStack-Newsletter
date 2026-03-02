"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download } from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

export default function ExportPage() {
  const router = useRouter();
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    // TODO: Implement export functionality
    setTimeout(() => {
      setExporting(false);
      alert("Export functionality coming soon!");
    }, 1000);
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <DashboardHeader userEmail={undefined} />

      <div className="flex flex-1">
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 bg-background">
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Export Data</h1>
            <p className="text-muted-foreground">
              Export your posts, subscriber list, and related data
            </p>
          </div>

          <div className="max-w-2xl">
            <Card>
              <CardHeader>
                <CardTitle>Request Data Export</CardTitle>
                <CardDescription>
                  Download a copy of all your data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">What will be exported:</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>All published and draft posts</li>
                    <li>Subscriber list with email addresses</li>
                    <li>Campaign history and statistics</li>
                    <li>Publication settings and metadata</li>
                  </ul>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg text-sm text-muted-foreground">
                  <p className="mb-1">
                    Your export will be delivered as a ZIP file containing CSV files for each data type.
                    Exports are typically ready within a few minutes, but may take longer for larger datasets.
                  </p>
                </div>

                <Button 
                  onClick={handleExport} 
                  disabled={exporting}
                  className="w-full"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {exporting ? "Preparing Export..." : "Request Export (Coming Soon)"}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  Export functionality is currently under development
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
