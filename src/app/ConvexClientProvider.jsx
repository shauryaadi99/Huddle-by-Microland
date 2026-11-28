"use client";

import { usePathname } from "next/navigation";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { CredsProvider } from "@/hooks/useCreds";
import Navbar from "@/components/Navbar";
import { SessionProvider } from "next-auth/react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL || "https://quiet-bullfrog-123.convex.cloud";
const convex = new ConvexReactClient(convexUrl);

export function ConvexClientProvider({ children }) {
  const pathname = usePathname();

  const isMyTeamsPage = pathname?.startsWith("/profile/myTeams/");
  return (
    <ConvexProvider client={convex}>
      <SessionProvider>
        <CredsProvider>
          <Navbar />
          <ToastContainer
            position={isMyTeamsPage ? "bottom-center" : "top-right"}
            theme="dark"
            toastStyle={{
              backgroundColor: "#111111",
              border: "1px solid #2A2A2A",
              color: "#FFFFFF",
            }}
          />
          {children}
        </CredsProvider>
      </SessionProvider>
    </ConvexProvider>
  );
}
