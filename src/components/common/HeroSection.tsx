import { JSX } from "react";
import FramerMotion from "./FramerMotion";

interface IHeroSection {
  title: string;
  description: string;
  updatedAt?: string;
  children?: JSX.Element
}
export default function HeroSection({
  title,
  description,
  updatedAt,
  children
}: IHeroSection) {
  return (
    <section className="relative py-16 bg-gray-50">
      <div className="container-custom">
        <FramerMotion
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto"
        >
          <h1 className="font-serif text-4xl md:text-5xl text-gray-900 mb-6">
            {title}
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            {description}
          </p>
          {updatedAt && <div className="text-sm text-gray-500">
            {updatedAt}
          </div>}
          {children && children}
        </FramerMotion>
      </div>
    </section>
  )
}
