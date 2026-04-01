export function PrivacyPolicyPage() {
  return (
    <section className="policy-page stack stack--xl">
      <div>
        <p className="eyebrow">Privacy policy</p>
        <h1>How Movie Tickets collects, uses, and protects your information</h1>
        <p className="support-text">
          Effective date: March 31, 2026
        </p>
      </div>

      <article className="panel stack">
        <h2>Information we collect</h2>
        <p>
          We collect the details you provide when creating an account, booking a ticket,
          or contacting support. This may include your name, email address, booking
          history, selected seats, and mock payment results generated during checkout.
        </p>
      </article>

      <article className="panel stack">
        <h2>How we use your information</h2>
        <p>
          We use your information to authenticate your account, process bookings,
          display booking history, support admin operations, and improve the reliability
          of the ticketing experience.
        </p>
      </article>

      <article className="panel stack">
        <h2>Payments and sensitive data</h2>
        <p>
          This demo application uses a simulated payment system. No real card or banking
          information is collected, stored, or processed by this app.
        </p>
      </article>

      <article className="panel stack">
        <h2>Data sharing</h2>
        <p>
          We do not sell your personal information. Data is only used within the
          application for booking management, authentication, and theatre administration.
        </p>
      </article>

      <article className="panel stack">
        <h2>Data retention</h2>
        <p>
          Account, booking, and payment status records remain in the system until they
          are removed by an administrator or the application database is reset.
        </p>
      </article>

      <article className="panel stack">
        <h2>Your choices</h2>
        <p>
          You can request updates to your profile information through the application
          owner. Administrators may cancel bookings, and seeded demo data can be reset
          during development.
        </p>
      </article>

      <article className="panel stack">
        <h2>Contact</h2>
        <p>
          For privacy-related questions, contact the application owner or development
          team responsible for this deployment.
        </p>
      </article>
    </section>
  );
}
