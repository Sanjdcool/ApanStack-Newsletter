"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ArrowLeft, CreditCard, DollarSign, Users, TrendingUp, 
  Sparkles, ExternalLink, Play, ChevronRight, Lock
} from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

export default function PaidSubscriptionsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Navigation */}
      <DashboardHeader />
      
      <div className="flex flex-1">
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8">
        {/* Header Notice */}
        <div className="flex items-center justify-between mb-6 p-4 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
              <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <span className="font-medium text-gray-900 dark:text-white">Part of the <strong>Scale</strong> plan</span>
              <Link href="/dashboard/settings/billing" className="ml-2 text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1">
                Learn more <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-8 italic">*Not available on Scale free trial</p>

        {/* Hero Section */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Paid newsletters made simple
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            The most flexible, expansive toolkit for newsletter subscriptions, and we don&apos;t even take a cut of your revenue.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Button className="gap-2">
              <Sparkles className="h-4 w-4" />
              Upgrade to Scale
            </Button>
            <Button variant="outline" className="gap-2">
              <Play className="h-4 w-4" />
              Watch the video
            </Button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Recurring Revenue */}
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-r from-pink-400 to-purple-500 h-48 flex items-center justify-center">
              <div className="bg-white/90 dark:bg-gray-900/90 rounded-lg p-4 shadow-lg">
                <div className="flex items-center gap-4">
                  <TrendingUp className="h-8 w-8 text-pink-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                    <p className="text-2xl font-bold">$12,450</p>
                  </div>
                </div>
              </div>
            </div>
            <CardHeader>
              <CardTitle>Turn your audience into recurring revenue.</CardTitle>
              <CardDescription>
                Offer monthly or annual plans for your paid subscribers with seamless subscription management.
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Premium Content */}
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-r from-blue-400 to-cyan-500 h-48 flex items-center justify-center">
              <div className="bg-white/90 dark:bg-gray-900/90 rounded-lg p-4 shadow-lg">
                <div className="flex items-center gap-2">
                  <Lock className="h-6 w-6 text-blue-500" />
                  <span className="font-medium">Premium Content</span>
                </div>
              </div>
            </div>
            <CardHeader>
              <CardTitle>Gate your best content for subscribers.</CardTitle>
              <CardDescription>
                Create exclusive posts, early access content, and premium newsletters for paying members.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Stats Preview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <Card className="p-4 text-center">
            <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold">$0</p>
            <p className="text-sm text-muted-foreground">Platform fees</p>
          </Card>
          <Card className="p-4 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold">Unlimited</p>
            <p className="text-sm text-muted-foreground">Paid subscribers</p>
          </Card>
          <Card className="p-4 text-center">
            <CreditCard className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <p className="text-2xl font-bold">Stripe</p>
            <p className="text-sm text-muted-foreground">Payment processing</p>
          </Card>
          <Card className="p-4 text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-pink-500" />
            <p className="text-2xl font-bold">Real-time</p>
            <p className="text-sm text-muted-foreground">Analytics</p>
          </Card>
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Ready to start monetizing?</p>
          <Button size="lg" className="gap-2">
            Upgrade to Scale
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </main>
      </div>
    </div>
  );
}
