"use client";

import { useState, useCallback, useEffect } from "react";
import { X, Check, Loader2 } from "lucide-react";
import { usePartnerModal } from "./PartnerModalContext";
import { createPartnerInquiryService } from "@/services/project.service";
import { sendPartnerInquiryEmail } from "@/services/email";

const JOB_TITLES = [
  "CEO / Managing Director",
  "Co-Founder / Owner",
  "Sales & Business Development",
  "Interior Designer",
  "Project Manager",
  "Procurement Manager",
  "Other",
];

const BUSINESS_TYPES = [
  "Furniture Brand / Manufacturer",
  "Interior Design Studio",
  "Hotel / Hospitality Group",
  "Real Estate Developer",
  "Décor Brand",
  "Other",
];

const PARTNERSHIP_INTERESTS = [
  "List Products on Marketplace",
  "Showcase Design Portfolio",
  "Large-scale Furnishing Project",
  "B2B Procurement",
  "Strategic Partnership",
  "Other",
];

const CITIES = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Fujairah",
  "Umm Al Quwain",
  "Outside UAE",
];

interface FormData {
  contact_name: string;
  job_title: string;
  company_name: string;
  email: string;
  phone: string;
  city: string;
  business_type: string;
  partnership_interest: string;
  project_details: string;
  consent: boolean;
}

const initial: FormData = {
  contact_name: "",
  job_title: "",
  company_name: "",
  email: "",
  phone: "",
  city: "",
  business_type: "",
  partnership_interest: "",
  project_details: "",
  consent: false,
};

