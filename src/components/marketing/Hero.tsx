"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";

export function Hero() {
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <section className="relative container mx-auto px-4 pt-24 pb-16 md:pt-32 md:pb-24 flex flex-col items-center text-center">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] max-w-[800px] h-[400px] bg-primary/20 rounded-full blur-[120px] pointer-events-none opacity-50 dark:opacity-30"></div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-3xl flex flex-col items-center relative z-10"
      >
        <motion.div variants={itemVariants} className="inline-flex items-center rounded-full border border-border/60 bg-surface/80 backdrop-blur-sm px-3 py-1 text-sm font-medium mb-6 shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-success mr-2 shadow-[0_0_8px_var(--color-success)]"></span>
          Knowra 1.0 Preview
        </motion.div>
        
        <motion.h1 variants={itemVariants} className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground mb-6">
          Learn deeply.<br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">Retain forever.</span>
        </motion.h1>
        
        <motion.p variants={itemVariants} className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
          A calm, intelligent platform designed to help you organize knowledge, practice retrieval, and master any subject through personalized spaced repetition.
        </motion.p>
        
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link 
            href="/register" 
            className={`${buttonVariants({ size: "lg", variant: "default" })} rounded-full w-full sm:w-auto font-medium shadow-md shadow-primary/20`}
          >
            Start Learning
          </Link>
          <Link 
            href="/learn" 
            className={`${buttonVariants({ size: "lg", variant: "outline" })} rounded-full w-full sm:w-auto font-medium bg-surface hover:bg-surface-muted backdrop-blur-sm shadow-sm`}
          >
            Explore Platform
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
