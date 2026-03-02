"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  ArrowLeft, Search, Filter, Package, Receipt, ChevronDown
} from "lucide-react";
import { format } from "date-fns";
import DashboardHeader from "@/components/dashboard-header";
import DashboardSidebar from "@/components/dashboard-sidebar";

interface Order {
  id: string;
  customerEmail: string;
  customerName: string | null;
  amount: number;
  currency: string;
  status: string;
  productName: string;
  paidAt: string | null;
  createdAt: string;
}

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "redeemed">("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [orderType, setOrderType] = useState("all");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/monetize/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch {
      // Silently fail - orders will show empty state
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    // Filter by tab
    if (activeTab === "pending" && order.status !== "PENDING") return false;
    if (activeTab === "redeemed" && order.status !== "PAID") return false;
    
    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        order.customerEmail.toLowerCase().includes(query) ||
        order.customerName?.toLowerCase().includes(query) ||
        order.productName.toLowerCase().includes(query)
      );
    }
    
    return true;
  });

  const tabs = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "redeemed", label: "Redeemed" },
  ];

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
            <div className="mb-2">
              <h1 className="text-2xl md:text-3xl font-bold">Orders</h1>
            </div>
            <p className="text-muted-foreground mb-6">
              Manage your customer orders for your published products.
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

            {/* Search and Filter */}
            <div className="flex gap-3 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search orders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
              />
            </div>
            <div className="relative">
              <select
                value={orderType}
                onChange={(e) => setOrderType(e.target.value)}
                className="px-4 py-2 border rounded-md bg-background text-foreground appearance-none pr-8"
              >
                <option value="all">All types</option>
                <option value="subscription">Subscriptions</option>
                <option value="one-time">One-time</option>
                <option value="digital">Digital products</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Orders List */}
          {loading ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Loading orders...</p>
            </Card>
          ) : filteredOrders.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium">Customer</th>
                    <th className="text-left p-3 text-sm font-medium">Product</th>
                    <th className="text-left p-3 text-sm font-medium">Amount</th>
                    <th className="text-left p-3 text-sm font-medium">Status</th>
                    <th className="text-left p-3 text-sm font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/30">
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{order.customerName || "—"}</p>
                          <p className="text-sm text-muted-foreground">{order.customerEmail}</p>
                        </div>
                      </td>
                      <td className="p-3 text-sm">{order.productName}</td>
                      <td className="p-3 text-sm font-medium">
                        {order.currency} {(order.amount / 100).toFixed(2)}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          order.status === "PAID" 
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : order.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-3 text-sm text-muted-foreground">
                        {format(new Date(order.createdAt), "MMM d, yyyy")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Card className="p-12 text-center">
              <Receipt className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No orders</h3>
              <p className="text-muted-foreground">
                You don&apos;t have any orders at this time.
              </p>
            </Card>
          )}
        </div>
      </main>
      </div>
    </div>
  );
}
