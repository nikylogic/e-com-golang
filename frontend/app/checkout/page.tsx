"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, CreditCard } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate real delay for premium feel
    setTimeout(async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch("http://localhost:8080/api/v1/orders/checkout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ payment_method: "mock" }),
        });

        if (res.ok) {
          setSuccess(true);
        } else {
          const errData = await res.json();
          alert(`Checkout failed: ${errData.error}`);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        setLoading(false);
      }
    }, 1500);
  };

  if (success) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-md">
          <div className="h-24 w-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 animate-in zoom-in duration-500">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-green-600">Payment Successful!</h1>
          <p className="text-muted-foreground text-lg">
            Thank you for your purchase. Your order has been placed and is being processed.
          </p>
          <div className="pt-6">
            <Link href="/products">
              <Button size="lg" className="rounded-full px-8 h-12">Continue Shopping</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8 text-center">Secure Checkout</h1>
      
      <form onSubmit={handleCheckout}>
        <div className="space-y-8">
          {/* Shipping Info Mock */}
          <Card>
            <CardHeader>
              <CardTitle>Shipping Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input required defaultValue="John" />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input required defaultValue="Doe" />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label>Address</Label>
                <Input required defaultValue="123 Premium Way" />
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Input required defaultValue="San Francisco" />
              </div>
              <div className="space-y-2">
                <Label>ZIP Code</Label>
                <Input required defaultValue="94107" />
              </div>
            </CardContent>
          </Card>

          {/* Payment Info Mock */}
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Payment Method (Mock)
              </CardTitle>
              <CardDescription>
                This is a mock implementation. No real payment will be processed.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 opacity-50 pointer-events-none">
                <Label>Card Number</Label>
                <Input defaultValue="•••• •••• •••• 4242" />
              </div>
              <div className="grid grid-cols-2 gap-4 opacity-50 pointer-events-none">
                <div className="space-y-2">
                  <Label>Expiry Date</Label>
                  <Input defaultValue="12/26" />
                </div>
                <div className="space-y-2">
                  <Label>CVC</Label>
                  <Input defaultValue="123" />
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-primary/5 pt-4">
              <Button type="submit" size="lg" className="w-full h-14 text-lg rounded-xl" disabled={loading}>
                {loading ? (
                  <span className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Processing Payment...
                  </span>
                ) : (
                  "Pay Now"
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </form>
    </div>
  );
}
