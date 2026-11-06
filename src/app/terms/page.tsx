import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata = {
  title: "Terms of Service | Knowra",
  description: "Terms of service and acceptable use for Knowra.",
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-16 md:py-24 max-w-3xl">
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-foreground">Terms of Service</h1>
            <p className="text-muted-foreground text-lg">
              Last updated: [Date Placeholder]<br />
              <strong className="text-foreground">Note:</strong> This is a draft document for a platform under active development.
            </p>
          </div>

          <div className="space-y-8 text-muted-foreground leading-relaxed">
            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">1. Introduction and Acceptance of Terms</h2>
              <p>
                By accessing or using the Knowra platform, you agree to be bound by these draft Terms of Service. If you do not agree with these terms, please do not use our services.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">2. Description of Knowra</h2>
              <p>
                Knowra is an educational platform designed to help users organize their learning, track progress, and review concepts. The platform is currently a work in progress, and features may be added, modified, or removed at any time.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">3. User Accounts</h2>
              <p>
                When account creation is fully implemented, you will be responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account. [Specific registration requirements will be detailed in the future.]
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">4. Acceptable Use</h2>
              <p>
                You agree to use Knowra only for lawful, educational purposes. You must not use the platform to distribute harmful content, interfere with the service's operation, or violate the rights of others.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">5. User-Provided Content</h2>
              <p>
                You retain ownership of any notes, study materials, or other content you upload to Knowra. By providing content, you grant Knowra a license to store and process it solely to provide the service to you.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">6. AI-Generated Content</h2>
              <p>
                Knowra uses artificial intelligence to generate explanations and educational materials. While we strive for accuracy, AI-generated content may sometimes be incomplete or incorrect. You are encouraged to verify important information independently.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">7. Intellectual Property</h2>
              <p>
                The Knowra platform, including its design, code, and original content, is the property of Knowra. You may not reproduce, distribute, or create derivative works without explicit permission.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">8. Service Availability</h2>
              <p>
                As a platform in development, we do not guarantee continuous, uninterrupted access to Knowra. The service may be temporarily unavailable for maintenance or updates without prior notice.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">9. Disclaimer</h2>
              <p>
                Knowra is provided "as is" and "as available." We make no warranties, either express or implied, regarding the platform's reliability, accuracy, or suitability for any particular purpose.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">10. Limitation of Liability</h2>
              <p>
                To the fullest extent permitted by law, Knowra shall not be liable for any indirect, incidental, or consequential damages resulting from your use or inability to use the platform.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">11. Changes to These Terms</h2>
              <p>
                We reserve the right to modify these Terms of Service at any time. Significant changes will be communicated through the platform. Continued use of Knowra after changes constitutes acceptance of the new terms.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">12. Contact Information</h2>
              <p>
                For any questions regarding these draft Terms of Service, please contact us at: [Contact Email Placeholder].
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
