export const metadata = {
  title: "Terms and Conditions | Tutor Nest JK",
  description: "Terms and Conditions for using the Tutor Nest JK platform.",
};

export default function TermsAndConditions() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 p-8 sm:p-12">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-8">
          Terms and Conditions
        </h1>

        <div className="prose prose-blue max-w-none text-gray-600 space-y-6">
          <p>
            Welcome to Tutor Nest JK. By accessing or using our platform, you agree
            to be bound by these Terms and Conditions. Please read them
            carefully before using our services.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            1. Payments and Transactions
          </h2>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-blue-800 font-medium">
            <p>
              To ensure transparency and security, <strong>all payments must be processed exclusively through the Tutor Nest JK platform</strong>.
            </p>
            <ul className="mt-4 space-y-2 list-disc list-inside text-sm">
              <li>Direct financial transactions between students/parents and tutors are strictly prohibited.</li>
              <li>Processing payments through our platform allows us to guarantee service quality and provide dedicated support.</li>
            </ul>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            2. How the Platform Works
          </h2>
          <div className="space-y-4">
            <p>
              We operate as a managed marketplace to ensure quality and safety:
            </p>
            <div className="grid grid-cols-1 gap-4 mt-2">
              {[
                { step: "1", title: "Requirement Posting", desc: "Students/Parents post their specific needs including subject, class, area, and budget." },
                { step: "2", title: "Tutor Interest", desc: "Registered tutors browse available leads and click 'I'm Interested' on matching requirements." },
                { step: "3", title: "Admin Curation", desc: "Our team reviews the interested tutors' profiles to find the best match for the student." },
                { step: "4", title: "Direct Connection", desc: "We provide the student's contact details to the selected tutor to schedule a demo class." }
              ].map((item) => (
                <div key={item.step} className="flex gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">{item.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            3. Platform Role & Responsibilities
          </h2>
          <p>
            Tutor Nest JK is solely responsible for the tutors selected and assigned to students. We take pride in our rigorous quality control and matching process:
          </p>
          <ul className="list-disc list-inside space-y-2 ml-2">
            <li><strong>Verified Tutors:</strong> All tutors provided by us are totally documented, thoroughly background-checked, and verified before assignment.</li>
            <li><strong>Proximity Matching:</strong> We actively focus on helping tutors and students connect in close proximity for better convenience and reliable scheduling.</li>
            <li><strong>Accountability:</strong> We oversee the entire assignment process to ensure students receive the best possible educational support.</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            4. Communication & Conduct
          </h2>
          <p>
            Initial connections are facilitated through the platform and WhatsApp. Users agree to use these channels solely for educational purposes. Harassment, spamming, or inappropriate behavior will result in an immediate and permanent ban.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            5. Modifications
          </h2>
          <p>
            We reserve the right to modify these terms as the platform evolves. Any future introduction of fees or commissions will be announced in advance through our platform notifications.
          </p>

          <p className="mt-12 text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>
    </div>
  );
}
