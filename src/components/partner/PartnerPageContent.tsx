"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import PartnersMarquee from "@/components/home/PartnersMarquee";
import { createPartnerInquiryService } from "@/services/project.service";
import { sendPartnerInquiryEmail } from "@/services/email";

const GOLD = "#d6ac60";

const inputStyle: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #d1d1d1",
  color: "#1a1a1a",
  fontSize: "0.9rem",
  padding: "12px 14px",
  outline: "none",
  borderRadius: 0,
  width: "100%",
  fontFamily: "var(--font-montserrat), sans-serif",
  WebkitAppearance: "none",
  appearance: "none" as const,
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23737373' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 12px center",
  paddingRight: 36,
};

const labelStyle: React.CSSProperties = {
  fontSize: "0.68rem",
  fontWeight: 600,
  letterSpacing: "0.1em",
  textTransform: "uppercase" as const,
  color: "#404040",
  marginBottom: 8,
  display: "block",
};

function useCountUp(target: number, inView: boolean, duration = 1800) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, target, duration]);
  return count;
}

function TrustItem({ target, suffix, label, showDivider }: { target: number; suffix: string; label: string; showDivider: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold: 0.6 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  const count = useCountUp(target, inView);
  return (
    <>
      <div ref={ref} style={{ textAlign: "center", padding: "0 32px" }}>
        <strong style={{ display: "block", fontFamily: "var(--font-playfair), serif", fontSize: "clamp(2rem, 3vw, 2.8rem)", fontWeight: 500, color: "#1a1a1a", lineHeight: 1.1, marginBottom: 6 }}>
          {count >= 1000 ? count.toLocaleString() : count}{suffix}
        </strong>
        <p style={{ fontSize: "0.75rem", color: "#737373", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 500 }}>{label}</p>
      </div>
      {showDivider && <div className="trust-divider-p" style={{ width: 1, height: 48, background: "#e5e5e5" }} />}
    </>
  );
}

const steps = [
  {
    num: "01", title: "Submit Your Inquiry",
    desc: "Fill in the form below. Our team responds within 24 hours.",
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
  },
  {
    num: "02", title: "Consultation Call",
    desc: "A dedicated session to align your brand with the right strategy.",
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.55 2 2 0 0 1 3.59 1.35h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>,
  },
  {
    num: "03", title: "Tailored Proposal",
    desc: "A custom plan: pricing, placement formats, and integrations.",
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>,
  },
  {
    num: "04", title: "Launch and Grow",
    desc: "Full onboarding with a dedicated account manager from day one.",
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>,
  },
];

const testimonials = [
  { initials: "AF", quote: "SpaceMatch gave our brand direct access to Dubai's most influential interior designers and high-net-worth buyers. Our UAE sales tripled within six months. The platform quality is unmatched.", name: "Alessandro Ferrara", role: "CEO, Ferrara Interiors, Milano" },
  { initials: "HR", quote: "We furnished an entire boutique hotel through SpaceMatch, lobby to penthouse suites. The process was seamless, the product quality impeccable, and the account management was outstanding.", name: "Hamdan Al Rashidi", role: "Director, Rashidi Hospitality Group, Dubai" },
  { initials: "LM", quote: "As an interior designer, the client quality on SpaceMatch is exceptional. The AI design tool has become central to how I present concepts to clients. Truly a platform that understands the luxury segment.", name: "Laila Al Mansouri", role: "Principal Designer, LM Studio, Dubai" },
];

const services = [
  { num: "01", img: "/become-a-partner/sofa.jpg", title: "Luxury Furniture & Accessories", desc: "List your premium products in front of high-intent luxury buyers across Dubai, Abu Dhabi, and all 7 Emirates. Curated, authenticated, and presented at their finest.", link: "/category/all" },
  { num: "02", img: "/become-a-partner/decor.jpg", title: "Virtual Stores & AI Experience", desc: "Open your own virtual showroom on SpaceMatch. Our AI staging lets clients visualize your products in real room settings, removing hesitation and accelerating decisions.", link: "/virtual-stores" },
  { num: "03", img: "/become-a-partner/villa.jpg", title: "Custom Projects", desc: "Access large-scale furnishing contracts: villas, penthouses, hotel lobbies, and commercial developments. We connect brands and designers directly with project owners.", link: "/projects" },
  { num: "04", img: "/become-a-partner/interior.jpg", title: "Interior Designers Directory", desc: "Showcase your design portfolio to the UAE's wealthiest clientele. Get matched with projects that align with your vision. The most exclusive designers are found on SpaceMatch.", link: "/designers" },
  { num: "05", img: "/become-a-partner/luxury.jpg", title: "Smart AI Design", desc: "Our AI design tool generates complete room layouts featuring your products, placing your brand inside aspirational spaces that reach clients exactly when they're ready to buy.", link: "/smart-ai-design" },
];

const partnerTypes = [
  { num: "01", img: "/become-a-partner/sofa.jpg", title: "Furniture Brands & Manufacturers", desc: "List your luxury furniture and accessories directly on our curated marketplace. Reach qualified buyers actively searching for premium pieces across all 7 Emirates, with dedicated brand storefronts, AI staging integration, and complete catalogue management.", tags: ["Brand Storefront", "Catalogue Management", "AI Staging"], cta: "Apply Now", ctaLink: "#contact", alt: true },
  { num: "02", img: "/become-a-partner/interior.jpg", title: "Interior Designers & Studios", desc: "Showcase your portfolio to Dubai's most exclusive clientele. Our client-matching system connects you with projects that fit your aesthetic and scale, from private residences to flagship commercial developments across the UAE.", tags: ["Portfolio Showcase", "Client Matching", "Project Access"], cta: "Apply Now", ctaLink: "#contact", alt: false },
  { num: "03", img: "/become-a-partner/hotel.jpg", title: "Hotels & Hospitality Groups", desc: "Source world-class furniture and complete interior design solutions for your property, from boutique guesthouses to five-star resorts. SpaceMatch manages end-to-end furnishing projects with direct access to top designers and exclusive product lines.", tags: ["Full Room Furnishing", "Designer Access", "Project Management"], cta: "Get in Touch", ctaLink: "#contact", alt: true },
  { num: "04", img: "/become-a-partner/villa.jpg", title: "Real Estate Developers & Villa Operators", desc: "Deliver fully furnished, market-ready properties that command premium valuations. SpaceMatch provides turnkey furnishing packages for residential developments, villas, penthouses, and short-term rental portfolios, executed with precision and luxury standards.", tags: ["Turnkey Packages", "Bulk Supply", "Staged Properties"], cta: "Apply Now", ctaLink: "#contact", alt: false },
  { num: "05", img: "/become-a-partner/decor.jpg", title: "Décor Brands & Manufacturers", desc: "Enter the UAE luxury market through a trusted retail partner. List your décor, lighting, textiles, and accessories alongside the most sought-after brands on SpaceMatch, with market entry support, strategic brand positioning, and access to our growing distribution network.", tags: ["Market Entry", "Brand Positioning", "Distribution Network"], cta: "List Your Brand", ctaLink: "#contact", alt: true },
];

export default function PartnerWrapper() {
  const [formData, setFormData] = useState({ contact_name: "", job_title: "", company_name: "", email: "", phone: "", city: "", business_type: "", partnership_interest: "", project_details: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function setField(field: string, value: string | boolean) {
    setFormData(p => ({ ...p, [field]: value }));
    if (errors[field]) setErrors(p => { const n = { ...p }; delete n[field]; return n; });
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!formData.contact_name.trim()) e.contact_name = "Required.";
    if (!formData.job_title) e.job_title = "Required.";
    if (!formData.company_name.trim()) e.company_name = "Required.";
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = "Valid email required.";
    if (!formData.phone.trim()) e.phone = "Required.";
    if (!formData.city) e.city = "Required.";
    if (!formData.business_type) e.business_type = "Please select your business type.";
    if (!formData.partnership_interest) e.partnership_interest = "Required.";
    if (!formData.consent) e.consent = "Please accept the privacy policy.";
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await createPartnerInquiryService(formData);
      await sendPartnerInquiryEmail(formData);
      setSubmitted(true);
    } catch {
      setErrors(p => ({ ...p, email: "Something went wrong. Please try again." }));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ fontFamily: "var(--font-montserrat), sans-serif", color: "#1a1a1a", background: "#fff" }}>

      {/* HERO */}
      <section className="p-hero-section" style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0 }}>
          <Image src="/become-a-partner/hero.jpg" alt="Luxury interior" fill style={{ objectFit: "cover" }} priority />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg,rgba(0,0,0,.78) 0%,rgba(0,0,0,.45) 55%,rgba(0,0,0,.2) 100%)" }} />
        </div>
        <div style={{ position: "relative", zIndex: 2, maxWidth: 1280, margin: "0 auto", padding: "0 32px", width: "100%" }}>
          <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
            <span style={{ display: "inline-block", fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", color: GOLD, marginBottom: 16 }}>B2B Partnerships, UAE</span>
            <h1 style={{ fontFamily: "var(--font-playfair), serif", fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)", fontWeight: 700, lineHeight: 1.12, color: "#fff", marginBottom: 24 }}>
              Grow Your Business<br />with <span style={{ color: GOLD }}>SpaceMatch</span>
            </h1>
            <p style={{ fontSize: "1.05rem", color: "rgba(255,255,255,.78)", lineHeight: 1.8, marginBottom: 40, maxWidth: 520, margin: "0 auto 40px" }}>
              The UAE&apos;s first all-in-one platform for luxury furniture, accessories, and interior design. List your products, showcase your portfolio, and connect with Dubai&apos;s most affluent clientele.
            </p>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
              <GoldBtn href="#contact">Become a Partner</GoldBtn>
              <GhostBtn href="/about-us">Learn More</GhostBtn>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 36, left: "50%", transform: "translateX(-50%)", zIndex: 2 }}>
          <div style={{ width: 28, height: 44, border: "1.5px solid rgba(255,255,255,.4)", borderRadius: 14, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 7 }}>
            <div style={{ width: 4, height: 4, background: GOLD, borderRadius: "50%", animation: "pBounce 1.8s ease-in-out infinite" }} />
          </div>
        </div>
        <style>{`@keyframes pBounce{0%,100%{transform:translateY(0);opacity:1}50%{transform:translateY(12px);opacity:.3}}`}</style>
      </section>

      {/* TRUST BAR */}
      <section style={{ background: "#f9f9f9", borderTop: "1px solid #e5e5e5", borderBottom: "1px solid #e5e5e5", padding: "44px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div className="p-trust-grid">
            <TrustItem target={11} suffix="+" label="Integrated Partner Programs" showDivider />
            <TrustItem target={8000} suffix="+" label="Curated Luxury Pieces" showDivider />
            <TrustItem target={7} suffix=" Emirates" label="Nationwide UAE Reach" showDivider />
            <TrustItem target={24} suffix="h" label="Partner Response Time" showDivider={false} />
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" style={{ padding: "50px 0", background: "#fff" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div className="p-two-col">
            <div>
              <SectionLabel>About SpaceMatch</SectionLabel>
              <h2 className="p-section-title">The UAE&apos;s First<br /><em>All-In-One Luxury Platform</em></h2>
              <p style={{ fontSize: "0.95rem", color: "#404040", lineHeight: 1.85, marginBottom: 16 }}>SpaceMatch is a comprehensive digital platform built to serve every need, from discovering premium furniture and accessories to experiencing an AI-powered virtual furnishing journey. We curate the finest furniture and décor tailored to every space, style, and taste.</p>
              <p style={{ fontSize: "0.95rem", color: "#404040", lineHeight: 1.85, marginBottom: 16 }}>Beyond individual products, we manage large-scale projects: furnishing entire living rooms, villas, penthouses, and commercial spaces. Our platform also showcases the work of prominent designers and provides clients direct access to top creative talent across the UAE.</p>
              <p style={{ fontSize: "0.95rem", color: "#404040", lineHeight: 1.85, marginBottom: 28 }}>We are the first platform in the UAE and the Middle East to bring all of this together in one place, and everything we do is defined by luxury.</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {["AI Virtual Furnishing", "Top Interior Designers", "Large-Scale Projects", "UAE-Wide Delivery"].map(c => (
                  <span key={c} style={{ fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#1a1a1a", background: "#f9f9f9", border: "1px solid #e5e5e5", padding: "8px 16px" }}>{c}</span>
                ))}
              </div>
            </div>
            <div style={{ position: "relative" }}>
              <Image src="/become-a-partner/about-main.jpg" alt="Luxury living room" width={700} height={560} style={{ width: "100%", aspectRatio: "5/4", objectFit: "cover", display: "block" }} />
              <Image src="/become-a-partner/sofa.jpg" alt="Luxury sofa" width={300} height={300} className="p-img-accent" style={{ position: "absolute", width: "48%", aspectRatio: "1/1", objectFit: "cover", bottom: -28, right: -20, border: "4px solid #fff", boxShadow: "0 8px 32px rgba(0,0,0,.10)" }} />
              <div style={{ position: "absolute", top: 20, left: -20, background: "#fff", padding: "16px 20px", boxShadow: "0 8px 32px rgba(0,0,0,.10)", borderLeft: `3px solid ${GOLD}`, minWidth: 180 }}>
                <p style={{ fontSize: "0.72rem", color: "#737373", lineHeight: 1.5 }}>UAE&apos;s #1 Luxury<br />Design Platform</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" style={{ padding: "50px 0", background: "#f9f9f9" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ marginBottom: 60, textAlign: "center" }}>
            <SectionLabel>What We Offer</SectionLabel>
            <h2 className="p-section-title" style={{ textAlign: "center" }}>Our Platform.<br /><em>Your Opportunity.</em></h2>
            <p style={{ fontSize: "1rem", color: "#737373", maxWidth: 600, margin: "0 auto", lineHeight: 1.75 }}>Everything your business needs to thrive in the UAE&apos;s luxury market, from product discovery to complete project execution.</p>
          </div>
          <div className="p-services-grid">
            {services.map((s, i) => <ServiceCard key={i} {...s} />)}
          </div>
        </div>
      </section>

      {/* WHO WE WORK WITH */}
      <section id="partners" style={{ padding: "50px 0", background: "#fff" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div className="p-two-col-intro" style={{ marginBottom: 48, paddingBottom: 32, borderBottom: "1px solid #e5e5e5" }}>
            <div>
              <SectionLabel>Who We Work With</SectionLabel>
              <h2 className="p-section-title">A Platform Built for<br /><em>Every Luxury Business</em></h2>
            </div>
            <p style={{ fontSize: "1rem", color: "#737373", lineHeight: 1.85, maxWidth: 500, alignSelf: "flex-end" }}>Whether you manufacture, design, sell, or furnish. SpaceMatch has a dedicated partnership path tailored to your business model and growth objectives in the UAE.</p>
          </div>
          {partnerTypes.map((pt, i) => <EditorialRow key={i} {...pt} />)}
        </div>
      </section>

      {/* JOIN CTA */}
      <section className="p-dark-cta-section" style={{ position: "relative", padding: "80px 0", overflow: "hidden", background: "#1a1a1a" }}>
        <div style={{ position: "absolute", inset: 0 }}>
          <Image src="/become-a-partner/hero.jpg" alt="Luxury interior" fill style={{ objectFit: "cover", opacity: 0.35 }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg,rgba(26,26,26,.88) 0%,rgba(26,26,26,.70) 50%,rgba(26,26,26,.60) 100%)" }} />
        </div>
        <div style={{ position: "relative", zIndex: 2, maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
            <SectionLabel style={{ color: GOLD }}>The Next Step</SectionLabel>
            <h2 style={{ fontFamily: "var(--font-playfair), serif", fontSize: "clamp(2.4rem,4.5vw,3.8rem)", fontWeight: 700, color: "#fff", lineHeight: 1.15, marginBottom: 24 }}>
              Ready to Join<br /><em style={{ fontStyle: "italic", color: GOLD }}>SpaceMatch?</em>
            </h2>
            <p style={{ fontSize: "1rem", color: "rgba(255,255,255,.68)", lineHeight: 1.85, marginBottom: 44, maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>Connect with the UAE&apos;s most exclusive luxury platform and start reaching an audience that values exactly what you create. Partnership inquiries receive a personal response within 24 hours.</p>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
              <GoldBtn href="#contact">Become a Partner</GoldBtn>
              <Link href="/about-us" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", background: "transparent", color: "#fff", fontSize: "0.78rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", padding: "16px 36px", border: "1px solid rgba(255,255,255,.4)", textDecoration: "none" }}>Learn About SpaceMatch</Link>
            </div>
          </div>
        </div>
      </section>

      {/* WHY SPACEMATCH */}
      <section id="why" style={{ padding: "50px 0", background: "#f9f9f9" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div className="p-why-grid">
            <div className="p-why-images">
              <Image src="/become-a-partner/luxury.jpg" alt="Luxury interior" width={500} height={700} style={{ gridRow: "span 2", width: "100%", height: "100%", objectFit: "cover", aspectRatio: "3/4" }} />
              <Image src="/become-a-partner/decor.jpg" alt="Luxury detail" width={400} height={300} style={{ width: "100%", objectFit: "cover", aspectRatio: "4/3" }} />
              <Image src="/become-a-partner/interior.jpg" alt="Modern living" width={400} height={300} style={{ width: "100%", objectFit: "cover", aspectRatio: "4/3" }} />
            </div>
            <div>
              <SectionLabel>Our Competitive Edge</SectionLabel>
              <h2 className="p-section-title">Why SpaceMatch<br /><em>Stands Apart</em></h2>
              <p style={{ fontSize: "0.95rem", color: "#404040", lineHeight: 1.85, marginBottom: 8 }}>In the UAE, luxury is the standard. SpaceMatch is built to exceed it, delivering a platform experience that matches the expectations of the region&apos;s most discerning buyers and the world&apos;s finest brands.</p>
              <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 24 }}>
                {[
                  { num: "01", title: "Partnerships That Drive Growth", desc: "More than a platform, SpaceMatch connects you with the right clients, projects, and collaborations to expand your presence and scale your business in the UAE luxury market." },
                  { num: "02", title: "AI-Powered Product Discovery", desc: "Our proprietary Smart AI Design tool places your products in contextual room settings, dramatically increasing purchase intent and time-on-site for every listed brand." },
                  { num: "03", title: "UAE-First, Globally Connected", desc: "Deep roots in the UAE market with a global network of premium brands and designers. We understand Dubai's culture of luxury better than anyone." },
                  { num: "04", title: "Authenticated & Curated Only", desc: "Every product and project on SpaceMatch is meticulously verified and curated. Your brand is presented exclusively among the most distinguished names in luxury, safeguarding your positioning and enhancing your prestige." },
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: 18, alignItems: "flex-start", paddingBottom: 24, borderBottom: i < 3 ? "1px solid #e5e5e5" : "none" }}>
                    <div style={{ fontFamily: "var(--font-playfair), serif", fontSize: "1.6rem", fontWeight: 400, color: GOLD, opacity: 0.5, lineHeight: 1, flexShrink: 0, width: 44, textAlign: "center", paddingTop: 2 }}>{item.num}</div>
                    <div>
                      <h4 style={{ fontSize: "0.9rem", fontWeight: 600, color: "#1a1a1a", marginBottom: 6 }}>{item.title}</h4>
                      <p style={{ fontSize: "0.87rem", color: "#737373", lineHeight: 1.7 }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STEPS,HowItWorksSection style */}
      <section id="how-it-works" style={{ backgroundColor: "#111", padding: "50px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <p style={{ fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.25em", fontWeight: 500, color: GOLD, marginBottom: 12 }}>The Partnership Process</p>
            <h2 style={{ fontFamily: "var(--font-playfair), serif", fontSize: "clamp(1.8rem,3vw,2.6rem)", fontWeight: 700, color: "#fff", lineHeight: 1.2 }}>
              Simple Steps to <span style={{ color: GOLD }}>Getting Started</span>
            </h2>
          </div>
          <div className="p-steps-grid">
            {steps.map((step, i) => (
              <div key={step.num} style={{ position: "relative" }}>
                <div style={{ borderRadius: 12, padding: 24, backgroundColor: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", height: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                    <div style={{ fontFamily: "var(--font-playfair), serif", fontSize: "3rem", fontWeight: 700, lineHeight: 1, color: `${GOLD}30` }}>{step.num}</div>
                    <div style={{ color: GOLD }}>{step.icon}</div>
                  </div>
                  <h3 style={{ fontFamily: "var(--font-playfair), serif", fontWeight: 700, fontSize: "1rem", color: "#fff", marginBottom: 10 }}>{step.title}</h3>
                  <p style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "rgba(255,255,255,0.55)" }}>{step.desc}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="p-step-arrow" style={{ position: "absolute", top: "50%", right: -18, zIndex: 10, transform: "translateY(-50%)" }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke={GOLD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BRANDS,use existing PartnersMarquee */}
      <PartnersMarquee />

      {/* TESTIMONIALS */}
      <section id="testimonials" style={{ padding: "50px 0", background: "#faf9f7" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div style={{ textAlign: "center", marginBottom: 40, paddingBottom: 32, borderBottom: "1px solid #e5e5e5" }}>
            <SectionLabel>Partner Stories</SectionLabel>
            <h2 className="p-section-title" style={{ textAlign: "center" }}>What Our Partners<br /><em>Say About Us</em></h2>
            <p style={{ fontSize: "0.95rem", color: "#737373", lineHeight: 1.85, maxWidth: 480, margin: "0 auto" }}>Real voices from brands, designers, and developers who have grown their business through SpaceMatch.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 2, background: "#e5e5e5", border: "1px solid #e5e5e5" }} className="p-tms-grid">
            {testimonials.map((t, i) => <TestimonialCard key={i} {...t} />)}
          </div>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section id="contact" style={{ padding: "50px 0", background: "#f9f9f9" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
          <div className="p-contact-grid">
            <div>
              <SectionLabel>Get Started</SectionLabel>
              <h2 className="p-section-title">Partner With<br /><em>SpaceMatch</em></h2>
              <p style={{ fontSize: "0.95rem", color: "#404040", lineHeight: 1.85 }}>Fill in the form and our team will reach out within 24 hours. Whether you&apos;re a furniture brand, an interior designer, a hospitality group, or a property developer. We have a partnership built for you.</p>
              <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 18 }}>
                {[
                  { icon: "✉", label: "Email", content: <a href="mailto:contact@spacematch.ae" style={{ fontSize: "0.9rem", color: "#1a1a1a", fontWeight: 500 }}>contact@spacematch.ae</a> },
                  { icon: "📞", label: "Phone", content: <a href="tel:+971506716344" style={{ fontSize: "0.9rem", color: "#1a1a1a", fontWeight: 500 }}>+971 50 671 6344</a> },
                  { icon: "📍", label: "Location", content: <p style={{ fontSize: "0.9rem", color: "#1a1a1a" }}>Wadi Al Safa 3, Majan, Dubai, UAE</p> },
                ].map((d, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                    <div style={{ width: 38, height: 38, background: "#fff", border: "1px solid #e5e5e5", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "0.9rem" }}>{d.icon}</div>
                    <div><label style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600, color: "#737373", display: "block", marginBottom: 3 }}>{d.label}</label>{d.content}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ position: "relative" }}>
              {!submitted ? (
                <form onSubmit={handleSubmit} style={{ background: "#fff", border: "1px solid #e5e5e5", padding: "44px 40px", boxShadow: "0 2px 8px rgba(0,0,0,.06)" }} noValidate>
                  <StepDivider>Your Details</StepDivider>
                  <div className="p-form-row">
                    <Field label="Full Name" required error={errors.contact_name}><input type="text" value={formData.contact_name} onChange={e => setField("contact_name", e.target.value)} placeholder="Your full name" style={{ ...inputStyle, borderColor: errors.contact_name ? "#dc2626" : "#d1d1d1" }} /></Field>
                    <Field label="Job Title" required error={errors.job_title}>
                      <select value={formData.job_title} onChange={e => setField("job_title", e.target.value)} style={{ ...selectStyle, borderColor: errors.job_title ? "#dc2626" : "#d1d1d1" }}>
                        <option value="" disabled>Select your role</option>
                        {["CEO / Founder","Managing Director","Sales Director","Marketing Manager","Interior Designer","Procurement Manager","Brand Manager","Project Manager","Other"].map(o => <option key={o}>{o}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div className="p-form-row">
                    <Field label="Company Name" required error={errors.company_name}><input type="text" value={formData.company_name} onChange={e => setField("company_name", e.target.value)} placeholder="Your company" style={{ ...inputStyle, borderColor: errors.company_name ? "#dc2626" : "#d1d1d1" }} /></Field>
                    <Field label="Business Email" required error={errors.email}><input type="email" value={formData.email} onChange={e => setField("email", e.target.value)} placeholder="you@company.com" style={{ ...inputStyle, borderColor: errors.email ? "#dc2626" : "#d1d1d1" }} /></Field>
                  </div>
                  <div className="p-form-row">
                    <Field label="Phone / WhatsApp" required error={errors.phone}><input type="tel" value={formData.phone} onChange={e => setField("phone", e.target.value)} placeholder="+971 50 000 0000" style={{ ...inputStyle, borderColor: errors.phone ? "#dc2626" : "#d1d1d1" }} /></Field>
                    <Field label="City" required error={errors.city}>
                      <select value={formData.city} onChange={e => setField("city", e.target.value)} style={{ ...selectStyle, borderColor: errors.city ? "#dc2626" : "#d1d1d1" }}>
                        <option value="" disabled>Select your city</option>
                        {["Dubai","Abu Dhabi","Sharjah","Ajman","Ras Al Khaimah","Fujairah","Umm Al Quwain","Other UAE City","Outside UAE"].map(o => <option key={o}>{o}</option>)}
                      </select>
                    </Field>
                  </div>

                  <StepDivider>Your Business</StepDivider>

                  <Field label="I Am a..." required error={errors.business_type}>
                    <select value={formData.business_type} onChange={e => setField("business_type", e.target.value)} style={{ ...selectStyle, borderColor: errors.business_type ? "#dc2626" : "#d1d1d1" }}>
                      <option value="" disabled>Select your business type</option>
                      {["Furniture Brand / Supplier","Interior Designer / Studio","Hotel / Hospitality","Real Estate Developer","Manufacturer / OEM Supplier","Décor / Accessories Brand","Villa Rental Company","Other"].map(o => <option key={o}>{o}</option>)}
                    </select>
                  </Field>

                  <Field label="Partnership Goal" required error={errors.partnership_interest}>
                    <select value={formData.partnership_interest} onChange={e => setField("partnership_interest", e.target.value)} style={{ ...selectStyle, borderColor: errors.partnership_interest ? "#dc2626" : "#d1d1d1" }}>
                      <option value="" disabled>What are you looking for?</option>
                      {["List Products on Platform","Open a Virtual Store","Showcase Design Portfolio","Source for a Large Project","Brand Partnership & Marketing","Investment / Strategic Partnership","Other"].map(o => <option key={o}>{o}</option>)}
                    </select>
                  </Field>

                  <div style={{ marginBottom: 20 }}>
                    <label style={labelStyle}>Message <span style={{ fontSize: "0.65rem", color: "#d1d1d1", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
                    <textarea value={formData.project_details} onChange={e => setField("project_details", e.target.value)} rows={3} placeholder="Briefly describe your business or project goals..." style={{ ...inputStyle, resize: "vertical", minHeight: 110, lineHeight: 1.6 }} />
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", fontSize: "0.82rem", color: "#737373", lineHeight: 1.6, fontWeight: 400 }}>
                      <input type="checkbox" checked={formData.consent} onChange={e => setField("consent", e.target.checked)} style={{ width: 15, height: 15, marginTop: 2, flexShrink: 0, accentColor: "#1a1a1a" }} />
                      <span>I agree to the SpaceMatch <Link href="/privacy-policy" style={{ color: GOLD, textDecoration: "underline" }}>Privacy Policy</Link> and consent to be contacted.</span>
                    </label>
                    {errors.consent && <span style={{ fontSize: "0.72rem", color: "#dc2626", marginTop: 5, display: "block" }}>{errors.consent}</span>}
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <SubmitBtn loading={loading} disabled={!formData.consent}>Submit Inquiry</SubmitBtn>
                  </div>
                </form>
              ) : (
                <div style={{ background: "#fff", border: "1px solid #e5e5e5", padding: "80px 40px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                  <div>
                    <div style={{ width: 64, height: 64, background: "#1a1a1a", color: GOLD, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", margin: "0 auto 24px" }}>✓</div>
                    <h3 style={{ fontFamily: "var(--font-playfair), serif", fontSize: "1.8rem", fontWeight: 700, marginBottom: 12 }}>Inquiry Received!</h3>
                    <p style={{ fontSize: "0.92rem", color: "#737373", maxWidth: 380, margin: "0 auto 24px" }}>Thank you for reaching out. A member of the SpaceMatch partnerships team will contact you within 24 hours.</p>
                    <Link href="/" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#1a1a1a", color: "#fff", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", padding: "13px 28px", textDecoration: "none" }}>Explore SpaceMatch</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Responsive grid styles */}
      <style>{`
        .p-trust-grid{display:grid;grid-template-columns:1fr 1px 1fr 1px 1fr 1px 1fr;align-items:center;}
        .p-two-col{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center;}
        .p-two-col-intro{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:flex-end;}
        .p-section-title{font-family:var(--font-playfair),serif;font-size:clamp(1.8rem,3vw,2.6rem);font-weight:700;line-height:1.2;color:#1a1a1a;margin-bottom:16px;}
        .p-section-title em{font-style:italic;color:#1a1a1a;}
        .p-services-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:20px;}
        .p-services-grid>:nth-child(1){grid-column:1/3;}
        .p-services-grid>:nth-child(2){grid-column:3/5;}
        .p-services-grid>:nth-child(3){grid-column:5/7;}
        .p-services-grid>:nth-child(4){grid-column:2/4;}
        .p-services-grid>:nth-child(5){grid-column:4/6;}
        .p-why-grid{display:grid;grid-template-columns:1fr 1.1fr;gap:56px;align-items:center;}
        .p-why-images{display:grid;grid-template-columns:1.3fr 1fr;grid-template-rows:auto auto;gap:10px;}
        .p-steps-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;}
        .p-step-arrow{display:block;}
        .p-tms-grid{grid-template-columns:repeat(3,1fr)!important;}
        .p-contact-grid{display:grid;grid-template-columns:1fr 1.8fr;gap:56px;align-items:flex-start;}
        .p-form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px;}
        .partner-editorial-row{display:grid;grid-template-columns:55% 45%;align-items:stretch;min-height:340px;border-top:1px solid #e5e5e5;}
        .partner-editorial-row:last-child{border-bottom:1px solid #e5e5e5;}
        .partner-editorial-row>:first-child{order:1;}
        .partner-editorial-row>:last-child{order:2;}
        .partner-editorial-alt>:first-child{order:2;}
        .partner-editorial-alt>:last-child{order:1;}
        @media(max-width:1100px){
          .p-trust-grid{grid-template-columns:1fr 1fr;gap:24px;} .trust-divider-p{display:none;}
          .p-two-col{grid-template-columns:1fr;gap:36px;} .p-img-accent{display:none!important;}
          .p-two-col-intro{grid-template-columns:1fr;gap:16px;}
          .p-services-grid{grid-template-columns:1fr 1fr;} .p-services-grid>*{grid-column:auto!important;}
          .p-why-grid{grid-template-columns:1fr;} .p-why-images{grid-template-columns:1fr 1fr;grid-template-rows:auto;}
          .p-steps-grid{grid-template-columns:1fr 1fr;} .p-step-arrow{display:none;}
          .p-tms-grid{grid-template-columns:1fr!important;}
          .p-contact-grid{grid-template-columns:1fr;gap:36px;}
          .partner-editorial-row{grid-template-columns:1fr;min-height:auto;}
          .partner-editorial-row>:first-child,.partner-editorial-alt>:first-child{order:1;position:relative;aspect-ratio:16/7;}
          .partner-editorial-row>:last-child,.partner-editorial-alt>:last-child{order:2;}
        }
        @media(max-width:640px){
          .p-services-grid{grid-template-columns:1fr;}
          .p-steps-grid{grid-template-columns:1fr;}
          .p-form-row{grid-template-columns:1fr;}
          .p-trust-grid{grid-template-columns:1fr 1fr;gap:20px;}
          section{padding-top:30px!important;padding-bottom:30px!important;}
          .p-hero-section{padding-top:0!important;padding-bottom:0!important;}
          .p-dark-cta-section{padding-top:56px!important;padding-bottom:56px!important;}
        }
      `}</style>
    </div>
  );
}

/* ── Small reusable bits ─────────────────────────────────── */

function SectionLabel({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <span style={{ display: "inline-block", fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase", color: GOLD, marginBottom: 14, ...style }}>{children}</span>;
}

function GoldBtn({ href, children }: { href: string; children: React.ReactNode }) {
  const [hov, setHov] = useState(false);
  return (
    <a href={href} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", background: hov ? GOLD : "#1a1a1a", color: "#fff", fontSize: "0.78rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", padding: "16px 36px", textDecoration: "none", transition: "background .3s" }} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>{children}</a>
  );
}

function GhostBtn({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", background: "transparent", color: "#fff", fontSize: "0.78rem", fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", padding: "16px 36px", border: "1px solid rgba(255,255,255,.6)", textDecoration: "none" }}>{children}</a>;
}

function StepDivider({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: GOLD, padding: "10px 0", marginBottom: 16, borderBottom: "1px solid #f3f3f3", marginTop: 8 }}>{children}</div>;
}

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#404040", marginBottom: 8, display: "block" }}>{label} {required && <span style={{ color: GOLD }}>*</span>}</label>
      {children}
      {error && <span style={{ fontSize: "0.72rem", color: "#dc2626", marginTop: 5, display: "block" }}>{error}</span>}
    </div>
  );
}

function SubmitBtn({ children, loading, disabled }: { children: React.ReactNode; loading: boolean; disabled?: boolean }) {
  const [hov, setHov] = useState(false);
  const isDisabled = loading || disabled;
  return (
    <button type="submit" disabled={isDisabled} style={{ background: hov && !isDisabled ? GOLD : "#1a1a1a", color: "#fff", border: "none", padding: "12px 32px", borderRadius: 9999, fontSize: "0.82rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", cursor: isDisabled ? "not-allowed" : "pointer", opacity: isDisabled ? 0.45 : 1, fontFamily: "var(--font-montserrat),sans-serif", transition: "background .3s, opacity .3s" }} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      {loading ? "Sending..." : children}
    </button>
  );
}

function ServiceCard({ num, img, title, desc, link }: { num: string; img: string; title: string; desc: string; link: string }) {
  const [hov, setHov] = useState(false);
  return (
    <article style={{ background: "#fff", border: "1px solid #e5e5e5", overflow: "hidden", transition: "box-shadow .3s,transform .3s", boxShadow: hov ? "0 8px 32px rgba(0,0,0,.10)" : "none", transform: hov ? "translateY(-4px)" : "none" }} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      <div style={{ position: "relative", aspectRatio: "16/9", overflow: "hidden" }}>
        <Image src={img} alt={title} fill style={{ objectFit: "cover", transition: "transform .6s", transform: hov ? "scale(1.05)" : "scale(1)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(0,0,0,.35) 0%,transparent 60%)" }} />
        <span style={{ position: "absolute", top: 14, left: 16, fontFamily: "var(--font-playfair),serif", fontSize: "2rem", fontWeight: 500, color: "rgba(255,255,255,.7)", lineHeight: 1 }}>{num}</span>
      </div>
      <div style={{ padding: 24 }}>
        <h3 style={{ fontFamily: "var(--font-playfair),serif", fontSize: "1.1rem", fontWeight: 700, marginBottom: 10, color: "#1a1a1a" }}>{title}</h3>
        <p style={{ fontSize: "0.88rem", color: "#737373", lineHeight: 1.7, marginBottom: 16 }}>{desc}</p>
        <Link href={link} style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: hov ? GOLD : "#1a1a1a", textDecoration: "none", transition: "color .3s" }}>Explore &rarr;</Link>
      </div>
    </article>
  );
}

function EditorialRow({ num, img, title, desc, tags, cta, ctaLink, alt }: { num: string; img: string; title: string; desc: string; tags: string[]; cta: string; ctaLink: string; alt: boolean }) {
  const [hov, setHov] = useState(false);
  return (
    <div className={`partner-editorial-row${alt ? " partner-editorial-alt" : ""}`} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      <div style={{ overflow: "hidden", position: "relative" }}>
        <Image src={img} alt={title} fill style={{ objectFit: "cover", transition: "transform .8s", transform: hov ? "scale(1.04)" : "scale(1)" }} />
      </div>
      <div style={{ padding: "36px 40px", display: "flex", flexDirection: "column", justifyContent: "center", background: "#fff" }}>
        <span style={{ display: "block", fontFamily: "var(--font-playfair),serif", fontSize: "3.2rem", fontWeight: 400, color: GOLD, opacity: hov ? 0.5 : 0.2, lineHeight: 1, marginBottom: 12, transition: "opacity .3s" }}>{num}</span>
        <h3 style={{ fontFamily: "var(--font-playfair),serif", fontSize: "clamp(1.1rem,1.6vw,1.5rem)", fontWeight: 700, color: "#1a1a1a", lineHeight: 1.3, marginBottom: 12 }}>{title}</h3>
        <p style={{ fontSize: "0.875rem", color: "#737373", lineHeight: 1.8, marginBottom: 20, maxWidth: 420 }}>{desc}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 24 }}>
          {tags.map(t => <span key={t} style={{ fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#404040", background: "#f9f9f9", border: `1px solid ${hov ? GOLD : "#e5e5e5"}`, padding: "5px 11px", transition: "border-color .3s" }}>{t}</span>)}
        </div>
        <Link href={ctaLink} style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#1a1a1a", borderBottom: "1.5px solid #d1d1d1", paddingBottom: 2, textDecoration: "none" }}
          onMouseEnter={e => { e.currentTarget.style.color = GOLD; e.currentTarget.style.borderColor = GOLD; }}
          onMouseLeave={e => { e.currentTarget.style.color = "#1a1a1a"; e.currentTarget.style.borderColor = "#d1d1d1"; }}>
          {cta} &rarr;
        </Link>
      </div>
    </div>
  );
}

function TestimonialCard({ initials, quote, name, role }: { initials: string; quote: string; name: string; role: string }) {
  const [hov, setHov] = useState(false);
  return (
    <article style={{ position: "relative", background: hov ? "#111111" : "#f8f7f5", padding: "48px 40px 40px", display: "flex", flexDirection: "column", cursor: "default", transition: "background .45s cubic-bezier(.4,0,.2,1)", overflow: "hidden" }} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: GOLD, transform: hov ? "scaleX(1)" : "scaleX(0)", transformOrigin: "left", transition: "transform .5s cubic-bezier(.4,0,.2,1)" }} />
      <div style={{ fontFamily: "var(--font-playfair),serif", fontSize: "5rem", lineHeight: 0.7, color: GOLD, opacity: hov ? 0.45 : 0.18, marginBottom: 20, transition: "opacity .45s", userSelect: "none" }}>&ldquo;</div>
      <blockquote style={{ fontFamily: "var(--font-playfair),serif", fontSize: "0.97rem", fontStyle: "italic", color: hov ? "rgba(255,255,255,.88)" : "#3a3a3a", lineHeight: 1.9, flex: 1, marginBottom: 36, transition: "color .45s" }}>{quote}</blockquote>
      <footer style={{ display: "flex", alignItems: "center", gap: 14, paddingTop: 24, borderTop: `1px solid ${hov ? "rgba(255,255,255,.1)" : "#ebebeb"}`, transition: "border-color .45s" }}>
        <div style={{ width: 46, height: 46, borderRadius: "50%", background: GOLD, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", flexShrink: 0 }}>{initials}</div>
        <div style={{ flex: 1 }}>
          <strong style={{ display: "block", fontSize: "0.88rem", fontWeight: 600, color: hov ? GOLD : "#1a1a1a", marginBottom: 3, transition: "color .45s" }}>{name}</strong>
          <span style={{ display: "block", fontSize: "0.74rem", color: hov ? "rgba(255,255,255,.45)" : "#737373", transition: "color .45s" }}>{role}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 3, alignItems: "flex-end" }}>
          {[0,1,2,3,4].map(j => <span key={j} style={{ display: "block", width: 4, height: 4, borderRadius: "50%", background: GOLD, opacity: hov ? 0.9 : 0.35, transition: `opacity .45s ease ${j*.04}s` }} />)}
        </div>
      </footer>
    </article>
  );
}
