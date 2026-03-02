"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

export default function SubscriberImportForm() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/subscribers/import", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Import failed");
        return;
      }

      setResult(data);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      setError("Network error — please try again");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Upload CSV File</CardTitle>
          <CardDescription>Import your existing subscriber list</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="csv-file">CSV File</Label>
            <Input
              ref={inputRef}
              id="csv-file"
              type="file"
              accept=".csv"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setResult(null);
                setError(null);
              }}
            />
            <p className="text-xs text-muted-foreground">
              File should contain columns: email (required), name (optional)
            </p>
          </div>

          <div className="border rounded-lg p-4 bg-muted/50">
            <h4 className="font-medium mb-2">CSV Format Example:</h4>
            <pre className="text-xs bg-background p-3 rounded border">
{`email,name
john@example.com,John Doe
jane@example.com,Jane Smith
subscriber@example.com,`}
            </pre>
          </div>

          {/* Result feedback */}
          {result && (
            <div className="flex items-start gap-3 p-4 rounded-lg border bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-900">
              <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-green-800 dark:text-green-300">
                  Import complete — {result.imported} subscriber{result.imported !== 1 ? "s" : ""} added
                </p>
                {result.skipped > 0 && (
                  <p className="text-green-700 dark:text-green-400 mt-1">
                    {result.skipped} skipped (duplicate or invalid)
                  </p>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-lg border bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-900">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
              <p className="text-sm font-medium text-red-800 dark:text-red-300">{error}</p>
            </div>
          )}

          <div className="flex gap-4">
            <Button onClick={handleSubmit} disabled={!file || uploading}>
              {uploading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              {uploading ? "Importing..." : "Upload & Import"}
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/subscribers">Cancel</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
