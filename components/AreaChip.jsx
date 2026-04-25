import Link from "next/link";

export default function AreaChip({ area, icon, description }) {
  return (
    <Link
      href={`/tutors?area=${encodeURIComponent(area)}`}
      className="group block bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-[0_8px_30px_rgb(91,69,243,0.12)] hover:-translate-y-2 hover:border-primary-light transition-all duration-300 relative overflow-hidden h-full"
    >
      {/* Decorative hover gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      
      <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300 relative z-10">{icon || "📍"}</div>
      <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors relative z-10">
        {area}
      </h3>
      {description && (
        <p className="text-sm text-gray-500 mt-2 relative z-10">{description}</p>
      )}
      <div className="mt-4 flex items-center gap-1 text-sm font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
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
