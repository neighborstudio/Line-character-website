import Link from "next/link";
import HandText from "@/components/HandText";

export default function LockPage() {
  return (
    <main className="lock">
      <div className="lock-card">
        <div className="lock-title-img">
          <HandText file="title-neighbors" height={64} alt="Neighbors" />
        </div>
        <Link href="/home" className="btn">
          Enter
        </Link>
      </div>
    </main>
  );
}
