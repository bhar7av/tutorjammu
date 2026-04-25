import Link from "next/link";

export default function AreaChip({ area, icon, description }) {
  return (
    <Link
      href={`/tutors?area=${encodeURIComponent(area)}`}
      className="group block bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-2xl hover:shadow-blue-200 hover:-translate-y-2 hover:border-blue-200 transition-all duration-300 relative overflow-hidden"
    >
      {/* Decorative hover gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      
      <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300 relative z-10">{icon || "📍"}</div>
      <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors relative z-10">
        {area}
      </h3>
      {description && (
        <p className="text-sm text-gray-500 mt-2 relative z-10">{description}</p>
      )}
      <div className="mt-3 flex items-center gap-1 text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
        Browse tutors
        <svg
          className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </div>
    </Link>
  );
}
