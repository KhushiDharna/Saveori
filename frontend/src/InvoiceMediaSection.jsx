
import "./InvoiceMediaSection.css";

import deskInvoice from "./assets/desk-invoice.svg";
import phoneInvoice from "./assets/phone-invoice.svg";
import invoiceVideo from "./assets/invoice-reminder.mp4";
import videoPoster from "./assets/video-poster.jpg";
import narrationAudio from "./assets/saveori-payment-narration.mp3";

export default function InvoiceMediaSection() {
  return (
    <section className="invoice-guide" aria-labelledby="invoice-guide-title">
      <div className="invoice-guide-heading">
        <div>
          <p className="invoice-guide-eyebrow">SAVEORI LEARNING CENTRE</p>
          <h2 id="invoice-guide-title">Invoice & payment guide</h2>
          <p>
            A practical guide to creating invoices and following up on
            outstanding payments.
          </p>
        </div>
        <span className="invoice-guide-tag">Business resources</span>
      </div>

      <div className="invoice-guide-grid">
        <article className="invoice-guide-card invoice-guide-visual">
          <div className="invoice-guide-card-heading">
            <div>
              <h3>Manage invoices anywhere</h3>
              <p>The layout adapts to your screen size.</p>
            </div>
          </div>

          <picture>
            <source
              media="(max-width: 40rem)"
              srcSet={phoneInvoice}
            />
            <img
              src={deskInvoice}
              alt="Illustration of an invoice management workspace"
            />
          </picture>

          <p className="invoice-guide-caption">
            Use the desktop view for detailed records and the mobile view
            when you are away from your desk.
          </p>
        </article>

        <article className="invoice-guide-card">
          <h3>How to follow up on a payment</h3>
          <p className="invoice-guide-muted">
            Watch this short visual guide. Captions are available.
          </p>

          <video
            className="invoice-guide-video"
            controls
            playsInline
            preload="metadata"
            poster={videoPoster}
          >
            <source src={invoiceVideo} type="video/mp4" />

            <track
              kind="captions"
              src="/captions.vtt"
              srcLang="en"
              label="English captions"
              default
            />

            Your browser does not support HTML5 video.
          </video>

      <div className="invoice-audio-player">
        <div>
          <h4>Listen to the payment guide</h4>
          <p>Prefer listening? Play the spoken explanation here.</p>
        </div>

        <audio controls preload="metadata">
          <source src={narrationAudio} type="audio/mpeg" />
          Your browser does not support audio playback.
        </audio>
      </div>

          <p className="invoice-guide-caption">
            Tip: Keep your invoice number, due date and payment details ready
            before contacting a customer.
          </p>
        </article>
      </div>

      <div className="invoice-guide-grid">
        <article className="invoice-guide-card">
          <h3>Payment follow-up scenarios</h3>
          <p className="invoice-guide-muted">
            Select a situation to see a suggested next step.
          </p>

          <div className="invoice-scenarios">
            <input
              type="radio"
              name="payment-scenario"
              id="scenario-due"
              defaultChecked
            />
            <label htmlFor="scenario-due">Payment is due soon</label>

            <input
              type="radio"
              name="payment-scenario"
              id="scenario-late"
            />
            <label htmlFor="scenario-late">Payment is overdue</label>

            <input
              type="radio"
              name="payment-scenario"
              id="scenario-paid"
            />
            <label htmlFor="scenario-paid">Payment received</label>

            <div className="scenario-panel due-panel">
              Send a friendly reminder before the due date and include
              the invoice number and payment instructions.
            </div>

            <div className="scenario-panel late-panel">
              Contact the customer politely, confirm whether they received
              the invoice and ask when payment can be expected.
            </div>

            <div className="scenario-panel paid-panel">
              Update the invoice status, record the payment date and
              share a receipt with the customer.
            </div>
          </div>
        </article>

        <article className="invoice-guide-card">
          <h3>Before sending an invoice</h3>
          <p className="invoice-guide-muted">
            Use this checklist to review the details.
          </p>

          <ul className="invoice-checklist">
            <li>Customer name and contact details</li>
            <li>Invoice number and issue date</li>
            <li>Item description and quantity</li>
            <li>Tax details and final amount</li>
            <li>Payment due date and instructions</li>
          </ul>
        </article>
      </div>

      <article className="invoice-guide-card invoice-validation">
        <h3>Check your business contact details</h3>
        <p className="invoice-guide-muted">
          This example uses native browser form validation.
        </p>

        <form className="invoice-validation-form">
          <label htmlFor="business-email">Business email</label>
          <input
            id="business-email"
            type="email"
            placeholder="name@example.com"
            required
          />

          <label htmlFor="invoice-reference">Invoice reference</label>
          <input
            id="invoice-reference"
            type="text"
            placeholder="e.g. INV-105"
            minLength="5"
            required
          />

          <button type="submit">Validate details</button>
        </form>
      </article>

      <div className="invoice-print-note">
        <h3>Invoice record summary</h3>
        <p>Saveori payment management guide</p>
        <p>Review invoice details and follow up on pending payments.</p>
        <a href="#invoice-guide-title">Return to invoice guide</a>
      </div>
    </section>
  );
}
