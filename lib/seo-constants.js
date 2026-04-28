// ─── SEO Constants ───────────────────────────────────────────
// Centralized SEO data for Tutor Nest

export const SITE_URL = "https://tutornestjk.vercel.app";
export const SITE_NAME = "Tutor Nest";
export const SITE_TAGLINE = "Find Home Tutors / Students Near You";
export const SITE_DESCRIPTION =
  "Connect with trusted home tutors in Jammu and Srinagar. Search by area and subject, chat on WhatsApp instantly. Rajbagh, Hyderpora, Gandhi Nagar, Janipur & more.";

// ─── Area SEO Data ───────────────────────────────────────────
export const AREA_SEO_DATA = {
  // Jammu Areas
  "Gandhi Nagar": {
    city: "Jammu",
    slug: "gandhi-nagar",
    description:
      "Gandhi Nagar is one of the largest and most well-known residential colonies in Jammu. With numerous schools like KC Public School and Delhi Public School nearby, it has a high demand for quality home tutors across all subjects.",
    nearbyLandmarks: ["KC Public School", "DPS Jammu", "Gandhi Nagar Main Market", "Bahu Plaza"],
    popularSubjects: ["Mathematics", "Science", "English", "Physics"],
  },
  "Trikuta Nagar": {
    city: "Jammu",
    slug: "trikuta-nagar",
    description:
      "Trikuta Nagar is a modern, well-planned township in Jammu with a rapidly growing population of families seeking quality education. The area is home to many coaching centres and has strong demand for private tutors.",
    nearbyLandmarks: ["Wave Mall", "Trikuta Nagar Extension", "Jammu University (nearby)"],
    popularSubjects: ["Mathematics", "Physics", "Chemistry", "Computer Science"],
  },
  Janipur: {
    city: "Jammu",
    slug: "janipur",
    description:
      "Janipur is a prominent educational hub in Jammu, hosting several reputed schools and colleges. Students from Janipur and surrounding areas frequently seek home tutors for board exam preparation and competitive exams.",
    nearbyLandmarks: ["Government Medical College", "Janipur Colony", "Canal Road"],
    popularSubjects: ["Biology", "Chemistry", "Physics", "Mathematics"],
  },
  "Bakshi Nagar": {
    city: "Jammu",
    slug: "bakshi-nagar",
    description:
      "Bakshi Nagar is a centrally located residential area in Jammu known for its accessibility and proximity to major educational institutions. It's a preferred area for both tutors and students due to excellent connectivity.",
    nearbyLandmarks: ["Bakshi Nagar Chowk", "Parade Ground", "Exhibition Ground"],
    popularSubjects: ["English", "Hindi", "Mathematics", "Social Science"],
  },
  "Talab Tillo": {
    city: "Jammu",
    slug: "talab-tillo",
    description:
      "Talab Tillo is a scenic area in Jammu located near the University of Jammu. With many student hostels and PG accommodations, the area has consistent demand for private tutoring, especially for university-level subjects.",
    nearbyLandmarks: ["University of Jammu", "Bagh-e-Bahu", "Aquarium", "Tawi Bridge"],
    popularSubjects: ["Accountancy", "Economics", "Business Studies", "English"],
  },
  "Channi Himmat": {
    city: "Jammu",
    slug: "channi-himmat",
    description:
      "Channi Himmat is a rapidly developing residential area on the outskirts of Jammu city. With new housing colonies and families moving in, the demand for home tutors in Channi Himmat is steadily growing.",
    nearbyLandmarks: ["Channi Himmat Housing Colony", "Sidhra Bypass", "SMVDU Hostel"],
    popularSubjects: ["Mathematics", "Science", "English", "Hindi"],
  },
  Rehari: {
    city: "Jammu",
    slug: "rehari",
    description:
      "Rehari is one of the oldest and most established colonies in Jammu. Located near the city centre, it has a dense population of students attending both government and private schools who need tuition support.",
    nearbyLandmarks: ["Rehari Colony", "Jammu Tawi Railway Station (nearby)", "Old City"],
    popularSubjects: ["Hindi", "Mathematics", "Science", "Social Science"],
  },
  Amphalla: {
    city: "Jammu",
    slug: "amphalla",
    description:
      "Amphalla is a well-known residential area in Jammu with easy access to the city centre. Parents in Amphalla actively look for experienced home tutors for their children's academic needs.",
    nearbyLandmarks: ["Amphalla Chowk", "Pacca Danga Road", "City Centre"],
    popularSubjects: ["English", "Mathematics", "Science", "Computer Science"],
  },
  "Kachi Chawni": {
    city: "Jammu",
    slug: "kachi-chawni",
    description:
      "Kachi Chawni is a vibrant area in the heart of Jammu city, known for its proximity to commercial centres and educational institutions. Home tutoring is popular here among families preparing children for board exams.",
    nearbyLandmarks: ["Hari Market", "Raghunath Bazaar", "Kachi Chawni Bridge"],
    popularSubjects: ["Mathematics", "English", "Hindi", "Science"],
  },
  "Residency Road": {
    city: "Jammu",
    slug: "residency-road",
    description:
      "Residency Road is one of the prime commercial and residential areas of Jammu. Students living in this area benefit from the availability of many tutors who find it convenient due to excellent transportation.",
    nearbyLandmarks: ["Residency Road Market", "Mubarak Mandi Palace", "MA Stadium"],
    popularSubjects: ["Accountancy", "Economics", "Mathematics", "English"],
  },
  "Jewel Chowk": {
    city: "Jammu",
    slug: "jewel-chowk",
    description:
      "Jewel Chowk is a busy intersection area in Jammu with mixed commercial and residential zones. Many families in the surrounding colonies seek reliable home tutors for their children.",
    nearbyLandmarks: ["Jewel Cinema", "BC Road", "Exchange Road"],
    popularSubjects: ["Mathematics", "Science", "English", "Hindi"],
  },
  "Pacca Danga": {
    city: "Jammu",
    slug: "pacca-danga",
    description:
      "Pacca Danga is a prominent locality in Jammu with a large student population. The area's schools feed a consistent demand for after-school home tutoring in all major subjects.",
    nearbyLandmarks: ["Pacca Danga Main Road", "Govt. School Complex", "Transport Nagar (nearby)"],
    popularSubjects: ["Mathematics", "Science", "Social Science", "Hindi"],
  },
  "Nanak Nagar": {
    city: "Jammu",
    slug: "nanak-nagar",
    description:
      "Nanak Nagar is a well-established residential colony in Jammu with a family-oriented community. The area has excellent demand for home tutors, especially for board exam preparation in classes 10th and 12th.",
    nearbyLandmarks: ["Nanak Nagar Gurudwara", "Nanak Nagar Market", "Sainik Colony (adjacent)"],
    popularSubjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
  },
  "Shastri Nagar": {
    city: "Jammu",
    slug: "shastri-nagar",
    description:
      "Shastri Nagar is a popular residential area in Jammu with good schools nearby. Parents here are proactive about their children's education and frequently hire home tutors for extra support.",
    nearbyLandmarks: ["Shastri Nagar Chowk", "Shastri Nagar Park", "Jammu Cantt (nearby)"],
    popularSubjects: ["Mathematics", "English", "Science", "Computer Science"],
  },
  "Sainik Colony": {
    city: "Jammu",
    slug: "sainik-colony",
    description:
      "Sainik Colony is a disciplined and well-maintained residential area in Jammu, home to many defence families. Education is a top priority, making it an area with high demand for quality private tutors.",
    nearbyLandmarks: ["Sainik School (nearby)", "Nanak Nagar (adjacent)", "Army Area"],
    popularSubjects: ["Mathematics", "Physics", "English", "Social Science"],
  },
  Udhampur: {
    city: "Jammu",
    slug: "udhampur",
    description:
      "Udhampur is the district headquarters and a major urban centre. With excellent schools and a significant military cantonment, there is a very high demand for experienced home tutors in Udhampur.",
    nearbyLandmarks: ["Udhampur City", "Army Cantonment", "Gole Market"],
    popularSubjects: ["Mathematics", "Science", "English", "Physics"],
  },
  Ramnagar: {
    city: "Jammu",
    slug: "ramnagar",
    description:
      "Ramnagar is a historic town in the Udhampur district. Students in Ramnagar look for dedicated home tutors to help with their board exams and competitive exam preparation.",
    nearbyLandmarks: ["Ramnagar Fort", "Main Bazaar", "Govt Higher Secondary School"],
    popularSubjects: ["Mathematics", "Science", "Hindi", "Social Science"],
  },
  Chenani: {
    city: "Jammu",
    slug: "chenani",
    description:
      "Located in the Udhampur district, Chenani has a growing student population looking for quality home tuition across various school subjects.",
    nearbyLandmarks: ["Chenani Main Market", "Govt School"],
    popularSubjects: ["Science", "English", "Mathematics", "Hindi"],
  },
  Rehmbal: {
    city: "Jammu",
    slug: "rehmbal",
    description:
      "Rehmbal is an important town near Udhampur. With many families prioritizing education, finding a good private tutor in Rehmbal is highly sought after.",
    nearbyLandmarks: ["Rehmbal Chowk", "NH44"],
    popularSubjects: ["Mathematics", "Science", "English", "Physics"],
  },
  // Srinagar Areas
  Rajbagh: {
    city: "Srinagar",
    slug: "rajbagh",
    description:
      "Rajbagh is a premier residential and commercial hub in Srinagar, known for its well-planned layout and proximity to key educational centers.",
    nearbyLandmarks: ["Zero Bridge", "Presentation Convent", "Modern Hospital"],
    popularSubjects: ["Mathematics", "English", "Science", "Physics"],
  },
  Hyderpora: {
    city: "Srinagar",
    slug: "hyderpora",
    description:
      "Hyderpora is a rapidly growing residential area in Srinagar with a large student population. Parents here actively seek home tutors for academic excellence.",
    nearbyLandmarks: ["Hyderpora Bypass", "Airport Road", "Jamia Masjid (nearby)"],
    popularSubjects: ["Mathematics", "Science", "Biology", "Chemistry"],
  },
  "Sanat Nagar": {
    city: "Srinagar",
    slug: "sanat-nagar",
    description:
      "Sanat Nagar is a well-established residential colony in Srinagar, home to many professional families. There is a consistent demand for private tutors.",
    nearbyLandmarks: ["Sanat Nagar Chowk", "Rawalpora", "Barzulla"],
    popularSubjects: ["Mathematics", "Physics", "Chemistry", "English"],
  },
  "Karan Nagar": {
    city: "Srinagar",
    slug: "karan-nagar",
    description:
      "Karan Nagar is a central locality in Srinagar with a mix of residential and commercial zones. Its proximity to major schools makes it a prime location.",
    nearbyLandmarks: ["SMHS Hospital", "Gole Market", "Civil Secretariat"],
    popularSubjects: ["Biology", "Chemistry", "Physics", "Mathematics"],
  },
  // Kashmir Districts
  Anantnag: {
    city: "Srinagar", // Treating as part of Srinagar hub for routing or just generic
    slug: "anantnag",
    description:
      "Anantnag is a major urban and educational center in South Kashmir. With several reputed schools, the demand for home tutoring is very high.",
    nearbyLandmarks: ["Lal Chowk Anantnag", "Khanabal", "Martand Sun Temple"],
    popularSubjects: ["Mathematics", "Science", "English", "Social Science"],
  },
  Baramulla: {
    city: "Srinagar", // Treating as part of Srinagar hub for routing
    slug: "baramulla",
    description:
      "Baramulla is a key town in North Kashmir with a strong focus on education. Many families seek dedicated home tutors.",
    nearbyLandmarks: ["Baramulla Town", "Eco Park", "GMC Baramulla"],
    popularSubjects: ["Mathematics", "Science", "English", "Physics"],
  },
};

