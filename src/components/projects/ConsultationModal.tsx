"use client";

import { useEffect, useState, useCallback, useRef, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { useConsultationModal } from "./ConsultationModalContext";
import { sendProjectFormEmail } from "@/services/email";
import { API_BACKEND } from "@/utils/constants";
import { createProjectConsultationService } from "@/services/project.service";
import { trackEvent } from "@/lib/analytics";

const EMIRATES = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Fujairah",
  "Umm Al Quwain",
];

const PROJECT_TYPES = [
  "Full Interior Design",
  "Single Room Renovation",
  "Furniture Sourcing Only",
  "Home Theater Setup",
  "Kitchen Renovation",
  "Office Fitout",
  "Villa Transformation",
  "Other",
];

const PROPERTY_TYPES = [
  "Apartment",
  "Villa",
  "Penthouse",
  "Townhouse",
  "Commercial Office",
  "Hotel/Hospitality",
  "Retail Space",
  "Other",
];

const BUDGET_RANGES = [
  "Under 50k",
  "50k–150k",
  "150k–300k",
  "300k–500k",
  "500k–1M",
  "1M+",
];

const TIMELINES = [
  "Less than 1 month",
  "1–3 months",
  "3–6 months",
  "6–12 months",
  "Flexible",
];

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  projectType: string;
  propertyType: string;
  budgetRange: string;
  timeline: string;
  vision: string;
}

const initialFormData: FormData = {
  fullName: "",
  email: "",
  phone: "",
  location: "",
  projectType: "",
  propertyType: "",
  budgetRange: "",
  timeline: "",
  vision: "",
};

function FormInput({
  label,
  required,
  error,
  children,
  fieldId,
  errorId,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  fieldId?: string;
  errorId?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={fieldId} className="text-xs font-medium text-gray-500 tracking-wide">
        {label}
        {required && (
          <span className="ml-0.5" style={{ color: "#c9a96e" }}>
            *
          </span>
        )}
      </label>
      {children}
      {error && <span id={errorId} className="text-xs text-red-500 mt-0.5" role="alert">{error}</span>}
    </div>
  );
}

function TextInput({
  label,
  required,
  error,
  value,
  onChange,
  type = "text",
  placeholder,
  id,
}: {
  label: string;
  required?: boolean;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  id: string;
}) {
  const [focused, setFocused] = useState(false);
  const errorId = error ? `${id}-error` : undefined;

  return (
    <FormInput label={label} required={required} error={error} fieldId={id} errorId={errorId}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={errorId}
        className="w-full py-2.5 text-sm outline-none bg-transparent transition-colors duration-300"
        style={{
          borderBottom: `1px solid ${focused ? "#c9a96e" : "#d0d0d0"}`,
          color: "#111",
        }}
      />
    </FormInput>
  );
}

function SelectInput({
  label,
  required,
  error,
  value,
  onChange,
  options,
  placeholder,
  id,
}: {
  label: string;
  required?: boolean;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  id: string;
}) {
  const [focused, setFocused] = useState(false);
  const errorId = error ? `${id}-error` : undefined;

  return (
    <FormInput label={label} required={required} error={error} fieldId={id} errorId={errorId}>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-invalid={!!error}
        aria-describedby={errorId}
        className="w-full py-2.5 text-sm outline-none bg-transparent transition-colors duration-300 cursor-pointer appearance-none"
        style={{
          borderBottom: `1px solid ${focused ? "#c9a96e" : "#d0d0d0"}`,
          borderTop: "none",
          borderLeft: "none",
          borderRight: "none",
          borderRadius: 0,
          color: value ? "#111" : "#999",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 0 center",
        }}
      >
        <option value="" disabled>
          {placeholder || "Select..."}
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </FormInput>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-5 mt-2">
      <h4
        className="text-sm font-semibold tracking-wide uppercase whitespace-nowrap"
        style={{ color: "#c9a96e" }}
      >
        {children}
      </h4>
      <div className="flex-1 h-px" style={{ backgroundColor: "rgba(201,169,110,0.25)" }} />
    </div>
  );
}

