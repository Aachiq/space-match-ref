
import s from "./InteriorDesigners.module.css";
import { BENEFITS, PROCESS_STEPS } from "@/data/interiorDesign";
import HeroInteriorDesign from "@/components/interior-design/HeroInteriorDesign";
import AboutSection from "@/components/interior-design/AboutSection";
import ProfileSection from "@/components/interior-design/ProfileSection";
import ApplySection from "@/components/interior-design/ApplySection";
import { Fragment } from "react/jsx-runtime";
import MarqueSection from "@/components/interior-design/MarqueSection";

export default function InteriorDesignersPage() {

  return (
    <div className={s.page}>
      {/* HERO */}
      <HeroInteriorDesign scrollValue1="apply" scrollValue2="about"/>

      {/* MARQUEE */}
      <MarqueSection/>

      {/* ABOUT */}
      <AboutSection/>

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
            <Fragment key={i}>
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
            </Fragment>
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
      <ProfileSection scrollValue="apply"/>

      {/* APPLY */}
      <ApplySection/>
    </div>
  );
}
