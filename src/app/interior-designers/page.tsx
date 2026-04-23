"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import s from "./InteriorDesigners.module.css";
import { createDesignerApplicationService } from "@/services/designerApplication.service";
import { sendDesignerApplicationEmail } from "@/services/email";
import { trackEvent } from "@/lib/analytics";

const MARQUEE_ITEMS = [
  "Premium Portfolio",
  "UAE High-Net-Worth Clients",
  "Exclusive Commission Opportunity",
  "Direct Lead Generation",
  "Luxury Brand Access",
  "United Arab Emirates",
];

const BENEFITS = [
  {
    num: "01",
    icon: "fa-solid fa-bullseye",
    title: "High-Intent Clients",
    desc: "Reach buyers actively investing in their spaces.",
  },
  {
    num: "02",
    icon: "fa-solid fa-layer-group",
    title: "Premium Portfolio Showcase",
    desc: "A dedicated page built to present your work in a context that commands respect.",
  },
  {
    num: "03",
    icon: "fa-solid fa-bolt",
    title: "Direct Lead Generation",
    desc: "Conversion-engineered profile. Direct inquiries, real projects.",
  },
  {
    num: "04",
    icon: "fa-solid fa-gem",
    title: "Multiple Luxury Brands",
    desc: "Access to a curated selection of verified luxury furniture brands.",
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    icon: "fa-solid fa-file-pen",
    title: "Fill Out the Form",
    desc: "Complete the designer application form with your details.",
  },
  {
    num: "02",
    icon: "fa-solid fa-magnifying-glass",
    title: "Team Review",
    desc: "The SpaceMatch team reviews your application.",
  },
  {
    num: "03",
    icon: "fa-solid fa-circle-check",
    title: "Confirmation",
    desc: "Approved designers receive credentials and can begin immediately.",
    gold: true,
  },
];

const NAV_HEIGHT = 80;

