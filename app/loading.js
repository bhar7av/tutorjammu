export default function Loading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center">
      <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6 shadow-sm"></div>
      <h2 className="text-xl font-bold text-gray-700 tracking-tight animate-pulse">Loading...</h2>
      <p className="text-gray-400 mt-2 text-sm">Please wait while we fetch the content.</p>
    </div>
  );
}
