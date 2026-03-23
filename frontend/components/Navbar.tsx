import Link from "next/link";
import { ShoppingCart, User, Package } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full">
      <div className="container mx-auto max-w-7xl px-4 flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <Package className="h-6 w-6 text-primary" />
          <span className="font-bold text-xl tracking-tight">NexCart</span>
        </Link>
        <div className="flex bg-muted/50 rounded-full px-4 py-1.5 space-x-6 text-sm font-medium">
          <Link href="/products" className="transition-colors hover:text-primary">
            Catalog
          </Link>
          <Link href="/categories" className="transition-colors hover:text-primary">
            Categories
          </Link>
          <Link href="/deals" className="transition-colors hover:text-primary">
            Deals
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-2">
              <User className="h-4 w-4" />
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
