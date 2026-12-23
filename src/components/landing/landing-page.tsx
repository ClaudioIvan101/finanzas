"use client";

import RevenueosForSubscription from "@/sections/revenueos-for-subscription/App";
import "@/sections/revenueos-for-subscription/style.css";

import TrustedByAppPublishers from "@/sections/trusted-by-app-publishers/App";
import "@/sections/trusted-by-app-publishers/style.css";

import BuiltForEveryTeam from "@/sections/built-for-every-team/App";
import "@/sections/built-for-every-team/art-motion.css";
import "@/sections/built-for-every-team/style.css";

import TheSdkAndBackendThat from "@/sections/the-sdk-and-backend-that/App";
import "@/sections/the-sdk-and-backend-that/style.css";

import AdaptyAtScale from "@/sections/adapty-at-scale/App";
import "@/sections/adapty-at-scale/style.css";

import BuildAndTestYourPurchase from "@/sections/build-and-test-your-purchase/App";
import "@/sections/build-and-test-your-purchase/style.css";

import PricingCallToAction from "@/sections/pricing-call-to-action/App";
import "@/sections/pricing-call-to-action/style.css";

import SeeRevenueInRealTime from "@/sections/see-revenue-in-real-time/App";
import "@/sections/see-revenue-in-real-time/style.css";

import GlamAiTestimonial from "@/sections/glam-ai-testimonial/App";
import "@/sections/glam-ai-testimonial/style.css";

import ReliabilityAndCompliance from "@/sections/reliability-and-compliance/App";
import "@/sections/reliability-and-compliance/style.css";

import CustomerStories from "@/sections/customer-stories/App";
import "@/sections/customer-stories/style.css";

import RevenueosClosingCallTo from "@/sections/revenueos-closing-call-to/App";
import "@/sections/revenueos-closing-call-to/style.css";

import Footer from "@/sections/footer/App";
import "@/sections/footer/style.css";

import "./dark-overrides.css";

const isolated = { isolation: "isolate" as const };

export function LandingPage() {
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-background text-foreground">
      <div
        className="revenueos-for-subscription-root"
        style={isolated}
      >
        <RevenueosForSubscription />
      </div>

      <div
        className="trusted-by-app-publishers-root"
        style={isolated}
      >
        <TrustedByAppPublishers />
      </div>

      <div
        id="funciones"
        className="built-for-every-team-root scroll-mt-16"
        style={isolated}
      >
        <BuiltForEveryTeam />
      </div>

      <div
        id="como-funciona"
        className="the-sdk-and-backend-that-root scroll-mt-16"
        style={isolated}
      >
        <TheSdkAndBackendThat />
      </div>

      <div className="adapty-at-scale-root" style={isolated}>
        <AdaptyAtScale />
      </div>

      <div className="build-and-test-your-purchase-root" style={isolated}>
        <BuildAndTestYourPurchase />
      </div>

      <div className="pricing-call-to-action-root" style={isolated}>
        <PricingCallToAction />
      </div>

      <div className="see-revenue-in-real-time-root" style={isolated}>
        <SeeRevenueInRealTime />
      </div>

      <div className="glam-ai-testimonial-root" style={isolated}>
        <GlamAiTestimonial />
      </div>

      <div
        id="seguridad"
        className="reliability-and-compliance-root scroll-mt-16"
        style={isolated}
      >
        <ReliabilityAndCompliance />
      </div>

      <div className="customer-stories-root" style={isolated}>
        <CustomerStories />
      </div>

      <div className="revenueos-closing-call-to-root" style={isolated}>
        <RevenueosClosingCallTo />
      </div>

      <div className="footer-root" style={isolated}>
        <Footer />
      </div>
    </div>
  );
}
