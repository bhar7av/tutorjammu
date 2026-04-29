// ─── Areas in J&K ───────────────────────────────────────────
export const AREAS = [
  "Gandhi Nagar",
  "Trikuta Nagar",
  "Janipur",
  "Bakshi Nagar",
  "Talab Tillo",
  "Channi Himmat",
  "Rehari",
  "Amphalla",
  "Kachi Chawni",
  "Residency Road",
  "Jewel Chowk",
  "Pacca Danga",
  "Nanak Nagar",
  "Shastri Nagar",
  "Sainik Colony",
  "Udhampur",
  "Ramnagar",
  "Chenani",
  "Rehmbal",
  "Rajbagh",
  "Hyderpora",
  "Sanat Nagar",
  "Karan Nagar",
  "Barzulla",
  "Parray Pora",
  "Jawahar Nagar",
  "Gogji Bagh",
  "Anantnag",
  "Baramulla",
  "Sopore",
  "Pulwama",
];

// ─── Popular areas (shown on homepage) ──────────────────────
export const POPULAR_AREAS = [
  {
    name: "Gandhi Nagar",
    description: "One of Jammu's largest residential areas",
    icon: "🏘️",
  },
  {
    name: "Rajbagh",
    description: "Premier residential hub in Srinagar",
    icon: "🏙️",
  },
  {
    name: "Janipur",
    description: "Well-connected educational hub in Jammu",
    icon: "📚",
  },
  {
    name: "Hyderpora",
    description: "Rapidly growing area in Srinagar",
    icon: "📍",
  },
  {
    name: "Sanat Nagar",
    description: "Well-established residential area in Srinagar",
    icon: "🏠",
  },
];

// ─── Subjects ────────────────────────────────────────────────
export const SUBJECTS = [
  "Mathematics",
  "Science",
  "English",
  "Hindi",
  "Social Science",
  "Computer Science",
  "Physics",
  "Chemistry",
  "Biology",
  "Accountancy",
  "Economics",
  "Business Studies",
];

// ─── Skills ──────────────────────────────────────────────────
export const SKILLS = [
  "Baking",
  "Knitting",
  "Numerology",
  "Cooking",
  "Photography",
  "Digital Marketing",
  "Yoga",
  "Guitar",
  "Piano",
  "Chess",
  "Painting",
  "Public Speaking",
  "Dance",
  "Makeup Artistry",
  "Interior Design",
];

// ─── Teaching Modes ──────────────────────────────────────────
export const TEACHING_MODES = [
  "Offline",
  "Online",
  "Both",
];

// ─── Classes ─────────────────────────────────────────────────
export const CLASSES = [
  "Pre-Primary",
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "7th",
  "8th",
  "9th",
  "10th",
  "11th",
  "12th",
  "Open to all age groups",
];

// ─── Experience Options ──────────────────────────────────────
export const EXPERIENCE_OPTIONS = [
  "Less than 1 year",
  "1-2 years",
  "3-5 years",
  "5-10 years",
  "10+ years",
];

// ─── How It Works Steps ──────────────────────────────────────
export const HOW_IT_WORKS = [
  {
    step: 1,
    title: "Search",
    description: "Browse tutors by your area and subject",
    icon: "🔍",
  },
  {
    step: 2,
    title: "Request",
    description: "Request a free demo class with any tutor",
    icon: "📝",
  },
  {
    step: 3,
    title: "Connect",
    description: "Our team connects you with the perfect tutor",
    icon: "🤝",
  },
];

// ─── Demo Request Statuses ───────────────────────────────────
export const DEMO_STATUSES = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  contacted: { label: "Contacted", color: "bg-blue-100 text-blue-700 border-blue-200" },
  demo_scheduled: { label: "Demo Scheduled", color: "bg-purple-100 text-purple-700 border-purple-200" },
  assigned: { label: "Tutor Assigned", color: "bg-green-100 text-green-700 border-green-200" },
  rejected: { label: "Closed", color: "bg-red-100 text-red-700 border-red-200" },
};