export default function ConsultationModal() {
  const { isOpen, close } = useConsultationModal();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<Element | null>(null);
  const uid = useId();

  const sectionCompletedRef = useRef<{ contact: boolean; requirements: boolean; vision: boolean }>({
    contact: false,
    requirements: false,
    vision: false,
  });
  const requirementsTrackedRef = useRef(false);

  const updateField = useCallback(
    (field: keyof FormData, value: string) => {
      setFormData((prev) => {
        const next = { ...prev, [field]: value };

        if (field === "budgetRange" && value) {
          trackEvent("consultation_budget_selected", { budget_range: value });
        }
        if (field === "timeline" && value) {
          trackEvent("consultation_timeline_selected", { timeline: value });
        }

        const contactDone = !!(
          next.fullName.trim() &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email) &&
          next.phone.trim() &&
          next.location
        );
        if (contactDone && !sectionCompletedRef.current.contact) {
          sectionCompletedRef.current.contact = true;
          trackEvent("consultation_step_completed", {
            step_index: 1,
            step_name: "contact_details",
          });
        }

        const requirementsDone = !!(
          next.projectType &&
          next.propertyType &&
          next.budgetRange &&
          next.timeline
        );
        if (requirementsDone && !sectionCompletedRef.current.requirements) {
          sectionCompletedRef.current.requirements = true;
          trackEvent("consultation_step_completed", {
            step_index: 2,
            step_name: "project_requirements",
          });
        }
        if (next.projectType && next.propertyType && !requirementsTrackedRef.current) {
          requirementsTrackedRef.current = true;
          trackEvent("consultation_requirements_selected", {
            requirements: [next.projectType, next.propertyType],
          });
        }

        const visionDone = !!next.vision.trim();
        if (visionDone && !sectionCompletedRef.current.vision) {
          sectionCompletedRef.current.vision = true;
          trackEvent("consultation_step_completed", {
            step_index: 3,
            step_name: "vision",
          });
        }

        return next;
      });
      setErrors((prev) => {
        const nextErrors = { ...prev };
        delete nextErrors[field];
        return nextErrors;
      });
    },
    []
  );

  useEffect(() => {
    if (isOpen) {
      triggerRef.current = document.activeElement;
      document.body.style.overflow = "hidden";
      setTimeout(() => dialogRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = "";
      if (triggerRef.current instanceof HTMLElement) {
        triggerRef.current.focus();
      }
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) handleClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen]);

  const computeLastStep = useCallback(() => {
    if (sectionCompletedRef.current.vision) return 3;
    if (sectionCompletedRef.current.requirements) return 2;
    if (sectionCompletedRef.current.contact) return 1;
    return 0;
  }, []);

  const handleClose = () => {
    if (!submitted) {
      trackEvent("consultation_modal_dismissed", { last_step: computeLastStep() });
    }
    close();
    setTimeout(() => {
      setFormData(initialFormData);
      setErrors({});
      setTermsAccepted(false);
      setTermsError("");
      setSubmitted(false);
      setSubmitting(false);
      sectionCompletedRef.current = { contact: false, requirements: false, vision: false };
      requirementsTrackedRef.current = false;
    }, 300);
  };

  const validateAll = () => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!formData.fullName.trim()) e.fullName = "Full name is required";
    if (!formData.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      e.email = "Enter a valid email address";
    if (!formData.phone.trim()) e.phone = "Phone number is required";
    if (!formData.location) e.location = "Please select your emirate";
    if (!formData.projectType) e.projectType = "Please select a project type";
    if (!formData.propertyType) e.propertyType = "Please select a property type";
    if (!formData.budgetRange) e.budgetRange = "Please select a budget range";
    if (!formData.timeline) e.timeline = "Please select a timeline";
    if (!formData.vision.trim()) e.vision = "Please describe your project vision";
    if (!termsAccepted) setTermsError("You must accept the terms and conditions");
    else setTermsError("");
    setErrors(e);
    return Object.keys(e).length === 0 && termsAccepted;
  };

  const handleSubmit = async () => {
    if (!validateAll()) {
      trackEvent("consultation_submission_failed", {
        error_message: "validation_failed",
        step_index: computeLastStep(),
      });
      return;
    }

    try {
      setSubmitting(true);

      // Save Project to DB
      await createProjectConsultationService(formData);

      // Send email
      await sendProjectFormEmail(formData);

      // Success
      setSubmitted(true);
      trackEvent("consultation_submitted", {
        consultation_type: formData.projectType,
        budget_range: formData.budgetRange,
        timeline: formData.timeline,
        has_vision_text: !!formData.vision.trim(),
      });

    } catch (err) {
      console.error(err);
      trackEvent("consultation_submission_failed", {
        error_message: err instanceof Error ? err.message : "unknown_error",
        step_index: computeLastStep(),
      });
      setErrors((prev) => ({
        ...prev,
        email: "Something went wrong. Try again.",
      }));
    } finally {
      setSubmitting(false);
    }
  };


  const isFormValid =
    formData.fullName.trim() &&
    formData.email.trim() &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) &&
    formData.phone.trim() &&
    formData.location &&
    formData.projectType &&
    formData.propertyType &&
    formData.budgetRange &&
    formData.timeline &&
    formData.vision.trim() &&
    termsAccepted;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${uid}-title`}
            tabIndex={-1}
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="bg-white w-full max-w-none md:max-w-[780px] rounded-none md:rounded-2xl overflow-hidden relative flex flex-col h-screen md:h-auto md:max-h-[min(92vh,900px)] outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-transparent border-none cursor-pointer transition-colors duration-200 hover:bg-gray-100"
              aria-label="Close modal"
            >
              <X size={18} className="text-gray-400" />
            </button>

            <div className="flex-1 overflow-y-auto px-6 md:px-8 pb-8 pt-6">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                      style={{ backgroundColor: "rgba(201,169,110,0.12)" }}
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 200,
                          delay: 0.2,
                        }}
                      >
                        <Check
                          size={36}
                          strokeWidth={2.5}
                          style={{ color: "#c9a96e" }}
                        />
                      </motion.div>
                    </div>
                    <h3
                      id={`${uid}-title`}
                      className="text-2xl font-bold mb-3"
                      style={{
                        fontFamily: "var(--font-playfair), serif",
                        color: "#111",
                      }}
                    >
                      Request Submitted Successfully
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed max-w-md mb-8">
                      Thank you for choosing SpaceMatch. Our concierge team will
                      review your project details and reach out within 24 hours
                      to begin your bespoke interior journey.
                    </p>
                    <button
                      onClick={handleClose}
                      className="px-8 py-3 rounded-full text-sm font-semibold cursor-pointer border-none transition-all duration-300"
                      style={{ backgroundColor: "#c9a96e", color: "#111" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#d4b97e";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#c9a96e";
                      }}
                    >
                      Close
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="text-center mb-6">
                      <h3
                        id={`${uid}-title`}
                        className="text-2xl font-bold mb-2"
                        style={{
                          fontFamily: "var(--font-playfair), serif",
                          color: "#111",
                        }}
                      >
                        Book a Consultation
                      </h3>
                      <p className="text-gray-400 text-sm">
                        Share your details and vision so we can craft a tailored experience for you.
                      </p>
                    </div>

                    <SectionLabel>Contact Details</SectionLabel>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                      <TextInput
                        id={`${uid}-fullName`}
                        label="Full Name"
                        required
                        value={formData.fullName}
                        onChange={(v) => updateField("fullName", v)}
                        placeholder="Enter your full name"
                        error={errors.fullName}
                      />
                      <TextInput
                        id={`${uid}-email`}
                        label="Email Address"
                        required
                        type="email"
                        value={formData.email}
                        onChange={(v) => updateField("email", v)}
                        placeholder="your@email.com"
                        error={errors.email}
                      />
                      <TextInput
                        id={`${uid}-phone`}
                        label="Phone Number"
                        required
                        type="tel"
                        value={formData.phone}
                        onChange={(v) => updateField("phone", v)}
                        placeholder="+971 XX XXX XXXX"
                        error={errors.phone}
                      />
                      <SelectInput
                        id={`${uid}-location`}
                        label="Location (Emirate)"
                        required
                        value={formData.location}
                        onChange={(v) => updateField("location", v)}
                        options={EMIRATES}
                        placeholder="Select emirate"
                        error={errors.location}
                      />
                    </div>

                    <SectionLabel>Project Requirements</SectionLabel>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                      <SelectInput
                        id={`${uid}-projectType`}
                        label="Project Type"
                        required
                        value={formData.projectType}
                        onChange={(v) => updateField("projectType", v)}
                        options={PROJECT_TYPES}
                        placeholder="Select project type"
                        error={errors.projectType}
                      />
                      <SelectInput
                        id={`${uid}-propertyType`}
                        label="Property Type"
                        required
                        value={formData.propertyType}
                        onChange={(v) => updateField("propertyType", v)}
                        options={PROPERTY_TYPES}
                        placeholder="Select property type"
                        error={errors.propertyType}
                      />
                      <SelectInput
                        id={`${uid}-budgetRange`}
                        label="Budget Range (AED)"
                        required
                        value={formData.budgetRange}
                        onChange={(v) => updateField("budgetRange", v)}
                        options={BUDGET_RANGES}
                        placeholder="Select budget range"
                        error={errors.budgetRange}
                      />
                      <SelectInput
                        id={`${uid}-timeline`}
                        label="Expected Timeline"
                        required
                        value={formData.timeline}
                        onChange={(v) => updateField("timeline", v)}
                        options={TIMELINES}
                        placeholder="Select timeline"
                        error={errors.timeline}
                      />
                    </div>

                    <SectionLabel>Your Vision</SectionLabel>
                    <div className="mb-8">
                      <FormInput
                        label="Project Vision"
                        required
                        error={errors.vision}
                        fieldId={`${uid}-vision`}
                        errorId={errors.vision ? `${uid}-vision-error` : undefined}
                      >
                        <textarea
                          id={`${uid}-vision`}
                          value={formData.vision}
                          onChange={(e) => updateField("vision", e.target.value)}
                          placeholder="Describe your vision, aesthetic preferences, and what you hope to achieve with this project..."
                          aria-invalid={!!errors.vision}
                          aria-describedby={errors.vision ? `${uid}-vision-error` : undefined}
                          className="w-full py-2.5 text-sm outline-none bg-transparent transition-colors duration-300 resize-none"
                          style={{
                            borderBottom: "1px solid #d0d0d0",
                            borderTop: "none",
                            borderLeft: "none",
                            borderRight: "none",
                            minHeight: "100px",
                            color: "#111",
                          }}
                          onFocus={(e) => {
                            e.currentTarget.style.borderBottomColor = "#c9a96e";
                          }}
                          onBlur={(e) => {
                            e.currentTarget.style.borderBottomColor = "#d0d0d0";
                          }}
                        />
                      </FormInput>
                    </div>

                    <div
                      className="rounded-xl p-5 mb-8"
                      style={{ backgroundColor: "#fdf8f0" }}
                    >
                      <h4
                        className="text-sm font-bold mb-3"
                        style={{
                          fontFamily: "var(--font-playfair), serif",
                          color: "#111",
                        }}
                      >
                        What Happens Next
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {[
                          "Our curation team reviews your requirements within 24 hours",
                          "We hand-select the most suitable partners for your vision",
                          "You receive a comprehensive proposal with design direction",
                          "We coordinate seamless execution with white-glove service",
                        ].map((text, i) => (
                          <div key={i} className="flex gap-2.5 items-start">
                            <span
                              className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5"
                              style={{
                                backgroundColor: "rgba(201,169,110,0.15)",
                                color: "#c9a96e",
                              }}
                            >
                              {i + 1}
                            </span>
                            <p className="text-xs text-gray-600 leading-relaxed">
                              {text}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={termsAccepted}
                          onChange={(e) => {
                            setTermsAccepted(e.target.checked);
                            if (e.target.checked) setTermsError("");
                          }}
                          className="mt-0.5 h-4 w-4 accent-[#c9a96e]"
                          aria-invalid={!!termsError}
                          aria-describedby={termsError ? `${uid}-terms-error` : undefined}
                        />
                        <span className="text-sm text-gray-600 leading-relaxed">
                          I accept the{" "}
                          <Link href="/terms-of-service" className="underline hover:text-gray-800">
                            terms and conditions
                          </Link>
                          .
                        </span>
                      </label>
                      {termsError && (
                        <span id={`${uid}-terms-error`} className="mt-1 block text-xs text-red-500" role="alert">
                          {termsError}
                        </span>
                      )}
                    </div>

                    <div className="flex justify-end">
                      <button
                        onClick={handleSubmit}
                        disabled={submitting || !isFormValid}
                        className="px-8 py-3 rounded-full text-sm font-semibold cursor-pointer border-none transition-all duration-300 flex items-center gap-2"
                        style={{
                          backgroundColor: isFormValid ? "#c9a96e" : "#e5e5e5",
                          color: isFormValid ? "#111" : "#999",
                          opacity: submitting ? 0.7 : 1,
                          cursor: submitting ? "wait" : isFormValid ? "pointer" : "not-allowed",
                        }}
                      >
                        {submitting ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          "Submit Request"
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
