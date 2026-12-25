import SiteShell from "@/components/SiteShell";
import HandText from "@/components/HandText";

export default function ContactPage() {
  return (
    <SiteShell>
      <div className="container page">
        <div className="title-hand">
          <HandText file="nav-contact" height={54} alt="Contact" />
        </div>
        <div className="contact-list">
          <a className="contact-row" href="mailto:ink000608bp@qq.com">
            <div>
              <small>EMAIL</small>
              <strong>ink000608bp@qq.com</strong>
            </div>
            <span>→</span>
          </a>
          <div className="contact-row">
            <div>
              <small>XIAOHONGSHU</small>
              <strong>63016955145</strong>
            </div>
            <span>·</span>
          </div>
          <div className="contact-row">
            <div>
              <small>STATUS</small>
              <strong>慢慢更新中</strong>
            </div>
            <span>·</span>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
