"use client"
import { useCallback, useRef } from "react";
import s from "../../app/interior-designers/InteriorDesigners.module.css";
import { scrollTo } from "./HeroInteriorDesign";
import Image from "next/image";

export default function ProfileSection({scrollValue}: {scrollValue: string}) {

  const profileCardRef = useRef<HTMLDivElement>(null);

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



  return (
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
                <Image
                  src="/images/interiorDesign/living.webp"
                  alt="Designer cover"
                  width={561}
                  height={152}
                  className={s.profileCover}
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, 561px"
                />
                <div className={s.profileVerified}>
                  <i className="fa-solid fa-circle-check" /> VERIFIED DESIGNER
                </div>
              </div>
              <div className={s.profileIdentity}>
                <div className={s.profileAvatarWrap}>
                  <Image
                    src="/images/interiorDesign/avatar.webp"
                    alt="Layla Al Mansouri"
                    className={s.profileAvatar}
                    width={37.5}
                    height={38}
                  />
                </div>
                <div className={s.profileIdentityInfo}>
                  <h4>Layla Al Mansouri</h4>
                  <span>Al Mansouri Studio · Dubai</span>
                </div>
                <button className={s.profileInquireBtn} onClick={() => scrollTo(scrollValue)}>Inquire</button>
              </div>
              <div className={s.profileTags}>
                {["Residential", "Hospitality", "FF&E", "Luxury Fit-Out"].map((t) => (
                  <span key={t} className={s.profileTag}>{t}</span>
                ))}
              </div>
              <div className={s.profileGallery}>
                {[
                  "/images/interiorDesign/gallery1.webp",
                  "/images/interiorDesign/gallery2.webp",
                  "/images/interiorDesign/gallery3.webp",
                  "/images/interiorDesign/gallery4.webp",
                ].map((src, i) => (
                  <Image key={i} src={src} width={129} height={78} alt={`Gallery ${i + 1}`} className={s.profileGalleryImg} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
