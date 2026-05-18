"use client";
import { Fragment } from "react";
import { FileEdit, Search, CheckCircle2, Mail, ArrowRight } from "lucide-react";
import { PROCESS_STEPS } from "@/data/interiorDesign";
import { motion } from "framer-motion";

const ICON_MAP: Record<string, React.ElementType> = {
  "fa-solid fa-file-pen": FileEdit,
  "fa-solid fa-magnifying-glass": Search,
  "fa-solid fa-circle-check": CheckCircle2,
};

export default function ProcessSection() {
  return (
    <section className="bg-white py-[clamp(72px,8vw,112px)] px-[clamp(24px,6vw,80px)]" id="process">
      <div className="text-center max-w-[660px] mx-auto mb-[60px]">
        <motion.div
          className="inline-flex items-center gap-2.5 text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-[#c9973e] mb-[18px] before:content-[''] before:block before:w-[26px] before:h-px before:bg-current before:flex-shrink-0"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -36px 0px" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          APPLICATION PROCESS
        </motion.div>
        <motion.h2
          className="font-playfair text-[clamp(2.1rem,4.2vw,3.6rem)] font-light text-[#0d0d0d] leading-[1.15] mb-7 [&>em]:italic [&>em]:text-[#c9973e]"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -36px 0px" }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          Join in <em>three steps.</em>
        </motion.h2>
        <motion.p
          className="text-[0.9rem] text-[#7a7a94] leading-[1.8] m-0"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -36px 0px" }}
          transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          Joining SpaceMatch is a straightforward process. We review every application
          individually to ensure the designers we onboard meet our standards, and that the
          platform is the right fit for you.
        </motion.p>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start gap-6 max-w-[1100px] mx-auto mb-12">
        {PROCESS_STEPS.map((step, i) => {
          const Icon = ICON_MAP[step.icon] ?? FileEdit;
          return (
            <Fragment key={i}>
              <motion.div
                className="flex-1 flex flex-col items-center text-center relative cursor-default group max-w-[320px] mx-auto md:mx-0"
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -36px 0px" }}
                transition={{ duration: 0.55, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className={`w-14 h-14 rounded-full flex items-center justify-center font-playfair text-[1.1rem] mb-3 border-2 transition-all duration-[260ms] group-hover:scale-[1.08] ${step.gold ? "bg-[#f1c975] border-[#f1c975] text-[#0d0d0d]" : "bg-[#eeeceb] border-black/8 text-[#0d0d0d] group-hover:bg-[#0d0d0d] group-hover:border-[#0d0d0d] group-hover:text-[#f1c975]"}`}>
                  {step.num}
                </div>
                <div className={`w-[38px] h-[38px] rounded-lg flex items-center justify-center text-[0.9rem] mx-auto mb-3.5 transition-all duration-[260ms] group-hover:bg-[#0d0d0d] group-hover:text-[#f1c975] ${step.gold ? "bg-[#f1c975]/12 text-[#c9973e]" : "bg-black/5 text-[#444]"}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-playfair text-[1.08rem] text-[#0d0d0d] mb-2">{step.title}</h3>
                <p className="text-[0.82rem] text-[#7a7a94] leading-[1.7] m-0">{step.desc}</p>
              </motion.div>
              {i < PROCESS_STEPS.length - 1 && (
                <div className="hidden md:block text-[#c9973e] text-[1.4rem] opacity-30 pt-5 flex-shrink-0">
                  <ArrowRight className="w-6 h-6" />
                </div>
              )}
            </Fragment>
          );
        })}
      </div>

      <motion.div
        className="flex gap-5 items-start max-w-[820px] mx-auto bg-[#f8f6f2] border border-black/8 rounded-xl p-7 px-8 cursor-default transition-all duration-[260ms] hover:border-[#f1c975]/40 hover:shadow-[0_4px_20px_rgba(241,201,117,0.1)]"
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -36px 0px" }}
        transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="w-12 h-12 rounded-[10px] bg-[#0d0d0d] text-[#f1c975] flex items-center justify-center flex-shrink-0">
          <Mail className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-[1rem] font-semibold text-[#0d0d0d] mb-2">What happens after approval?</h4>
          <p className="text-[0.85rem] text-[#3d3d55] leading-[1.75] m-0">
            Once your application is approved, you will receive an email containing your account
            login and password. From there, you can access the SpaceMatch platform, explore the
            product catalog, and begin accepting design briefs.
          </p>
        </div>
      </motion.div>
    </section>
  );
}
