// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/app/page.tsx
// PURPOSE: Cinematic landing page (Charter I §8 — root marketing route)
// COMPOSITION: Nav → Hero → [Features, Workflow, Agents, Founder, CTA]
// NOTE: Subsequent sections (FeaturesGrid, FounderSection, etc.)
// will be generated in Phase 2.5. This file scaffolds the page.
// ═══════════════════════════════════════════════════════════════

import { MarketingNav } from "@/components/marketing/MarketingNav";
import { HeroSection } from "@/components/marketing/HeroSection";

export default function LandingPage() {
return (
<main className="relative">
<MarketingNav />
<HeroSection />

{/*
  Reserved sections — generated next:
  <FeaturesGrid />
  <WorkflowVisualizer />
  <AgentShowcase />
  <EnterpriseUseCases />
  <TestimonialCarousel />
  <PricingTiers />
  <FounderSection />   // Anshul Kumar Sharma
  <CTASection />
  <Footer />
*/}
</main> ); }
