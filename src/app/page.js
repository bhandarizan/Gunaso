import Link from "next/link";
import "./page.css";

export default function Home() {
  return (
    <div className="landing-page">
      <section className="hero">
        <div className="container hero-content">
          <h1>Raise Your Voice for a Better Locality</h1>
          <p>
            The easiest way to report issues, track their progresses, and
            contribute to your community's development with Gunaso.
          </p>
          <div className="hero-actions">
            <Link href="/submit" className="btn btn-primary btn-lg">
              Report an Issue
            </Link>
            <Link href="/dashboard" className="btn btn-outline btn-lg">
              Track Status
            </Link>
          </div>
        </div>
      </section>

      <section className="features container">
        <div className="feature-card">
          <div className="feature-icon">📸</div>
          <h3>Snap & Upload</h3>
          <p>Take a photo of the issue and upload it with location details.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🔍</div>
          <h3>Track Progress</h3>
          <p>Get real-time updates as officials work on your complaint.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">✅</div>
          <h3>Get Resolution</h3>
          <p>Receive notification when the issue is resolved and closed.</p>
        </div>
      </section>
    </div>
  );
}
