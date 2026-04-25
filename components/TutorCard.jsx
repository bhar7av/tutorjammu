import { formatWhatsAppLink, getInitials } from "@/lib/utils";

export default function TutorCard({ tutor }) {
  const whatsappLink = formatWhatsAppLink(
    tutor.whatsapp || tutor.phone,
    `Hi ${tutor.name}, I found you on TutorJammu and would like to inquire about tuition.`
  );

  return (
    <div className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Top accent bar */}
      <div className="h-1 bg-gradient-to-r from-primary to-orange-500" />

      <div className="p-6">
        {/* Header: Avatar + Name */}
        <div className="flex items-start gap-4 mb-4">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-light to-primary-dark flex items-center justify-center shrink-0 shadow-lg shadow-primary/30">
            <span className="text-white font-bold text-lg">
              {getInitials(tutor.name)}
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-gray-900 truncate flex items-center gap-2">
              {tutor.name}
              {tutor.isVerified && (
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 text-blue-600" title="Verified by Admin">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
            </h3>
            <div className="flex items-center gap-1.5 mt-1">
              <svg
                className="w-3.5 h-3.5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span className="text-sm text-gray-500">{tutor.area}</span>
            </div>
          </div>
        </div>

        {/* Subjects */}
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Subjects
          </p>
          <div className="flex flex-wrap gap-1.5">
            {tutor.subjects?.map((subject) => (
              <span
                key={subject}
                className="px-2.5 py-1 text-xs font-medium bg-indigo-50 text-primary-dark rounded-full"
              >
                {subject}
              </span>
            ))}
          </div>
        </div>

        {/* Classes */}
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Classes
          </p>
          <div className="flex flex-wrap gap-1.5">
            {tutor.classes?.map((cls) => (
              <span
                key={cls}
                className="px-2.5 py-1 text-xs font-medium bg-orange-50 text-orange-700 rounded-full"
              >
                {cls}
              </span>
            ))}
          </div>
        </div>

        {/* Experience */}
        {tutor.experience && (
          <div className="flex items-center gap-2 mb-5 text-sm text-gray-500">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{tutor.experience} experience</span>
          </div>
        )}

        {/* WhatsApp Button */}
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl shadow-sm hover:shadow-lg hover:shadow-green-200 transition-all duration-200"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
          </svg>
          Chat on WhatsApp
        </a>
      </div>
    </div>
  );
}
