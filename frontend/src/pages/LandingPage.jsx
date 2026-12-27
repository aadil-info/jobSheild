import FeaturesSection from '../components/features/landing/FeaturesSection.jsx';
import FinalCtaSection from '../components/features/landing/FinalCtaSection.jsx';
import HeroSection from '../components/features/landing/HeroSection.jsx';
import HowItWorksSection from '../components/features/landing/HowItWorksSection.jsx';
import SecuritySection from '../components/features/landing/SecuritySection.jsx';
import TrustStrip from '../components/features/landing/TrustStrip.jsx';
import WhyJobShieldSection from '../components/features/landing/WhyJobShieldSection.jsx';
import Footer from '../components/layout/Footer.jsx';
import Navbar from '../components/layout/Navbar.jsx';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#000000]">
      <Navbar />
      <main>
        <HeroSection />
        <TrustStrip />
        <FeaturesSection />
        <HowItWorksSection />
        <WhyJobShieldSection />
        <SecuritySection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
