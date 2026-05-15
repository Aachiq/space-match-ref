"use client"
import { useCallback, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { createDesignerApplicationService } from "@/services/designerApplication.service";
import { sendDesignerApplicationEmail } from "@/services/email";
import { scrollTo } from "./HeroInteriorDesign";
import Link from "next/link";
import { Lock, Clock, Mail, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function ApplySection() {
  const [formSuccess, setFormSuccess] = useState(false);
  const [toast, setToast] = useState<{ msg: string; hide: boolean; type: "success" | "error" } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [stickyVisible] = useState(false);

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
      await createDesignerApplicationService(payload);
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

  const inputBase = "w-full px-3 py-2.5 border-[1.5px] rounded-[5px] text-[0.84rem] bg-white text-[#1a1a2e] box-border transition-all duration-[260ms] focus:outline-none focus:border-[#111111] focus:shadow-[0_0_0_3px_rgba(0,0,0,0.07)] placeholder:text-[#7a7a94]";
  const inputClass = (field: string) => {
    if (!touched[field]) return inputBase + " border-black/10";
    return inputBase + (errors[field] ? " border-[#c53030]" : " border-[#2a7a50]");
  };

  const TRUST = [
    { Icon: Lock, label: "Data never shared" },
    { Icon: Clock, label: "48h response time" },
    { Icon: Mail, label: "hello@spacematch.ae" },
  ];

  return (
    <>
      <section className="bg-[#0d0d0d] relative overflow-hidden py-[clamp(72px,8vw,112px)] px-[clamp(24px,6vw,80px)]" id="apply">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 40% 60% at 8% 50%, rgba(241,201,117,0.05), transparent), radial-gradient(ellipse 40% 60% at 88% 50%, rgba(241,201,117,0.05), transparent)" }} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start max-w-[1200px] mx-auto relative">
          <div>
            <motion.div
              className="inline-flex items-center gap-2.5 text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-[#f1c975] mb-[18px] before:content-[''] before:block before:w-[26px] before:h-px before:bg-current before:flex-shrink-0"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -36px 0px" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              APPLY NOW
            </motion.div>
            <motion.h2
              className="font-playfair text-[clamp(2.1rem,4.2vw,3.6rem)] font-light text-white leading-[1.15] mb-7 [&>em]:italic [&>em]:text-[#f1c975]"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -36px 0px" }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              Ready to <em>grow your practice?</em>
            </motion.h2>
            <motion.p
              className="text-[0.9rem] text-white/50 leading-[1.85] mb-8"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -36px 0px" }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              Complete the form below and our team will review your application within 48 business
              hours. We evaluate every submission individually to ensure the best fit.
            </motion.p>
            <motion.div
              className="flex flex-wrap gap-[18px] pt-4"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -36px 0px" }}
              transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {TRUST.map(({ Icon, label }, i) => (
                <div key={i} className="flex items-center gap-1.5 text-[0.74rem] text-white/32">
                  <Icon className="w-3.5 h-3.5 text-[#f1c975]" />
                  <span className="text-[#ffffff52]">{label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            className="bg-white rounded-[14px] shadow-[0_24px_64px_rgba(0,0,0,0.36)] overflow-hidden"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -36px 0px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {formSuccess ? (
              <div className="px-8 py-12 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#f1c975] mx-auto mb-4" />
                <h3 className="font-playfair text-[1.5rem] text-[#0d0d0d] mb-3">Application Received!</h3>
                <p className="text-[0.9rem] text-[#3d3d55] leading-[1.7] mb-6">
                  Our curatorial team will review your profile within 48 hours.
                </p>
                <button
                  className="w-full py-[15px] bg-[#f1c975] text-[#0d0d0d] border-0 rounded text-[0.92rem] font-semibold cursor-pointer flex items-center justify-center transition-all duration-[260ms] hover:bg-[#f7dda0] hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(241,201,117,0.38)]"
                  onClick={() => scrollTo("hero")}
                >
                  Explore SpaceMatch →
                </button>
              </div>
            ) : (
              <>
                <div className="px-6 py-5 pb-4 border-b border-black/8">
                  <h3 className="font-playfair text-[1.2rem] font-normal text-[#0d0d0d] mb-1">Designer Application</h3>
                  <p className="text-[0.74rem] text-[#7a7a94] m-0">All fields marked * are required.</p>
                </div>
                <div className="px-6 py-4 pb-6">
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    onFocusCapture={(e) => {
                      const t = e.target as HTMLElement;
                      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT") {
                        handleApplicationStart();
                      }
                    }}
                  >
                    <div className="mb-4">
                      <label className="block text-[0.65rem] font-semibold tracking-[0.1em] text-[#3d3d55] mb-1.5">FULL NAME *</label>
                      <input type="text" name="name" className={inputClass("name")} placeholder="Your full name" />
                      {errors.name && <div className="text-[0.72rem] text-[#c53030] mt-1">{errors.name}</div>}
                    </div>
                    <div className="mb-4">
                      <label className="block text-[0.65rem] font-semibold tracking-[0.1em] text-[#3d3d55] mb-1.5">EMAIL ADDRESS *</label>
                      <input type="email" name="email" className={inputClass("email")} placeholder="your@studio.ae" />
                      {errors.email && <div className="text-[0.72rem] text-[#c53030] mt-1">{errors.email}</div>}
                    </div>
                    <div className="mb-4">
                      <label className="block text-[0.65rem] font-semibold tracking-[0.1em] text-[#3d3d55] mb-1.5">PHONE *</label>
                      <div className="flex">
                        <span className="flex items-center px-2.5 bg-black/3 border-[1.5px] border-black/10 border-r-0 rounded-l-[5px] text-[0.84rem] text-[#3d3d55] whitespace-nowrap font-medium">+971</span>
                        <input type="tel" name="phone" className={inputClass("phone") + " rounded-l-none"} placeholder="50 123 4567" />
                      </div>
                      {errors.phone && <div className="text-[0.72rem] text-[#c53030] mt-1">{errors.phone}</div>}
                    </div>
                    <div className="mb-4">
                      <label className="block text-[0.65rem] font-semibold tracking-[0.1em] text-[#3d3d55] mb-1.5">STUDIO / COMPANY NAME *</label>
                      <input type="text" name="company" className={inputClass("company")} placeholder="Your Studio Name" />
                      {errors.company && <div className="text-[0.72rem] text-[#c53030] mt-1">{errors.company}</div>}
                    </div>
                    <div className="mb-4">
                      <label className="block text-[0.65rem] font-semibold tracking-[0.1em] text-[#3d3d55] mb-1.5">PORTFOLIO / WEBSITE URL *</label>
                      <input type="url" name="portfolio" className={inputClass("portfolio")} placeholder="https://yourstudio.ae" />
                      {errors.portfolio && <div className="text-[0.72rem] text-[#c53030] mt-1">{errors.portfolio}</div>}
                    </div>
                    <div className="flex items-start gap-2 my-4">
                      <input
                        type="checkbox"
                        name="consent"
                        id="consent"
                        className="mt-0.5 accent-[#111111] w-[15px] h-[15px] rounded flex-shrink-0"
                        onChange={(e) => trackEvent("designer_application_consent_toggled", { consent: e.target.checked })}
                      />
                      <label htmlFor="consent" className="text-[0.8rem] text-[#3d3d55] leading-[1.5] cursor-pointer [&>a]:text-[#111111] [&>a]:underline">
                        I agree to SpaceMatch&apos;s{" "}
                        <Link href="/terms" target="_blank" rel="noopener noreferrer">Terms</Link>
                        {" & "}
                        <Link href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.
                      </label>
                    </div>
                    {errors.consent && (
                      <div className="text-[0.72rem] text-[#c53030] -mt-3 mb-4">{errors.consent}</div>
                    )}
                    <button
                      type="submit"
                      className="w-full py-[15px] bg-[#f1c975] text-[#0d0d0d] border-0 rounded text-[0.92rem] font-semibold cursor-pointer flex items-center justify-center transition-all duration-[260ms] hover:bg-[#f7dda0] hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(241,201,117,0.38)]"
                    >
                      Submit Application →
                    </button>
                    <p className="text-[0.7rem] text-[#7a7a94] text-center mt-3 mb-0 flex items-center justify-center gap-1.5">
                      <Clock className="w-3 h-3 text-[#c9973e]" />
                      Our team responds within 48 business hours.
                    </p>
                  </form>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </section>

      <div
        className={`fixed bottom-[22px] left-1/2 z-[9000] flex items-center gap-3 bg-black/95 backdrop-blur-[16px] border border-[#f1c975]/15 rounded-full px-5 py-[9px] pr-3 whitespace-nowrap transition-transform duration-[400ms] ${stickyVisible ? "-translate-x-1/2 translate-y-0" : "-translate-x-1/2 translate-y-[120%]"}`}
      >
        <span className="text-[0.82rem] text-white/70 hidden sm:block">Ready to grow your practice?</span>
        <button
          className="bg-[#f1c975] text-[#0d0d0d] border-0 rounded-full text-[0.8rem] font-semibold px-[18px] py-[9px] cursor-pointer transition-colors duration-[260ms] hover:bg-[#f7dda0]"
          onClick={() => scrollTo("apply")}
        >
          Apply Now →
        </button>
      </div>

      {toast && (
        <div
          className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[99999] flex items-center gap-2 px-5 py-3 rounded-full text-[0.85rem] font-medium shadow-[0_8px_32px_rgba(0,0,0,0.2)] ${toast.type === "error" ? "bg-[#3a1a1a] text-[#fca5a5]" : "bg-[#1a3a2a] text-[#6ee7a0]"} ${toast.hide ? "animate-[toastOut_0.3s_ease_forwards]" : "animate-[toastIn_0.3s_ease]"}`}
          style={{ animationFillMode: "forwards" }}
        >
          {toast.type === "error" ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {" "}{toast.msg}
        </div>
      )}

      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateX(-50%) translateY(20px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes toastOut {
          to { opacity: 0; transform: translateX(-50%) translateY(20px); }
        }
      `}</style>
    </>
  );
}