// Helper: convert slug back to area name
export function areaNameFromSlug(slug) {
  for (const [name, data] of Object.entries(AREA_SEO_DATA)) {
    if (data.slug === slug) return name;
  }
  return null;
}

// ─── FAQ Data ────────────────────────────────────────────────
export const FAQ_DATA = [
  {
    question: "How do I find a home tutor in Jammu or Srinagar on Tutor Nest?",
    answer:
      "Simply visit our homepage and search by your area (like Gandhi Nagar in Jammu or Rajbagh in Srinagar) and subject. You'll see a list of verified tutors you can contact directly on WhatsApp — no middlemen, no fees.",
  },
  {
    question: "Is Tutor Nest free to use?",
    answer:
      "Yes, Tutor Nest is 100% free for both students and tutors. Students can search and contact tutors for free, and tutors can list their profiles at no cost.",
  },
  {
    question: "Which areas in J&K does Tutor Nest cover?",
    answer:
      "We cover all major areas in Jammu (Gandhi Nagar, Janipur, etc.) and Srinagar (Rajbagh, Hyderpora, etc.), along with other districts like Udhampur, Anantnag, and Baramulla.",
  },
  {
    question: "What subjects can I find tutors for?",
    answer:
      "You can find tutors for Mathematics, Science, English, Hindi, Social Science, Computer Science, Physics, Chemistry, Biology, Accountancy, Economics, and Business Studies for classes 6th to 12th.",
  },
  {
    question: "How do I become a tutor on Tutor Nest?",
    answer:
      "Click on 'Become a Tutor', sign up with your details including subjects, classes, area, and phone number. Once submitted, students in your area will be able to find and contact you directly on WhatsApp.",
  },
  {
    question: "Can I post a tuition requirement as a student or parent?",
    answer:
      "Absolutely! Click on 'Post Your Requirement' and fill in the details about the class, subject, area, and your budget. Relevant tutors in your area will be able to see your requirement and reach out to you.",
  },
  {
    question: "Are the tutors on Tutor Nest verified?",
    answer:
      "All tutors on Tutor Nest create their profiles with their real contact information. We encourage students and parents to have a trial class and check qualifications before starting regular sessions.",
  },
  {
    question: "How quickly can I find a tutor?",
    answer:
      "Most parents find a suitable tutor within 24-48 hours of searching on Tutor Nest. Since you can contact tutors directly on WhatsApp, the process is instant — no waiting for approvals.",
  },
];
