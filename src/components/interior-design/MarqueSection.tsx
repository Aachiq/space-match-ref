
"use client"
import { MARQUEE_ITEMS } from "@/data/interiorDesign";
import { trackEvent } from "@/lib/analytics";
import s from "../../app/interior-designers/InteriorDesigners.module.css";

export default function MarqueSection() {
  return (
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
  )
}
