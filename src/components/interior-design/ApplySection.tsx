"use client"
import { useCallback, useRef, useState } from "react";
import s from "../../app/interior-designers/InteriorDesigners.module.css";
import { trackEvent } from "@/lib/analytics";
import { createDesignerApplicationService } from "@/services/designerApplication.service";
import { sendDesignerApplicationEmail } from "@/services/email";
import { scrollTo } from "./HeroInteriorDesign";
import Link from "next/link";

export default function ApplySection() {

    const [formSuccess, setFormSuccess] = useState(false);
    const [toast, setToast] = useState<{ msg: string; hide: boolean; type: "success" | "error" } | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [stickyVisible, setStickyVisible] = useState(false);

  const applicationStartedRef = useRef(false);
    const showToast = useCallback((msg: string, type: "success" | "error" = "success") => {
        setToast({ msg, hide: false, type });
        setTimeout(() => setToast((t) => (t ? { ...t, hide: true } : null)), 3500);
        setTimeout(() => setToast(null), 4000);
    }, []);

     const handleApplicationStart = useCallback(() => {
    if (applicationStartedRef.current) return;
    applicationStartedRef.current = true;
    trackEvent("designer_application_started");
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
        <>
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
        </>
    )
}
