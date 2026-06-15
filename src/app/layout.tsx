import type { Metadata } from "next";
import "./globals.css";
import CustomCursor from "@/components/cursor/CustomCursor";
import ParticleBackground from "@/components/background/ParticleBackground";
import { ToastProvider } from "@/components/alerts/ToastProvider";
import AccessibilityProvider from "@/components/AccessibilityProvider";

export const metadata: Metadata = {
  title: "CareSync AI – Intelligent Patient Monitoring Platform",
  description: "Next-generation AI-powered healthcare monitoring with real-time analytics, predictive risk scoring, and computer vision patient monitoring.",
  keywords: "healthcare AI, patient monitoring, predictive analytics, hospital management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <CustomCursor />
        <ParticleBackground />
        <ToastProvider>
          <AccessibilityProvider>
            {children}
          </AccessibilityProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
