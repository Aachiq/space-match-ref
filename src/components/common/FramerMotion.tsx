"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import { ReactNode } from "react";

interface FramerMotionProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
}

export default function FramerMotion({ children, ...motionProps }: FramerMotionProps) {
  return <motion.div {...motionProps}>{children}</motion.div>;
}
