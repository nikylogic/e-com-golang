"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

// Temporary type definition
type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  date: string;
  stock: number;
  image_url: string;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    setCurrentTime(new Date());
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:8080/api/v1/products?search=${search}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data || []);
        }
      } catch (error) {
        console.error("Failed to fetch products", error);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handleAddToCart = async (productId: number) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first to add items to your cart!");
      return;
    }

    try {
      const res = await fetch("http://localhost:8080/api/v1/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ product_id: productId, date: Date.now().toString(), quantity: 1 }),
      });

      if (res.ok) {
        alert("Added to cart successfully!");
      } else {
        alert("Failed to add to cart.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Our Collection</h1>
          <p className="text-muted-foreground mt-2 text-lg">Browse our premium selection of products.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search products..."
            className="pl-10 h-11 rounded-full bg-background/50 border-primary/20 focus-visible:ring-primary/30"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <Card key={n} className="overflow-hidden border-0 shadow-sm animate-pulse">
              <div className="aspect-square bg-muted/40 w-full" />
              <CardHeader className="p-4 space-y-2">
                <div className="h-4 bg-muted/40 rounded w-2/3" />
                <div className="h-4 bg-muted/40 rounded w-1/2" />
              </CardHeader>
              <CardFooter className="p-4 pt-0">
                <div className="h-10 bg-muted/40 rounded w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 bg-muted/20 rounded-3xl border border-dashed">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold">No products found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search query.</p>
          {currentTime && (
            <p className="text-2xl font-bold text-primary mt-2">
              Time: {currentTime.toLocaleTimeString()}
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="group overflow-hidden border-primary/10 shadow-sm hover:shadow-md transition-all duration-300 hover:border-primary/30 flex flex-col">
              <div className="aspect-square bg-muted/30 relative overflow-hidden flex items-center justify-center p-6">
                {product.image_url ? (
                  <img src={product.image_url} alt={product.name} className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="text-muted-foreground/30 font-medium text-4xl select-none">IMAGE</div>
                )}
                {product.stock <= 5 && product.stock > 0 && (
                  <span className="absolute top-2 right-2 bg-destructive/10 text-destructive text-xs font-bold px-2 py-1 rounded-full">
                    Only {product.stock} left
                  </span>
                )}
                {product.stock === 0 && (
                  <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex items-center justify-center">
                    <span className="bg-background px-4 py-2 font-bold tracking-widest text-sm uppercase rounded-full shadow-lg">Out of Stock</span>
                  </div>
                )}

              </div>

              <CardHeader className="p-5 flex-1 space-y-1">
                <CardTitle className="text-lg font-bold line-clamp-1 group-hover:text-primary transition-colors">
                  {product.name}
                </CardTitle>
                <div className="text-xl font-bold text-foreground pt-1 flex items-center justify-between">
                  <span>
                    ${currentTime 
                      ? (parseFloat(product.price.toString()) * (currentTime.getMinutes() % 2 === 0 ? 0.95 : 1.05)).toFixed(2)
                      : parseFloat(product.price.toString()).toFixed(2)}
                  </span>
                  {currentTime && (
                    <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {currentTime.getMinutes() % 2 === 0 ? "5% OFF" : "5% HIKE"}
                    </span>
                  )}
                </div>
                <div className="text-sm text-muted-foreground pt-1">
                  {currentTime ? currentTime.toLocaleTimeString() : "Loading time..."}
                </div>
              </CardHeader>

              <CardFooter className="p-5 pt-0 mt-auto">
                <Button
                  className="w-full h-11 font-semibold group-hover:bg-primary transition-all shadow-none"
                  disabled={product.stock === 0}
                  onClick={() => handleAddToCart(product.id)}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Cart
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Need Package icon from lucide-react for empty state
import { Package } from "lucide-react";
