"use client";

import { motion } from "framer-motion";
import { staggerContainer } from "@/lib/motion/staggerVariants";

interface StaggeredGridProps {
  children: React.ReactNode;
}

export const StaggeredGrid = ({ children }: StaggeredGridProps) => {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max"
    >
      {children}
    </motion.div>
  );
};
