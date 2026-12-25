import SiteShell from "@/components/SiteShell";
import NoticeBoard from "@/components/NoticeBoard";
import HandText from "@/components/HandText";

export default function AboutPage() {
  return (
    <SiteShell>
      <div className="container page">
        <div className="title-hand">
          <HandText file="nav-notice-board" height={54} alt="Notice Board" />
        </div>

        <div className="divider" />

        <NoticeBoard />
      </div>
    </SiteShell>
  );
}
