"use client";
import s from "../../app/interior-designers/InteriorDesigners.module.css";
import { scrollTo } from "./HeroInteriorDesign";

interface IHeroActionsInteriorDesignProps {
    scrollValue1: string;
    scrollValue2: string;
}

export default function HeroActions({ scrollValue1, scrollValue2 }: IHeroActionsInteriorDesignProps) {
    return (
        <div className={s.heroBtns} data-reveal data-delay="0.45">
            <button className={s.btnPrimary} onClick={() => scrollTo(scrollValue1)}>
                Join as a Designer →
            </button>
            <button className={s.btnOutline} onClick={() => scrollTo(scrollValue2)}>
                Explore Platform
            </button>
        </div>
    )
}
