"use client";
import s from "../../app/interior-designers/InteriorDesigners.module.css";
import { scrollTo } from "./HeroInteriorDesign";

export default function AboutAction({ scrollAction }: { scrollAction: string }) {
    return (
        <button className={s.btnDark} onClick={() => scrollTo(scrollAction)} data-reveal data-delay="0.35">
            Start Your Application →
        </button>
    )
}
