import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata = {
  title: "Privacy Policy | Knowra",
  description: "Privacy policy and data collection practices for Knowra.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-16 md:py-24 max-w-3xl">
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-foreground">Privacy Policy</h1>
            <p className="text-muted-foreground text-lg">
              Last updated: [Date Placeholder]<br />
              <strong className="text-foreground">Note:</strong> This is a draft policy for a project currently under development.
            </p>
          </div>

          <div className="space-y-8 text-muted-foreground leading-relaxed">
            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">1. Introduction</h2>
              <p>
                Welcome to Knowra. This Privacy Policy explains how we plan to collect, use, and protect your personal information as you use our learning platform. Because Knowra is actively in development, this policy outlines our intended practices rather than finalized procedures.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">2. Information We May Collect</h2>
              <p>
                When you create an account or use our platform in the future, we may collect the following types of information:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong className="text-foreground">Account Information:</strong> [To be determined, e.g., email address, name, password].</li>
                <li><strong className="text-foreground">Learning Data:</strong> Your progress, subjects studied, and review history.</li>
                <li><strong className="text-foreground">Usage Data:</strong> Information about how you interact with our platform to help us improve the experience.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">3. How Information May Be Used</h2>
              <p>
                We intend to use your information to provide and improve the Knowra learning experience. This includes personalizing your study plans, tracking your progress, and ensuring the platform operates securely.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">4. AI Features and User Content</h2>
              <p>
                Knowra plans to utilize AI to assist your learning. Content you submit for review or explanation may be processed by these AI features. [Specific details about how AI processing works and what data is shared with AI providers will be added in a future update.]
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">5. Data Storage and Security</h2>
              <p>
                We are committed to securing your data. [Specific database providers, storage locations, and security protocols will be outlined once our backend architecture is finalized.]
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">6. Third-Party Services</h2>
              <p>
                We may integrate with third-party services for authentication, database management, and AI processing. [A list of these services and links to their respective privacy policies will be provided prior to official launch.]
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">7. Data Retention</h2>
              <p>
                We will retain your learning data as long as your account is active, to support your ongoing educational goals. [Detailed retention policies and procedures for inactive accounts are pending.]
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">8. User Rights and Choices</h2>
              <p>
                You will have the right to access, update, or delete your personal information. Tools to manage these preferences will be available in your account settings once those features are implemented.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">9. Changes to This Privacy Policy</h2>
              <p>
                As Knowra evolves, we will update this Privacy Policy to reflect our actual practices. We encourage you to review this page periodically.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">10. Contact Information</h2>
              <p>
                If you have questions about this draft policy, please contact us at: [Contact Email Placeholder].
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
