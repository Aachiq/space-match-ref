import Image from "next/image";
import s from "../../app/interior-designers/InteriorDesigners.module.css";
import AboutAction from "./AboutAction";

export default function AboutSection() {
  return (
    <section className={`${s.section} ${s.about}`} id="about">
        <div className={s.aboutGrid}>
          <div className={s.aboutImagesWrap} data-reveal>
            <div className={s.aboutImgMain}>
              <Image
                src="/images/interiorDesign/about.webp"
                alt="Luxury interior"
                width={564}
                height={500}
                priority
                loading="eager"
                sizes="(max-width: 768px) 100vw, 564px"
              />
              <div className={s.aboutImgBadge}>
                <i className="fa-solid fa-shield-check" /> VERIFIED UAE PLATFORM
              </div>
            </div>
            <div className={s.aboutImgFloat}>
              <Image
                src="/images/interiorDesign/about2.webp"
                alt="Interior detail"
                width={154}
                height={87}
                priority
                loading="eager"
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
            {/* About actions */}
            <AboutAction scrollAction="about" />
          </div>
        </div>
      </section>
  )
}
