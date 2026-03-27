"use client";
import ComingSoonOverlay from "@/components/ui/ComingSoonOverlay";
import { Layers, Palette, Star } from "lucide-react";

const placeholderRooms = [
  {
    title: "Modern Minimalist Living",
    style: "Minimalist",
    room: "Living Room",
  },
  {
    title: "Warm Scandinavian Bedroom",
    style: "Scandinavian",
    room: "Bedroom",
  },
  {
    title: "Contemporary Dining Space",
    style: "Contemporary",
    room: "Dining Room",
  },
  { title: "Executive Home Office", style: "Modern", room: "Office" },
  { title: "Coastal Outdoor Retreat", style: "Coastal", room: "Outdoor" },
  { title: "Refined Entryway Collection", style: "Classic", room: "Entryway" },
];

export default function CustomProjectsWrapper() {
  return (
    <ComingSoonOverlay
      title="Custom Projects"
      subtitle="Coming Soon"
      description="Discover our curated collection of fully styled, ready-to-go room projects. Each space is thoughtfully designed and handpicked — from statement pieces to finishing touches."
      icon={Layers}
      features={[
        {
          icon: Star,
          title: "Ready-to-Go Rooms",
          desc: "Complete room setups styled by our design team, ready for you to bring home.",
        },
        {
          icon: Palette,
          title: "Curated Aesthetics",
          desc: "Each project is crafted around a cohesive style — from minimalist to bold luxury.",
        },
        {
          icon: Layers,
          title: "Every Room Type",
          desc: "Living rooms, bedrooms, offices, and more — styled for modern Dubai living.",
        },
      ]}
      backgroundContent={
        <div className="p-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {placeholderRooms.map((room) => (
            <div
              key={room.title}
              className="bg-white rounded-lg shadow-sm overflow-hidden"
            >
              <div className="h-48 bg-gray-200" />
              <div className="p-4">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
                  {room.style} · {room.room}
                </p>
                <h3 className="font-medium text-gray-900">{room.title}</h3>
              </div>
            </div>
          ))}
        </div>
      }
      notificationMessage="Be among the first to explore our styled room projects"
      showForm={false}
    />
  );
}
