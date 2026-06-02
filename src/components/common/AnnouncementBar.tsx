import Image from "next/image";

// ─── Toggle here to switch between the GIF bar and the text bar ───────────────
const USE_GIF_BAR = false;
// ─────────────────────────────────────────────────────────────────────────────

function GifAnnouncementBar() {
  return (
    <div className="w-full leading-none">
      {/* Mobile */}
      <Image
        src="/announcement-bar-2.gif"
        alt="Announcement"
        width={768}
        height={80}
        priority
        unoptimized
        className="w-full h-auto block md:hidden"
      />

      {/* Desktop */}
      <Image
        src="/announcement-bar.gif"
        alt="Announcement"
        width={1920}
        height={100}
        priority
        unoptimized
        className="w-full h-auto hidden md:block"
      />
    </div>
  );
}

function TextAnnouncementBar() {
  return (
    <div className="bg-black text-white py-2">
      <div className="container-custom text-center">
        <p className="text-xs font-medium tracking-wider uppercase">
          Free shipping on orders over{" "}
          <Image
            width={20}
            height={20}
            src="/ed.png"
            className="w-[20px] inline-block"
            alt=""
          />{" "}
          500
        </p>
      </div>
    </div>
  );
}

export default function AnnouncementBar() {
  return USE_GIF_BAR ? <GifAnnouncementBar /> : <TextAnnouncementBar />;
}
