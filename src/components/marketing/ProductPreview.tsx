"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BrainCircuit, BookOpen, Clock, Target } from "lucide-react";

export function ProductPreview() {
  return (
    <section className="container mx-auto px-4 py-12 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="relative mx-auto max-w-5xl"
      >
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/5 to-transparent rounded-3xl blur-3xl" />

        <div className="rounded-2xl border border-border/50 bg-surface/50 backdrop-blur-sm p-4 md:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Main Panel */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold">Advanced Systems Architecture</h3>
                  <p className="text-sm text-muted-foreground">Current focus module</p>
                </div>
                <Badge variant="outline" className="w-fit bg-surface text-primary border-primary/20">In Progress</Badge>
              </div>

              <Card className="bg-background shadow-none border-border/50">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-start gap-4">
                    <div className="p-3 rounded-lg bg-primary/10 text-primary shrink-0">
                      <BrainCircuit className="w-6 h-6" />
                    </div>
                    <div className="space-y-2 flex-1">
                      <h4 className="font-semibold">Concept: CAP Theorem</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Consistency, Availability, and Partition Tolerance. A distributed system can only guarantee two of the three simultaneously.
                      </p>
                      <div className="pt-2 flex flex-wrap gap-2">
                        <Badge className="bg-success/10 text-white hover:bg-success/20 border-none shadow-none">
                          Understood
                        </Badge>
                        <Badge variant="secondary" className="bg-surface-muted text-white shadow-none">
                          Need Review
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="bg-background shadow-none border-border/50">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="p-2 rounded-full bg-warning/10 shrink-0">
                      <Clock className="w-5 h-5 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Due for Review</p>
                      <p className="text-2xl font-bold tracking-tight">14<span className="text-sm font-normal text-muted-foreground ml-1">items</span></p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-background shadow-none border-border/50">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="p-2 rounded-full bg-info/10 shrink-0">
                      <Target className="w-5 h-5 text-info" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Retention Rate</p>
                      <p className="text-2xl font-bold tracking-tight">92%</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Side Panel */}
            <div className="space-y-6">
              <Card className="bg-background shadow-none border-border/50 h-full">
                <CardHeader className="pb-4">
                  <CardTitle className="text-sm font-medium">Learning Path</CardTitle>
                  <CardDescription>Your weekly goal progress</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Distributed Systems</span>
                      <span className="font-medium">65%</span>
                    </div>
                    <Progress value={65} className="h-1.5" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Database Design</span>
                      <span className="font-medium">30%</span>
                    </div>
                    <Progress value={30} className="h-1.5" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Network Protocols</span>
                      <span className="font-medium">85%</span>
                    </div>
                    <Progress value={85} className="h-1.5" />
                  </div>

                  <div className="pt-6 border-t border-border/50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-medium truncate">Next Module</p>
                        <p className="text-xs text-muted-foreground truncate">Paxos Algorithm</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