function validateField(field: keyof FormData, value: string | boolean): string {
  switch (field) {
    case "contact_name":
      if (!String(value).trim()) return "Full name is required";
      return "";
    case "job_title":
      return value ? "" : "Please select your job title";
    case "company_name":
      if (!String(value).trim()) return "Company name is required";
      return "";
    case "email":
      if (!String(value).trim()) return "Email is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) return "Please enter a valid email";
      return "";
    case "phone":
      if (!String(value).trim()) return "Phone number is required";
      return "";
    case "city":
      return value ? "" : "Please select your city";
    case "business_type":
      return value ? "" : "Please select your business type";
    case "partnership_interest":
      return value ? "" : "Please select your area of interest";
    case "consent":
      return value ? "" : "Please accept the privacy policy";
    default:
      return "";
  }
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
        {label}
        {required && <span className="text-[#c9a96e] ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

const inputCls = (err?: string) =>
  `w-full px-4 py-3 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#c9a96e]/40 transition-colors ${
    err ? "border-red-400" : "border-gray-200 focus:border-[#c9a96e]"
  }`;

export default function PartnerModal() {
  const { close } = usePartnerModal();
  const [form, setForm] = useState<FormData>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const set = (field: keyof FormData, value: string | boolean) => {
    setForm(p => ({ ...p, [field]: value }));
    setErrors(p => ({ ...p, [field]: "" }));
    setSubmitError("");
  };

  const handleBlur = useCallback((field: keyof FormData) => {
    const val = form[field];
    const err = validateField(field, val);
    if (err) setErrors(p => ({ ...p, [field]: err }));
  }, [form]);

  const handleSubmit = async () => {
    const required: (keyof FormData)[] = [
      "contact_name", "job_title", "company_name", "email", "phone",
      "city", "business_type", "partnership_interest", "consent",
    ];
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    required.forEach(f => {
      const err = validateField(f, form[f]);
      if (err) newErrors[f] = err;
    });
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      setSubmitError("Please fix the errors above before submitting.");
      return;
    }
    setLoading(true);
    setSubmitError("");
    try {
      await createPartnerInquiryService(form);
      await sendPartnerInquiryEmail(form);
      setSubmitted(true);
    } catch {
      setSubmitError("Something went wrong. Please try again or contact us directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-8 py-5 flex items-center justify-between rounded-t-2xl z-10">
          <div>
            <h2 className="font-playfair text-xl font-bold text-[#111]">Become a Partner</h2>
            <p className="text-gray-500 text-sm mt-0.5">Tell us about your business and goals</p>
          </div>
          <button
            onClick={close}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div className="px-8 py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-[#c9a96e]/10 flex items-center justify-center mx-auto mb-5">
              <Check size={28} className="text-[#c9a96e]" />
            </div>
            <h3 className="font-playfair text-2xl font-bold text-[#111] mb-3">Thank You!</h3>
            <p className="text-gray-500 max-w-sm mx-auto">
              Your inquiry has been received. Our partnerships team will be in touch within 24 hours.
            </p>
            <button
              onClick={close}
              className="mt-8 px-8 py-3 rounded-full text-sm font-semibold bg-[#111] text-white hover:bg-[#c9a96e] transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <div className="px-8 py-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Full Name" required error={errors.contact_name}>
                <input
                  type="text"
                  value={form.contact_name}
                  onChange={e => set("contact_name", e.target.value)}
                  onBlur={() => handleBlur("contact_name")}
                  placeholder="Your full name"
                  className={inputCls(errors.contact_name)}
                />
              </Field>
              <Field label="Job Title" required error={errors.job_title}>
                <select
                  value={form.job_title}
                  onChange={e => set("job_title", e.target.value)}
                  onBlur={() => handleBlur("job_title")}
                  className={inputCls(errors.job_title)}
                >
                  <option value="">Select your title</option>
                  {JOB_TITLES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Company Name" required error={errors.company_name}>
                <input
                  type="text"
                  value={form.company_name}
                  onChange={e => set("company_name", e.target.value)}
                  onBlur={() => handleBlur("company_name")}
                  placeholder="Your company"
                  className={inputCls(errors.company_name)}
                />
              </Field>
              <Field label="Email Address" required error={errors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => set("email", e.target.value)}
                  onBlur={() => handleBlur("email")}
                  placeholder="you@company.com"
                  className={inputCls(errors.email)}
                />
              </Field>
              <Field label="Phone Number" required error={errors.phone}>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => set("phone", e.target.value)}
                  onBlur={() => handleBlur("phone")}
                  placeholder="+971 50 000 0000"
                  className={inputCls(errors.phone)}
                />
              </Field>
              <Field label="City / Emirate" required error={errors.city}>
                <select
                  value={form.city}
                  onChange={e => set("city", e.target.value)}
                  onBlur={() => handleBlur("city")}
                  className={inputCls(errors.city)}
                >
                  <option value="">Select city</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Business Type" required error={errors.business_type}>
                <select
                  value={form.business_type}
                  onChange={e => set("business_type", e.target.value)}
                  onBlur={() => handleBlur("business_type")}
                  className={inputCls(errors.business_type)}
                >
                  <option value="">Select type</option>
                  {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Partnership Interest" required error={errors.partnership_interest}>
                <select
                  value={form.partnership_interest}
                  onChange={e => set("partnership_interest", e.target.value)}
                  onBlur={() => handleBlur("partnership_interest")}
                  className={inputCls(errors.partnership_interest)}
                >
                  <option value="">Select interest</option>
                  {PARTNERSHIP_INTERESTS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </Field>
            </div>

            <Field label="Tell Us About Your Project" error={errors.project_details}>
              <textarea
                value={form.project_details}
                onChange={e => set("project_details", e.target.value)}
                placeholder="Describe your goals, project scope, or any specific requirements..."
                rows={4}
                className={inputCls(errors.project_details) + " resize-none"}
              />
            </Field>

            {/* Consent */}
            <div>
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={e => set("consent", e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#c9a96e] cursor-pointer"
                />
                <span className="text-xs text-gray-500 leading-relaxed">
                  I agree to the{" "}
                  <a href="/privacy-policy" target="_blank" className="text-[#c9a96e] underline">
                    Privacy Policy
                  </a>{" "}
                  and consent to SpaceMatch contacting me about partnership opportunities.
                </span>
              </label>
              {errors.consent && <p className="mt-1 text-xs text-red-500 ml-7">{errors.consent}</p>}
            </div>

            {submitError && (
              <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {submitError}
              </div>
            )}

            <div className="flex justify-end pb-2">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-8 py-3 rounded-full text-sm font-semibold bg-[#111] text-white hover:bg-[#c9a96e] transition-all duration-300 disabled:opacity-60"
              >
                {loading ? (
                  <><Loader2 size={15} className="animate-spin" /> Submitting...</>
                ) : (
                  "Submit Inquiry"
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
