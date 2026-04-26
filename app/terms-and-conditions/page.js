export const metadata = {
  title: "Terms and Conditions | Tutor Nest",
  description: "Terms and Conditions for using the Tutor Nest platform.",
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
            Welcome to Tutor Nest. By accessing or using our platform, you agree
            to be bound by these Terms and Conditions. Please read them
            carefully before using our services.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            1. Pricing and Fees
          </h2>
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 text-primary-dark font-medium">
            <p>
              Tutor Nest is currently in its introductory phase. The platform
              and all its features are completely{" "}
              <strong>free for the first 30 users</strong> (both tutors and
              students).
            </p>
            <p className="mt-2">
              After the first 30 registered users, a nominal fee will be charged
              for accessing premium features, listing requirements, or contacting
              tutors. Early adopters will retain their free status as per the
              introductory offer.
            </p>
          </div>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            2. Platform Role
          </h2>
          <p>
            Tutor Nest acts solely as a connecting platform between students/parents
            and independent home tutors in Jammu. We do not employ the tutors directly,
            nor do we guarantee specific academic outcomes.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            3. User Responsibilities
          </h2>
          <p>
            Users are expected to provide accurate information when creating profiles
            or posting requirements. Tutors must accurately represent their qualifications.
            Parents and students are advised to verify tutor credentials independently
            before commencing classes.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            4. Communication
          </h2>
          <p>
            Tutor Nest facilitates initial contact via WhatsApp. Users agree to use
            this communication channel respectfully and solely for educational purposes.
            Spamming, harassment, or inappropriate behavior will result in immediate
            account termination.
          </p>

          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">
            5. Modifications
          </h2>
          <p>
            We reserve the right to modify these terms at any time. Continued use of
            the platform following any changes constitutes your acceptance of the new terms.
          </p>

          <p className="mt-12 text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>
    </div>
  );
}
