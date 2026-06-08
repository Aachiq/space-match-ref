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

function validateField(field: keyof FormData, value: string): string {
  switch (field) {
    case "fullName":
      if (!value.trim()) return "Full name is required";
      if (value.trim().length < 2) return "Please enter your full name";
      return "";
    case "email":
      if (!value.trim()) return "Email address is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email address";
      return "";
    case "phone": {
      if (!value.trim()) return "Phone number is required";
      const digits = value.replace(/\D/g, "");
      if (digits.length < 7) return "Phone number is too short — please enter at least 7 digits";
      if (digits.length > 15) return "Phone number is too long — please check and try again";
      if (!/^\+?[\d\s\-().]+$/.test(value)) return "Please enter a valid phone number";
      return "";
    }
    case "location":
      return value ? "" : "Please select your emirate";
    case "projectType":
      return value ? "" : "Please select a project type";
    case "propertyType":
      return value ? "" : "Please select a property type";
    case "budgetRange":
      return value ? "" : "Please select a budget range";
    case "timeline":
      return value ? "" : "Please select a timeline";
    case "vision":
      if (!value.trim()) return "Please describe your project vision";
      if (value.trim().length < 10) return "Please provide a bit more detail about your vision";
      return "";
    default:
      return "";
  }
}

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
          <span className="ml-0.5 text-[#c9a96e]">*</span>
        )}
      </label>
      {children}
      {error && (
        <span id={errorId} className="text-xs text-red-500 mt-0.5" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function TextInput({
  label,
  required,
  error,
  value,
  onChange,
  onBlur,
  type = "text",
  placeholder,
  id,
}: {
  label: string;
  required?: boolean;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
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
        onBlur={() => { setFocused(false); onBlur?.(); }}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={errorId}
        className={`w-full py-2.5 text-sm text-[#111] outline-none bg-transparent transition-colors duration-300 border-b ${error ? "border-red-400" : focused ? "border-[#c9a96e]" : "border-[#d0d0d0]"}`}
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
  onBlur,
  options,
  placeholder,
  id,
}: {
  label: string;
  required?: boolean;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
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
        onBlur={() => { setFocused(false); onBlur?.(); }}
        aria-invalid={!!error}
        aria-describedby={errorId}
        className={`w-full py-2.5 text-sm outline-none bg-transparent transition-colors duration-300 cursor-pointer appearance-none border-0 rounded-none projects-select-arrow border-b ${error ? "border-red-400" : focused ? "border-[#c9a96e]" : "border-[#d0d0d0]"} ${value ? "text-[#111]" : "text-[#999]"}`}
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
      <h4 className="text-sm font-semibold tracking-wide uppercase whitespace-nowrap text-[#c9a96e]">
        {children}
      </h4>
      <div className="flex-1 h-px projects-section-divider" />
    </div>
  );
}

export default function ConsultationModal() {
  const { isOpen, close } = useConsultationModal();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [visionFocused, setVisionFocused] = useState(false);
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
      setSubmitError("");
    },
    []
  );

  const handleBlur = useCallback((field: keyof FormData, value: string) => {
    const msg = validateField(field, value);
    if (msg) setErrors((prev) => ({ ...prev, [field]: msg }));
  }, []);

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
      setSubmitError("");
      setSubmitted(false);
      setSubmitting(false);
      sectionCompletedRef.current = { contact: false, requirements: false, vision: false };
      requirementsTrackedRef.current = false;
    }, 300);
  };

  const validateAll = () => {
    const e: Partial<Record<keyof FormData, string>> = {};
    (Object.keys(formData) as (keyof FormData)[]).forEach((field) => {
      const msg = validateField(field, formData[field]);
      if (msg) e[field] = msg;
    });
    if (!termsAccepted) setTermsError("You must accept the terms and conditions to proceed");
    else setTermsError("");
    setErrors(e);
    return Object.keys(e).length === 0 && termsAccepted;
  };

  const handleSubmit = async () => {
    setSubmitError("");
    if (!validateAll()) {
      trackEvent("consultation_submission_failed", {
        error_message: "validation_failed",
        step_index: computeLastStep(),
      });
      return;
    }

    try {
      setSubmitting(true);

      await createProjectConsultationService(formData);
      await sendProjectFormEmail(formData);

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
      setSubmitError("Something went wrong submitting your request. Please try again or contact us directly.");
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
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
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
                    <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6 projects-step-badge">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 200,
                          delay: 0.2,
                        }}
                      >
                        <Check size={36} strokeWidth={2.5} className="text-[#c9a96e]" />
                      </motion.div>
                    </div>
                    <h3
                      id={`${uid}-title`}
                      className="font-playfair text-2xl font-bold mb-3 text-[#111]"
                    >
                      Request Submitted Successfully
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed max-w-md mb-8">
                      Thank you for choosing SpaceMatch. Our concierge team will review your
                      project details and reach out within 24 hours to begin your bespoke
                      interior journey.
                    </p>
                    <button
                      onClick={handleClose}
                      className="px-8 py-3 rounded-full text-sm font-semibold cursor-pointer border-none transition-all duration-300 bg-[#c9a96e] text-[#111] hover:bg-[#d4b97e]"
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
                        className="font-playfair text-2xl font-bold mb-2 text-[#111]"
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
                        onBlur={() => handleBlur("fullName", formData.fullName)}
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
                        onBlur={() => handleBlur("email", formData.email)}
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
                        onBlur={() => handleBlur("phone", formData.phone)}
                        placeholder="+971 50 123 4567"
                        error={errors.phone}
                      />
                      <SelectInput
                        id={`${uid}-location`}
                        label="Location (Emirate)"
                        required
                        value={formData.location}
                        onChange={(v) => updateField("location", v)}
                        onBlur={() => handleBlur("location", formData.location)}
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
                        onBlur={() => handleBlur("projectType", formData.projectType)}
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
                        onBlur={() => handleBlur("propertyType", formData.propertyType)}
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
                        onBlur={() => handleBlur("budgetRange", formData.budgetRange)}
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
                        onBlur={() => handleBlur("timeline", formData.timeline)}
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
                          onFocus={() => setVisionFocused(true)}
                          onBlur={() => { setVisionFocused(false); handleBlur("vision", formData.vision); }}
                          placeholder="Describe your vision, aesthetic preferences, and what you hope to achieve with this project..."
                          aria-invalid={!!errors.vision}
                          aria-describedby={errors.vision ? `${uid}-vision-error` : undefined}
                          className={`w-full py-2.5 text-sm text-[#111] outline-none bg-transparent transition-colors duration-300 resize-none min-h-[100px] border-b border-t-0 border-l-0 border-r-0 ${visionFocused ? "border-[#c9a96e]" : "border-[#d0d0d0]"}`}
                        />
                      </FormInput>
                    </div>

                    <div className="rounded-xl p-5 mb-8 bg-[#fdf8f0]">
                      <h4 className="font-playfair text-sm font-bold mb-3 text-[#111]">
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
                            <span className="projects-step-badge flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5 text-[#c9a96e]">
                              {i + 1}
                            </span>
                            <p className="text-xs text-gray-600 leading-relaxed">{text}</p>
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
                        <span
                          id={`${uid}-terms-error`}
                          className="mt-1 block text-xs text-red-500"
                          role="alert"
                        >
                          {termsError}
                        </span>
                      )}
                    </div>

                    {submitError && (
                      <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600" role="alert">
                        {submitError}
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        onClick={handleSubmit}
                        disabled={submitting || !isFormValid}
                        className={`px-8 py-3 rounded-full text-sm font-semibold border-none transition-all duration-300 flex items-center gap-2 ${isFormValid ? "bg-[#c9a96e] text-[#111] cursor-pointer" : "bg-[#e5e5e5] text-[#999] cursor-not-allowed"} ${submitting ? "opacity-70 cursor-wait" : ""}`}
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
