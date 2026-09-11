"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLMotionProps<"div"> {
  variant?: "default" | "accent" | "emergency" | "success";
  glow?: boolean;
  children: React.ReactNode;
}

export function Card({
  variant = "default",
  glow = false,
  className,
  children,
  ...props
}: CardProps) {
  const variantStyles = {
    default: "bg-white dark:bg-[#0F172A] border-slate-200/80 dark:border-slate-800 text-[#0B132B] dark:text-slate-100",
    accent: "bg-teal-500/10 border-teal-500/30 text-[#0B132B] dark:text-slate-100",
    emergency: "bg-[#E05252]/10 border-[#E05252]/30 text-[#E05252]",
    success: "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
  } as const;

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className={cn(
        "rounded-[1.8rem] p-5 border shadow-sm transition-all relative overflow-hidden",
        variantStyles[variant],
        glow && "shadow-[0_0_25px_rgba(13,148,136,0.15)]",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
