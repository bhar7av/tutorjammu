import Link from "next/link";
import { FadeInUp } from "@/components/AnimatedSection";

export const metadata = {
  title: "Page Not Found | Tutor Nest JK",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 px-4 sm:px-6 lg:px-8">
      <FadeInUp className="max-w-md w-full text-center">
        <div className="text-8xl mb-8">🤔</div>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
          Page Not Found
        </h1>
        <p className="text-lg text-gray-500 mb-8">
          Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved or deleted.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="px-8 py-3 bg-primary text-white font-bold rounded-full hover:bg-primary-dark transition-all duration-300 shadow-md hover:shadow-lg"
          >
            Go Home
          </Link>
          <Link
            href="/tutors"
            className="px-8 py-3 bg-white text-gray-700 font-bold border border-gray-200 rounded-full hover:bg-gray-50 transition-all duration-300 shadow-sm"
          >
            Find Tutors
          </Link>
        </div>
      </FadeInUp>
    </div>
  );
}