export default function InteriorDesignersPage() {
  const [stickyVisible, setStickyVisible] = useState(false);
  const [toast, setToast] = useState<{ msg: string; hide: boolean; type: "success" | "error" } | null>(null);
  const [formSuccess, setFormSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isDesktop, setIsDesktop] = useState(false);
  const applicationStartedRef = useRef(false);

  const heroRef = useRef<HTMLElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const profileCardRef = useRef<HTMLDivElement>(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const ringPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const touch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    setIsDesktop(!touch);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (heroRef.current) {
        const heroBottom = heroRef.current.getBoundingClientRect().bottom;
        setStickyVisible(heroBottom < 0);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            const delay = el.getAttribute("data-delay") || "0";
            el.style.transitionDelay = `${delay}s`;
            el.classList.add(s.revealVisible);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      e.preventDefault();
      const id = hash.slice(1);
      const el = document.getElementById(id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT - 8;
        window.scrollTo({ top, behavior: "smooth" });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;

    const dot = cursorDotRef.current;
    const ring = cursorRingRef.current;
    if (!dot || !ring) return;

    const onMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      dot.style.left = `${e.clientX - 3.5}px`;
      dot.style.top = `${e.clientY - 3.5}px`;
    };
    const onDown = () => dot.classList.add(s.cursorDotClick);
    const onUp = () => dot.classList.remove(s.cursorDotClick);
    const hoverSel = "a, button, [role='button'], input, select, textarea, label, [data-card]";
    const onOver = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest(hoverSel)) ring.classList.add(s.cursorRingHover);
    };
    const onOut = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest(hoverSel)) ring.classList.remove(s.cursorRingHover);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    let raf: number;
    const lerp = () => {
      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.12;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.12;
      ring.style.left = `${ringPos.current.x - 16}px`;
      ring.style.top = `${ringPos.current.y - 16}px`;
      raf = requestAnimationFrame(lerp);
    };
    raf = requestAnimationFrame(lerp);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      cancelAnimationFrame(raf);
    };
  }, [isDesktop]);

  const onProfileMouseMove = useCallback((e: React.MouseEvent) => {
    if (!profileCardRef.current) return;
    const rect = profileCardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    profileCardRef.current.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 4}deg)`;
  }, []);

  const onProfileMouseLeave = useCallback(() => {
    if (profileCardRef.current) {
      profileCardRef.current.style.transform = "rotateY(-4deg) rotateX(1.5deg)";
    }
  }, []);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT - 8;
      window.scrollTo({ top, behavior: "smooth" });
    }
    trackEvent("designer_section_cta_clicked", { target_section: id });
  }, []);

  const handleApplicationStart = useCallback(() => {
    if (applicationStartedRef.current) return;
    applicationStartedRef.current = true;
    trackEvent("designer_application_started");
  }, []);

  const showToast = useCallback((msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, hide: false, type });
    setTimeout(() => setToast((t) => (t ? { ...t, hide: true } : null)), 3500);
    setTimeout(() => setToast(null), 4000);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const errs: Record<string, string> = {};
    const allTouched: Record<string, boolean> = {};

    const name = (data.get("name") as string || "").trim();
    const email = (data.get("email") as string || "").trim();
    const phone = (data.get("phone") as string || "").trim();
    const company = (data.get("company") as string || "").trim();
    const portfolio = (data.get("portfolio") as string || "").trim();
    const consent = form.querySelector<HTMLInputElement>('input[name="consent"]');

    ["name", "email", "phone", "company", "portfolio", "consent"].forEach(
      (f) => (allTouched[f] = true)
    );

    if (!name || name.length < 2) errs.name = "Full name is required (at least 2 characters)";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Valid email is required";
    const digits = phone.replace(/\D/g, "");
    if (!phone || digits.length < 6) errs.phone = "Valid phone number is required";
    if (!company || company.length < 2) errs.company = "Studio or company name is required";
    if (!portfolio || (!/^https?:\/\/.+\..+/.test(portfolio) && portfolio.length <= 4)) {
      errs.portfolio = "Please enter a valid portfolio URL";
    }
    if (!consent?.checked) errs.consent = "You must agree to the Terms & Privacy Policy";

    setErrors(errs);
    setTouched(allTouched);

    if (Object.keys(errs).length > 0) {
      const firstKey = Object.keys(errs)[0];
      const firstEl = form.querySelector(`[name="${firstKey}"]`) as HTMLElement | null;
      firstEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast("Please fix the errors above", "error");
      trackEvent("designer_application_failed", {
        error_message: "validation_failed",
        field_errors: Object.keys(errs),
      });
      return;
    }

    try {
      const payload = {
        fullName: name,
        email,
        phone,
        studioName: company,
        portfolioUrl: portfolio,
      };

      // Save to DB
      await createDesignerApplicationService(payload);

      // Send email to contact@spacematch.ae
      await sendDesignerApplicationEmail(payload);

      setFormSuccess(true);
      showToast("Application submitted successfully!", "success");
      trackEvent("designer_application_submitted", {
        has_company: !!company,
        has_portfolio_url: !!portfolio,
      });
    } catch (err) {
      console.error(err);
      showToast("Something went wrong. Please try again.", "error");
      trackEvent("designer_application_failed", {
        error_message: err instanceof Error ? err.message : "unknown_error",
        field_errors: [],
      });
    }
  };

  const inputClass = (field: string) => {
    if (!touched[field]) return s.formInput;
    return `${s.formInput} ${errors[field] ? s.err : s.ok}`;
  };

  return (
    <div className={s.page}>
      {/* Custom cursor disabled — uncomment to re-enable
      {isDesktop && (
        <>
          <div ref={cursorDotRef} className={s.cursorDot} />
          <div ref={cursorRingRef} className={s.cursorRing} />
        </>
      )}
      */}

      {/* HERO */}
      <section className={s.hero} ref={heroRef} id="hero">
        <div
          className={s.heroBg}
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1600&q=82&auto=format&fit=crop')",
          }}
        />
        <div className={s.heroOverlay} />
        <div className={s.heroContent}>
          <div className={s.heroEyebrow} data-reveal>
            <span className={s.heroDot} />
            FOR INTERIOR DESIGNERS · UAE
          </div>
          <h1 className={s.heroTitle} data-reveal data-delay="0.15">
            Your talent deserves<br />the <em>right audience.</em>
          </h1>
          <p className={s.heroSub} data-reveal data-delay="0.3">
            SpaceMatch connects elite designers with high-intent UAE clients, giving your practice
            the visibility and infrastructure it deserves.
          </p>
          <div className={s.heroBtns} data-reveal data-delay="0.45">
            <button className={s.btnPrimary} onClick={() => scrollTo("apply")}>
              Join as a Designer →
            </button>
            <button className={s.btnOutline} onClick={() => scrollTo("about")}>
              Explore Platform
            </button>
          </div>
        </div>
        <div className={s.scrollIndicator}>
          <div className={s.scrollLine} />
          <span>SCROLL</span>
        </div>
      </section>

      {/* MARQUEE */}
      <div className={s.marquee}>
        <div className={s.marqueeTrack}>
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              className={s.marqueeItem}
              key={i}
              role="button"
              tabIndex={0}
              onClick={() =>
                trackEvent("designer_marquee_clicked", { item_label: item })
              }
            >
              {item} <span className={s.marqueeSep}>✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ABOUT */}
      <section className={`${s.section} ${s.about}`} id="about">
        <div className={s.aboutGrid}>
          <div className={s.aboutImagesWrap} data-reveal>
            <div className={s.aboutImgMain}>
              <img
                src="https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=900&q=82"
                alt="Luxury interior"
              />
              <div className={s.aboutImgBadge}>
                <i className="fa-solid fa-shield-check" /> VERIFIED UAE PLATFORM
              </div>
            </div>
            <div className={s.aboutImgFloat}>
              <img
                src="https://images.unsplash.com/photo-1616137466211-f939a420be84?w=400&q=75"
                alt="Interior detail"
              />
            </div>
          </div>
          <div className={s.aboutCopy}>
            <div className={s.sectionTag} data-reveal>THE PLATFORM</div>
            <h2 className={s.sectionTitle} data-reveal data-delay="0.1">
              More than a marketplace.<br /><em>A growth engine.</em>
            </h2>
            <p className={s.aboutLead} data-reveal data-delay="0.2">
              SpaceMatch is the UAE&apos;s first curated platform built to convert interior design
              talent into a scalable, lead-generating business.
            </p>
            <p className={s.aboutBody} data-reveal data-delay="0.25">
              We connect your practice with property owners, developers, and luxury homeowners who
              are actively investing, not just browsing.
            </p>
            <div className={s.aboutCards} data-reveal data-delay="0.3">
              {[
                { icon: "fa-solid fa-award", title: "Curated Positioning", desc: "Displayed alongside UAE's finest furniture brands" },
                { icon: "fa-solid fa-chart-line", title: "Business-First Design", desc: "Built for lead generation, not just exposure" },
                { icon: "fa-solid fa-percent", title: "Low Commission", desc: "Competitive rates that respect your work" },
              ].map((c, i) => (
                <div className={s.aboutCard} key={i} data-card>
                  <div className={s.aboutCardIcon}><i className={c.icon} /></div>
                  <div>
                    <h4>{c.title}</h4>
                    <p>{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className={s.btnDark} onClick={() => scrollTo("apply")} data-reveal data-delay="0.35">
              Start Your Application →
            </button>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className={`${s.section} ${s.benefits}`} id="benefits">
        <div className={s.benefitsGrid}>
          <div className={s.benefitsLeft}>
            <div className={s.sectionTag} data-reveal>WHY JOIN SPACEMATCH</div>
            <h2 className={`${s.sectionTitle} ${s.sectionTitleLight}`} data-reveal data-delay="0.1">
              Built for designers who<br /><em>mean business.</em>
            </h2>
            <p className={s.benefitsIntro} data-reveal data-delay="0.2">
              Every feature is designed to move your practice forward, not to add complexity to
              your day.
            </p>
          </div>
          <div className={s.benefitsRight}>
            {BENEFITS.map((b, i) => (
              <div className={s.brow} data-reveal data-delay={`${i * 0.1}`} key={i} data-card>
                <div className={s.browIcon}><i className={b.icon} /></div>
                <div className={s.browCopy}>
                  <h3>{b.title}</h3>
                  <p>{b.desc}</p>
                </div>
                <div className={s.browNum}>{b.num}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className={`${s.section} ${s.process}`} id="process">
        <div className={s.processHeader}>
          <div className={s.sectionTag} data-reveal>APPLICATION PROCESS</div>
          <h2 className={s.sectionTitle} data-reveal data-delay="0.1">
            Join in <em>three steps.</em>
          </h2>
          <p className={s.processDesc} data-reveal data-delay="0.2">
            Joining SpaceMatch is a straightforward process. We review every application
            individually to ensure the designers we onboard meet our standards, and that the
            platform is the right fit for you.
          </p>
        </div>
        <div className={s.processTimeline}>
          {PROCESS_STEPS.map((step, i) => (
            <React.Fragment key={i}>
              <div className={`${s.processStep} ${step.gold ? s.processStepGold : ""}`} data-reveal data-delay={`${i * 0.15}`} data-card>
                <div className={s.processMarker}>{step.num}</div>
                <div className={s.processIcon}><i className={step.icon} /></div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
              {i < PROCESS_STEPS.length - 1 && (
                <div className={s.processArrow}>
                  <i className="fa-solid fa-arrow-right" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
        <div className={s.processInfoBox} data-reveal data-delay="0.3" data-card>
          <div className={s.processInfoIcon}><i className="fa-solid fa-envelope-open-text" /></div>
          <div>
            <h4>What happens after approval?</h4>
            <p>
              Once your application is approved, you will receive an email containing your account
              login and password. From there, you can access the SpaceMatch platform, explore the
              product catalog, and begin accepting design briefs.
            </p>
          </div>
        </div>
      </section>

      {/* PROFILE */}
      <section className={`${s.section} ${s.profileSection}`} id="profile">
        <div className={s.profileGrid}>
          <div className={s.profileCopy}>
            <div className={s.sectionTag} data-reveal>YOUR DIGITAL IDENTITY</div>
            <h2 className={s.sectionTitle} data-reveal data-delay="0.1">
              A profile that<br /><em>works for you.</em>
            </h2>
            <p className={s.profileLead} data-reveal data-delay="0.2">
              Every approved designer receives a fully dedicated page, always live, built to
              convert visitors into qualified inquiries.
            </p>
            <div className={s.profileFeatures}>
              {[
                { icon: "fa-solid fa-images", title: "Portfolio Gallery", desc: "High-resolution imagery in a clean, editorial format" },
                { icon: "fa-solid fa-list-check", title: "Services & Specialties", desc: "Residential, commercial, hospitality, FF&E" },
                { icon: "fa-solid fa-tag", title: "Transparent Pricing", desc: "Set expectations upfront. Attract clients who match your value" },
                { icon: "fa-solid fa-paper-plane", title: "Direct Inquiry System", desc: "Clients reach you through an integrated contact form" },
                { icon: "fa-solid fa-circle-check", title: "Verified Badge", desc: "A trust signal that sets you apart in a competitive market" },
              ].map((f, i) => (
                <div className={s.profileFeatureItem} data-reveal data-delay={`${i * 0.08}`} key={i} data-card>
                  <div className={s.profileFeatureIcon}><i className={f.icon} /></div>
                  <div>
                    <h4>{f.title}</h4>
                    <p>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className={s.profileMockup}
            data-reveal
            data-delay="0.2"
            onMouseMove={onProfileMouseMove}
            onMouseLeave={onProfileMouseLeave}
          >
            <div className={s.profileCard} ref={profileCardRef}>
              <div className={s.profileChrome}>
                <span className={s.chromeDot} style={{ background: "#ff5f57" }} />
                <span className={s.chromeDot} style={{ background: "#febc2e" }} />
                <span className={s.chromeDot} style={{ background: "#28c840" }} />
                <span className={s.chromeUrl}>spacematch.ae/designers/layla-studio</span>
              </div>
              <div className={s.profileCoverWrap}>
                <img
                  src="https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=720&q=78"
                  alt="Designer cover"
                  className={s.profileCover}
                />
                <div className={s.profileVerified}>
                  <i className="fa-solid fa-circle-check" /> VERIFIED DESIGNER
                </div>
              </div>
              <div className={s.profileIdentity}>
                <div className={s.profileAvatarWrap}>
                  <img
                    src="https://images.unsplash.com/photo-1573496799652-408c2ac9fe98?w=100&q=80&crop=face"
                    alt="Layla Al Mansouri"
                    className={s.profileAvatar}
                  />
                </div>
                <div className={s.profileIdentityInfo}>
                  <h4>Layla Al Mansouri</h4>
                  <span>Al Mansouri Studio · Dubai</span>
                </div>
                <button className={s.profileInquireBtn} onClick={() => scrollTo("apply")}>Inquire</button>
              </div>
              <div className={s.profileTags}>
                {["Residential", "Hospitality", "FF&E", "Luxury Fit-Out"].map((t) => (
                  <span key={t} className={s.profileTag}>{t}</span>
                ))}
              </div>
              <div className={s.profileGallery}>
                {[
                  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=260&q=70",
                  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=260&q=70",
                  "https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=260&q=70",
                  "https://images.unsplash.com/photo-1616137466211-f939a420be84?w=260&q=70",
                ].map((src, i) => (
                  <img key={i} src={src} alt={`Gallery ${i + 1}`} className={s.profileGalleryImg} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* APPLY */}
      <section className={`${s.section} ${s.apply}`} id="apply">
        <div className={s.applyGlow} />
        <div className={s.applyGrid}>
          <div className={s.applyCopy}>
            <div className={s.sectionTag} data-reveal>APPLY NOW</div>
            <h2 className={`${s.sectionTitle} ${s.sectionTitleLight}`} data-reveal data-delay="0.1">
              Ready to <em>grow your practice?</em>
            </h2>
            <p className={s.applyDesc} data-reveal data-delay="0.2">
              Complete the form below and our team will review your application within 48 business
              hours. We evaluate every submission individually to ensure the best fit.
            </p>
            <div className={s.applyTrust} data-reveal data-delay="0.3">
              {[
                { icon: "fa-solid fa-lock", label: "Data never shared" },
                { icon: "fa-solid fa-clock", label: "48h response time" },
                { icon: "fa-solid fa-envelope", label: "hello@spacematch.ae" },
              ].map((t, i) => (
                <div key={i} className={s.applyTrustItem}>
                  <i className={t.icon} />
                  <span>{t.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={s.formCard} data-reveal>
            {formSuccess ? (
              <div className={s.formSuccess}>
                <i className="fa-solid fa-circle-check" />
                <h3>Application Received!</h3>
                <p>
                  Our curatorial team will review your profile within 48 hours.
                </p>
                <button className={s.formSubmitBtn} onClick={() => scrollTo("hero")}>
                  Explore SpaceMatch →
                </button>
              </div>
            ) : (
              <>
                <div className={s.formCardHeader}>
                  <h3>Designer Application</h3>
                  <p>All fields marked * are required.</p>
                </div>
                <div className={s.formCardBody}>
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    onFocusCapture={(e) => {
                      const t = e.target as HTMLElement;
                      if (
                        t.tagName === "INPUT" ||
                        t.tagName === "TEXTAREA" ||
                        t.tagName === "SELECT"
                      ) {
                        handleApplicationStart();
                      }
                    }}
                  >
                    <div className={s.formGroup}>
                      <label className={s.formLabel}>FULL NAME *</label>
                      <input
                        type="text"
                        name="name"
                        className={inputClass("name")}
                        placeholder="Your full name"
                      />
                      {errors.name && <div className={s.formError}>{errors.name}</div>}
                    </div>
                    <div className={s.formGroup}>
                      <label className={s.formLabel}>EMAIL ADDRESS *</label>
                      <input
                        type="email"
                        name="email"
                        className={inputClass("email")}
                        placeholder="your@studio.ae"
                      />
                      {errors.email && <div className={s.formError}>{errors.email}</div>}
                    </div>
                    <div className={s.formGroup}>
                      <label className={s.formLabel}>PHONE *</label>
                      <div className={s.phoneWrap}>
                        <span className={s.phonePrefix}>+971</span>
                        <input
                          type="tel"
                          name="phone"
                          className={inputClass("phone")}
                          placeholder="50 123 4567"
                        />
                      </div>
                      {errors.phone && <div className={s.formError}>{errors.phone}</div>}
                    </div>
                    <div className={s.formGroup}>
                      <label className={s.formLabel}>STUDIO / COMPANY NAME *</label>
                      <input
                        type="text"
                        name="company"
                        className={inputClass("company")}
                        placeholder="Your Studio Name"
                      />
                      {errors.company && <div className={s.formError}>{errors.company}</div>}
                    </div>
                    <div className={s.formGroup}>
                      <label className={s.formLabel}>PORTFOLIO / WEBSITE URL *</label>
                      <input
                        type="url"
                        name="portfolio"
                        className={inputClass("portfolio")}
                        placeholder="https://yourstudio.ae"
                      />
                      {errors.portfolio && <div className={s.formError}>{errors.portfolio}</div>}
                    </div>
                    <div className={s.consentRow}>
                      <input
                        type="checkbox"
                        name="consent"
                        id="consent"
                        className={s.consentCheck}
                        onChange={(e) =>
                          trackEvent("designer_application_consent_toggled", {
                            consent: e.target.checked,
                          })
                        }
                      />
                      <label htmlFor="consent" className={s.consentLabel}>
                        I agree to SpaceMatch&apos;s{" "}
                        <Link href="/terms" target="_blank" rel="noopener noreferrer">Terms</Link>
                        {" & "}
                        <Link href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>
                        .
                      </label>
                    </div>
                    {errors.consent && (
                      <div className={s.formError} style={{ marginTop: "-0.75rem", marginBottom: "1rem" }}>
                        {errors.consent}
                      </div>
                    )}
                    <button type="submit" className={s.formSubmitBtn}>
                      Submit Application →
                    </button>
                    <p className={s.formHint}>
                      <i className="fa-solid fa-clock" style={{ color: "var(--id-gold-dk)" }} />
                      {" "}Our team responds within 48 business hours.
                    </p>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* STICKY CTA */}
      <div className={`${s.stickyCta} ${stickyVisible ? s.stickyCtaVisible : ""}`}>
        <span className={s.stickyCtaText}>Ready to grow your practice?</span>
        <button className={s.stickyCtaBtn} onClick={() => scrollTo("apply")}>
          Apply Now →
        </button>
      </div>

      {/* TOAST */}
      {toast && (
        <div className={`${s.toast} ${toast.type === "error" ? s.toastError : s.toastSuccess} ${toast.hide ? s.toastHide : ""}`}>
          <i className={toast.type === "error" ? "fa-solid fa-circle-xmark" : "fa-solid fa-circle-check"} />
          {" "}{toast.msg}
        </div>
      )}
    </div>
  );
}
