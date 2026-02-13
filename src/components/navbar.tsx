"use client";

import Link from 'next/link';
import { useState } from 'react';
import { Search, LayoutDashboard, Menu, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { user } = useUser();
  const auth = useAuth();

  const handleSignOut = () => {
    signOut(auth);
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-headline font-bold text-secondary">
              LAWSEN <span className="text-primary">HUB</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">Collections</Link>
            <Link href="/designs" className="text-sm font-medium hover:text-primary transition-colors">Designs</Link>
            <Link href="/blog" className="text-sm font-medium hover:text-primary transition-colors">Blog</Link>
            {user && (
              <Link href="/upload" className="flex items-center space-x-1 text-sm font-medium text-secondary bg-primary/20 px-3 py-1.5 rounded-full hover:bg-primary/30 transition-colors">
                <LayoutDashboard className="w-4 h-4" />
                <span>Manage Hub</span>
              </Link>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-4">
            <div className={`transition-all duration-300 flex items-center ${isSearchOpen ? 'w-48 sm:w-64' : 'w-10 overflow-hidden'}`}>
              {isSearchOpen ? (
                <div className="flex items-center w-full">
                  <Input 
                    autoFocus
                    placeholder="Search Heritage..." 
                    className="h-9"
                    onBlur={() => setIsSearchOpen(false)}
                  />
                </div>
              ) : (
                <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)}>
                  <Search className="w-5 h-5" />
                </Button>
              )}
            </div>

            <div className="hidden md:block">
              {user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.photoURL || ""} alt={user.displayName || "Manager"} />
                        <AvatarFallback><ShieldCheck className="w-4 h-4 text-primary" /></AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="right" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Hub Manager</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.email || "Curator Mode"}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/upload">Dashboard</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut}>
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="w-6 h-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="bg-background">
                  <SheetHeader className="text-left mb-6">
                    <SheetTitle className="font-headline text-2xl text-secondary">
                      LAWSEN <span className="text-primary">HUB</span>
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col space-y-6">
                    <Link href="/" className="text-xl font-headline font-bold">Collections</Link>
                    <Link href="/designs" className="text-xl font-headline font-bold">Designs</Link>
                    <Link href="/blog" className="text-xl font-headline font-bold">Blog</Link>
                    {user && (
                      <>
                        <Link href="/upload" className="text-xl font-headline font-bold text-primary">Management</Link>
                        <Button variant="destructive" onClick={handleSignOut} className="w-full">Log Out</Button>
                      </>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}