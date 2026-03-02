import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - Get user's payout methods and transactions
export async function GET(request: NextRequest) {
    try {
        const session = await getSession();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const [methods, transactions] = await Promise.all([
            prisma.payoutMethod.findMany({
                where: { userId: session.user.id },
                orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
            }),
            prisma.payoutTransaction.findMany({
                where: { userId: session.user.id },
                orderBy: { createdAt: "desc" },
                take: 50,
            }),
        ]);

        // Calculate balance (sum of completed payments minus withdrawals)
        const balanceResult = await prisma.payoutTransaction.aggregate({
            where: {
                userId: session.user.id,
                status: "COMPLETED",
            },
            _sum: {
                amount: true,
            },
        });

        return NextResponse.json({
            methods,
            transactions,
            balance: balanceResult._sum.amount || 0,
        });
    } catch (error) {
        console.error("Error fetching payout data:", error);
        return NextResponse.json(
            { error: "Failed to fetch payout data" },
            { status: 500 }
        );
    }
}

// POST - Add or update payout method
export async function POST(request: NextRequest) {
    try {
        const session = await getSession();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { type, ...data } = body;

        if (!type) {
            return NextResponse.json(
                { error: "Payment method type is required" },
                { status: 400 }
            );
        }

        // Validate based on type
        if (type === "bank_transfer") {
            if (!data.accountHolderName || !data.bankName || !data.accountNumber || !data.ifscCode) {
                return NextResponse.json(
                    { error: "Account holder name, bank name, account number, and IFSC code are required" },
                    { status: 400 }
                );
            }
        }

        if (type === "upi") {
            if (!data.upiId) {
                return NextResponse.json(
                    { error: "UPI ID is required" },
                    { status: 400 }
                );
            }
            // Validate UPI ID format
            if (!data.upiId.includes("@")) {
                return NextResponse.json(
                    { error: "Invalid UPI ID format" },
                    { status: 400 }
                );
            }
        }

        // Check if this is the first payment method
        const existingMethods = await prisma.payoutMethod.count({
            where: { userId: session.user.id },
        });

        const method = await prisma.payoutMethod.create({
            data: {
                userId: session.user.id,
                type,
                isPrimary: existingMethods === 0, // First method is primary
                isVerified: false,
                // Bank transfer fields
                bankName: data.bankName,
                accountNumber: data.accountNumber,
                accountHolderName: data.accountHolderName,
                ifscCode: data.ifscCode,
                branchName: data.branchName,
                // UPI
                upiId: data.upiId,
                // Stripe
                stripeAccountId: data.stripeAccountId,
                // Razorpay
                razorpayAccountId: data.razorpayAccountId,
            },
        });

        return NextResponse.json({ method }, { status: 201 });
    } catch (error) {
        console.error("Error adding payout method:", error);
        return NextResponse.json(
            { error: "Failed to add payout method" },
            { status: 500 }
        );
    }
}

// DELETE - Remove payout method
export async function DELETE(request: NextRequest) {
    try {
        const session = await getSession();
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const methodId = searchParams.get("id");

        if (!methodId) {
            return NextResponse.json(
                { error: "Method ID is required" },
                { status: 400 }
            );
        }

        // Verify ownership
        const method = await prisma.payoutMethod.findFirst({
            where: {
                id: methodId,
                userId: session.user.id,
            },
        });

        if (!method) {
            return NextResponse.json(
                { error: "Method not found" },
                { status: 404 }
            );
        }

        await prisma.payoutMethod.delete({
            where: { id: methodId },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting payout method:", error);
        return NextResponse.json(
            { error: "Failed to delete payout method" },
            { status: 500 }
        );
    }
}
