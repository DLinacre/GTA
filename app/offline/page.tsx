import Link from "next/link";
import { WifiOff, ArrowLeft } from "lucide-react";

export default function Offline() {
  return (
    <main className="offline-page">
      <div className="offline-card">
        <WifiOff size={42} />
        <p className="eyebrow">OFF THE GRID</p>
        <h1>You’re offline.</h1>
        <p>
          Your connection took a detour. Reconnect to access the latest download
          sources and installation guidance.
        </p>
        <Link href="/" className="button button-primary">
          <ArrowLeft size={18} /> Back to Vice City
        </Link>
      </div>
    </main>
  );
}
