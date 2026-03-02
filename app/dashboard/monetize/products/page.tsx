"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, CreditCard, DollarSign, Users, AlertTriangle, ExternalLink,
  Plus, Package, Check
} from "lucide-react";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

interface Product {
  id: string;
  name: string;
  price: number;
  currency: string;
  type: string;
  status: string;
  createdAt: string;
}

export default function ProductsOverviewPage() {
  const [activeTab, setActiveTab] = useState<"all" | "draft" | "live" | "archived">("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [country, setCountry] = useState("United States");
  const [paymentConnected, setPaymentConnected] = useState(false);

  useEffect(() => {
    // Fetch products
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/monetize/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch {
      // Silently fail - products will show empty state
    } finally {
      setLoading(false);
    }
  };

  const handleConnectStripe = () => {
    // Redirect to Stripe Connect
    window.open("https://connect.stripe.com/oauth/authorize", "_blank");
  };

  const handleConnectRazorpay = () => {
    // Redirect to Razorpay setup
    window.open("https://razorpay.com/", "_blank");
  };

  const tabs = [
    { value: "all", label: "All" },
    { value: "draft", label: "Draft" },
    { value: "live", label: "Live" },
    { value: "archived", label: "Archived" },
  ];

  const isIndianCountry = country === "India";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Navigation */}
      <DashboardHeader />
      
      <div className="flex flex-1">
        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-4xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl md:text-3xl font-bold">Products</h1>
              <Button disabled={!paymentConnected}>
                <Plus className="h-4 w-4 mr-2" />
                New product
              </Button>
            </div>
            <p className="text-muted-foreground mb-6">
              Create and manage products for your audience to purchase.{" "}
              <Link href="#" className="text-foreground hover:underline inline-flex items-center gap-1">
                Submit Feedback <ExternalLink className="h-3 w-3" />
              </Link>
            </p>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 border-b">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value as typeof activeTab)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.value
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Configure Products Card */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Configure Products</CardTitle>
                <CardDescription>
                  Create and manage your product catalog so your audience can purchase your products.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Payment Gateway Setup */}
              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-6">
                <div className="flex items-start gap-3 mb-4">
                  <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-amber-800 dark:text-amber-200">
                      {isIndianCountry ? "Razorpay Account" : "Stripe Account"}
                    </h3>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                      In order to sell digital products to your subscribers, you need to connect a {isIndianCountry ? "Razorpay" : "Stripe"} account to Apnastack. This allows you to process payments securely and manage your product sales.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="country" className="text-amber-800 dark:text-amber-200">Country *</Label>
                    <select
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="mt-1 w-full p-2 border rounded-md bg-white dark:bg-gray-900 text-foreground"
                    >
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Canada">Canada</option>
                      <option value="Australia">Australia</option>
                      <option value="India">India</option>
                      <option value="Germany">Germany</option>
                      <option value="France">France</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="flex justify-end">
                    {isIndianCountry ? (
                      <Button onClick={handleConnectRazorpay} className="bg-blue-600 hover:bg-blue-700">
                        Connect to Razorpay
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Button>
                    ) : (
                      <Button onClick={handleConnectStripe} className="bg-purple-600 hover:bg-purple-700">
                        Connect to Stripe
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Products List */}
          {paymentConnected && products.length > 0 ? (
            <div className="space-y-4">
              {products.map((product) => (
                <Card key={product.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-muted rounded-lg">
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{product.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {product.currency} {(product.price / 100).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        product.status === "LIVE" 
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                      }`}>
                        {product.status}
                      </span>
                      <Button variant="outline" size="sm">Edit</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : paymentConnected ? (
            <Card className="p-8 text-center">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No products yet</h3>
              <p className="text-muted-foreground mb-4">Create your first product to start selling.</p>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Product
              </Button>
            </Card>
          ) : null}

          {/* Payment Gateway Info Cards */}
          <div className="grid md:grid-cols-2 gap-4 mt-8">
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <CreditCard className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="font-semibold">Stripe</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Best for US, Europe, and most international customers. Low fees and easy setup.
              </p>
              <ul className="text-sm space-y-1">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" />
                  2.9% + $0.30 per transaction
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" />
                  135+ currencies supported
                </li>
              </ul>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <CreditCard className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-semibold">Razorpay</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Best for Indian customers. Supports UPI, cards, netbanking, and wallets.
              </p>
              <ul className="text-sm space-y-1">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" />
                  2% per transaction (domestic)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" />
                  UPI, Cards, Netbanking, Wallets
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
