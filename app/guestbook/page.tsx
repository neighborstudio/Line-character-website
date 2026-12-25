import SiteShell from "@/components/SiteShell";
import GuestbookBoard from "@/components/GuestbookBoard";
import HandText from "@/components/HandText";

export default function GuestbookPage() {
  return (
    <SiteShell>
      <div className="container page">
        <div className="title-hand">
          <HandText file="nav-messages" height={54} alt="Messages" />
        </div>
        <div className="divider" />
        <GuestbookBoard />
      </div>
    </SiteShell>
  );
}
