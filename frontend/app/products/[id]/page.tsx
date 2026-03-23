"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowLeft, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";


export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`http://localhost:8080/api/v1/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first to add items to your cart!");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("http://localhost:8080/api/v1/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ product_id: Number(id), quantity: 1 }),
      });

      if (res.ok) {
        alert("Added to cart successfully!");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-16 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  if (!product) return <div className="container mx-auto px-4 py-16 text-center text-xl font-bold">Product not found</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Link href="/products" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Catalog
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
        <div className="bg-muted/30 rounded-3xl aspect-square flex items-center justify-center p-8 overflow-hidden relative">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="object-cover w-full h-full rounded-2xl shadow-sm" />
          ) : (
            <span className="text-4xl font-bold text-muted-foreground/30">IMAGE</span>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex items-center justify-center">
              <span className="bg-background px-6 py-3 font-bold tracking-widest text-lg uppercase rounded-full shadow-lg">Out of Stock</span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center space-y-8">
          <div>
            <div className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-widest mb-4 bg-primary/5 text-primary">
              Premium Collection
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">{product.name}</h1>
            <p className="text-3xl font-bold text-primary">${parseFloat(product.price)}</p>
            <p className="text-2x1 font-bold text-primary">{Date.now().toString()}</p>
            <p className="text-2x1 font-bold text-primary">{Date.now().toString()}</p>
          </div>

          <p className="text-lg text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          <div className="flex items-center gap-6 py-4 border-y">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <Truck className="h-5 w-5 text-green-600" />
              </div>
              <div className="text-sm font-medium leading-none">
                <p>Free Delivery</p>
                <p className="text-muted-foreground text-xs mt-1">2-3 Business Days</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-sm font-medium leading-none">
                <p>2 Year Warranty</p>
                <p className="text-muted-foreground text-xs mt-1">Full Coverage</p>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Button
              size="lg"
              className="w-full h-14 text-lg rounded-full font-semibold shadow-xl shadow-primary/20"
              onClick={handleAddToCart}
              disabled={product.stock === 0 || adding}
            >
              {adding ? (
                <div className="flex items-center"><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div> Adding...</div>
              ) : (
                <><ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart</>
              )}
            </Button>
            <p className="text-center text-sm text-muted-foreground mt-4">
              {product.stock > 0 ? (
                <span className={product.stock <= 5 ? "text-destructive font-bold" : ""}>
                  {product.stock} items left in stock
                </span>
              ) : "Currently unavailable"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
