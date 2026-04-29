// ─── Areas in J&K (Districts & Major Towns) ────────────────
export const AREAS = [
  "Anantnag",
  "Bandipora",
  "Baramulla",
  "Budgam",
  "Doda",
  "Ganderbal",
  "Jammu",
  "Kathua",
  "Katra",
  "Kishtwar",
  "Kulgam",
  "Kupwara",
  "Poonch",
  "Pulwama",
  "Rajouri",
  "Ramban",
  "Reasi",
  "Samba",
  "Shopian",
  "Srinagar",
  "Udhampur",
];

// ─── Popular areas (shown on homepage) ──────────────────────
export const POPULAR_AREAS = [
  {
    name: "Jammu",
    description: "The City of Temples",
    icon: "🛕",
  },
  {
    name: "Srinagar",
    description: "The Summer Capital",
    icon: "🏔️",
  },
  {
    name: "Kathua",
    description: "The City of Sufis",
    icon: "🏰",
  },
  {
    name: "Anantnag",
    description: "Commercial Hub of South Kashmir",
    icon: "🏙️",
  },
  {
    name: "Katra",
    description: "The Holy City",
    icon: "⛰️",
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
