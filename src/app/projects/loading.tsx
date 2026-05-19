export default function ProjectsLoading() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin projects-spinner" />
        <p className="text-sm text-gray-400 tracking-wide">Loading…</p>
      </div>
    </div>
  );
}
