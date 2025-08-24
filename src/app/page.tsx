"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    } else if (!loading && !user) {
      router.push("/auth/login");
    }
  }, [user, loading, router]);

  return <div>Loading...</div>;
}
