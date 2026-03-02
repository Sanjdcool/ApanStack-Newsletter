"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, Search, Plus, Tag, X, ChevronDown, Percent, DollarSign, Calendar
} from "lucide-react";
import { format } from "date-fns";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

interface Discount {
  id: string;
  name: string;
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  status: string;
  usedCount: number;
  maxUses: number | null;
  expiresAt: string | null;
  createdAt: string;
}

interface Product {
  id: string;
  name: string;
}

export default function DiscountsPage() {
  const [activeTab, setActiveTab] = useState<"all" | "active" | "inactive" | "expired" | "deleted">("all");
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  
  // Side panel state
  const [showCreatePanel, setShowCreatePanel] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    type: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    value: 0,
    firstTimeOnly: false,
    productId: "",
    expiresAt: "",
    maxUses: "",
  });

  useEffect(() => {
    fetchDiscounts();
    fetchProducts();
  }, []);

  const fetchDiscounts = async () => {
    try {
      const res = await fetch("/api/monetize/discounts");
      if (res.ok) {
        const data = await res.json();
        setDiscounts(data.discounts || []);
      }
    } catch {
      // Silently fail - discounts will show empty state
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/monetize/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch {
      // Silently fail - products will use empty array
    }
  };

  const handleCreateDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.code.trim()) {
      setError("Discount name and code are required");
      return;
    }

    if (formData.value <= 0 || (formData.type === "PERCENTAGE" && formData.value > 100)) {
      setError(formData.type === "PERCENTAGE" ? "Enter a percentage between 1 and 100" : "Enter a valid amount");
      return;
    }

    setCreating(true);
    setError("");

    try {
      const res = await fetch("/api/monetize/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          maxUses: formData.maxUses ? parseInt(formData.maxUses) : null,
          expiresAt: formData.expiresAt || null,
        }),
      });

      if (res.ok) {
        await fetchDiscounts();
        setShowCreatePanel(false);
        setFormData({
          name: "",
          code: "",
          type: "PERCENTAGE",
          value: 0,
          firstTimeOnly: false,
          productId: "",
          expiresAt: "",
          maxUses: "",
        });
      } else {
        const data = await res.json();
        setError(data.error || "Failed to create discount");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const filteredDiscounts = discounts.filter((discount) => {
    // Filter by tab
    if (activeTab === "active" && discount.status !== "ACTIVE") return false;
    if (activeTab === "inactive" && discount.status !== "INACTIVE") return false;
    if (activeTab === "expired" && discount.status !== "EXPIRED") return false;
    if (activeTab === "deleted" && discount.status !== "DELETED") return false;
    
    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        discount.name.toLowerCase().includes(query) ||
        discount.code.toLowerCase().includes(query)
      );
    }
    
    return true;
  });

  const tabs = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
    { value: "expired", label: "Expired" },
    { value: "deleted", label: "Deleted" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background relative">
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
              <h1 className="text-2xl md:text-3xl font-bold">Discount codes</h1>
              <Button onClick={() => setShowCreatePanel(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New discount code
              </Button>
            </div>
            <p className="text-muted-foreground mb-6">
              Create and manage discount codes for your published products.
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

            {/* Search and Sort */}
            <div className="flex gap-3 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search discount codes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="relative">
                <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border rounded-md bg-background text-foreground appearance-none pr-8"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="most-used">Most used</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Discounts List */}
          {loading ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Loading discounts...</p>
            </Card>
          ) : filteredDiscounts.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium">Discount</th>
                    <th className="text-left p-3 text-sm font-medium">Code</th>
                    <th className="text-left p-3 text-sm font-medium">Value</th>
                    <th className="text-left p-3 text-sm font-medium">Used</th>
                    <th className="text-left p-3 text-sm font-medium">Status</th>
                    <th className="text-left p-3 text-sm font-medium">Expires</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredDiscounts.map((discount) => (
                    <tr key={discount.id} className="hover:bg-muted/30">
                      <td className="p-3 font-medium">{discount.name}</td>
                      <td className="p-3">
                        <code className="px-2 py-1 bg-muted rounded text-sm">{discount.code}</code>
                      </td>
                      <td className="p-3 text-sm">
                        {discount.type === "PERCENTAGE" 
                          ? `${discount.value}%` 
                          : `$${(discount.value / 100).toFixed(2)}`
                        }
                      </td>
                      <td className="p-3 text-sm text-muted-foreground">
                        {discount.usedCount}{discount.maxUses ? ` / ${discount.maxUses}` : ""}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          discount.status === "ACTIVE" 
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : discount.status === "INACTIVE"
                            ? "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                            : discount.status === "EXPIRED"
                            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                        }`}>
                          {discount.status}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-muted-foreground">
                        {discount.expiresAt 
                          ? format(new Date(discount.expiresAt), "MMM d, yyyy") 
                          : "Never"
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Card className="p-12 text-center">
              <Tag className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No discount codes</h3>
              <p className="text-muted-foreground">
                You don&apos;t have any discount codes at this time.
              </p>
            </Card>
          )}
        </div>
      </main>
      </div>

      {/* Create Discount Side Panel */}
      {showCreatePanel && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/30 z-40"
            onClick={() => setShowCreatePanel(false)}
          />
          
          {/* Side Panel */}
          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l shadow-xl z-50 overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">New discount code</h2>
                <button
                  onClick={() => setShowCreatePanel(false)}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleCreateDiscount} className="space-y-6">
                {/* Discount Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">Discount name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Summer Sale 2025"
                  />
                  <p className="text-xs text-muted-foreground">
                    A user-friendly name for this discount (max 40 characters)
                  </p>
                </div>

                {/* Promotion Code */}
                <div className="space-y-2">
                  <Label htmlFor="code">Promotion code *</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="SUMMER2025"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter a custom code (max 50 characters, letters and numbers only)
                  </p>
                </div>

                {/* First Time Only */}
                <div className="flex items-center justify-between py-3 border-y">
                  <div>
                    <p className="font-medium">First time transaction only</p>
                    <p className="text-sm text-muted-foreground">
                      Only apply this discount to the first time a customer makes a transaction
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, firstTimeOnly: !formData.firstTimeOnly })}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      formData.firstTimeOnly ? "bg-primary" : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                      formData.firstTimeOnly ? "translate-x-6" : "translate-x-0.5"
                    }`} />
                  </button>
                </div>

                {/* Products */}
                <div className="space-y-2">
                  <Label htmlFor="products">Products</Label>
                  <select
                    id="products"
                    value={formData.productId}
                    onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                    className="w-full p-2 border rounded-md bg-background text-foreground"
                  >
                    <option value="">All products</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-muted-foreground">
                    Select the products that this discount will apply to
                  </p>
                </div>

                {/* Discount Type */}
                <div className="space-y-3">
                  <Label>Discount type *</Label>
                  <div className="space-y-2">
                    <label 
                      className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                        formData.type === "PERCENTAGE" ? "border-pink-500 bg-pink-50/50 dark:bg-pink-950/20" : "hover:bg-muted/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="discountType"
                        checked={formData.type === "PERCENTAGE"}
                        onChange={() => setFormData({ ...formData, type: "PERCENTAGE" })}
                        className="mt-1 accent-pink-500"
                      />
                      <div>
                        <p className="font-medium">Percentage</p>
                        <p className="text-sm text-muted-foreground">
                          Discount as a percentage of the product price
                        </p>
                      </div>
                    </label>
                    <label 
                      className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                        formData.type === "FIXED" ? "border-pink-500 bg-pink-50/50 dark:bg-pink-950/20" : "hover:bg-muted/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="discountType"
                        checked={formData.type === "FIXED"}
                        onChange={() => setFormData({ ...formData, type: "FIXED" })}
                        className="mt-1 accent-pink-500"
                      />
                      <div>
                        <p className="font-medium">Fixed amount</p>
                        <p className="text-sm text-muted-foreground">
                          Discount as a fixed dollar amount
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Discount Value */}
                <div className="space-y-2">
                  <Label htmlFor="value">
                    {formData.type === "PERCENTAGE" ? "Discount percentage *" : "Discount amount *"}
                  </Label>
                  <div className="relative">
                    <Input
                      id="value"
                      type="number"
                      min={0}
                      max={formData.type === "PERCENTAGE" ? 100 : undefined}
                      value={formData.value || ""}
                      onChange={(e) => setFormData({ ...formData, value: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                      className="pr-8"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {formData.type === "PERCENTAGE" ? "%" : "$"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formData.type === "PERCENTAGE" 
                      ? "Enter a percentage between 1 and 100"
                      : "Enter the discount amount in dollars"
                    }
                  </p>
                </div>

                {/* Max Uses */}
                <div className="space-y-2">
                  <Label htmlFor="maxUses">Usage limit (optional)</Label>
                  <Input
                    id="maxUses"
                    type="number"
                    min={1}
                    value={formData.maxUses}
                    onChange={(e) => setFormData({ ...formData, maxUses: e.target.value })}
                    placeholder="Unlimited"
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum number of times this code can be used
                  </p>
                </div>

                {/* Expiration Date */}
                <div className="space-y-2">
                  <Label htmlFor="expiresAt">Expiration date (optional)</Label>
                  <Input
                    id="expiresAt"
                    type="date"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground">
                    Leave empty for no expiration
                  </p>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
                    {error}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreatePanel(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={creating}
                    className="flex-1"
                  >
                    {creating ? "Creating..." : "Create discount code"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
