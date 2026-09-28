import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/marketing/Hero";
import { ProductPreview } from "@/components/marketing/ProductPreview";
import { Features } from "@/components/marketing/Features";
import { ReviewConcept } from "@/components/marketing/ReviewConcept";
import { Personalization } from "@/components/marketing/Personalization";
import { Cta } from "@/components/marketing/Cta";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 overflow-hidden">
        <Hero />
        <ProductPreview />
        <Features />
        <ReviewConcept />
        <Personalization />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
