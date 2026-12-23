import React from 'react';
import { Link } from 'react-router-dom';

const sections = [
  ['1. Introduction and acceptance', 'These Terms and Conditions apply when you use the Dvepo customer marketplace. By creating an account or using the service, you agree to these Terms and the Privacy Policy. Read them before continuing.'],
  ['2. Eligibility and customer accounts', 'You must be legally able to enter into an agreement under applicable law to use Dvepo. Account creation and access requirements, including any age restrictions, require legal and business review before publication.'],
  ['3. Account security and accurate information', 'Provide accurate account information, keep your sign-in credentials confidential, and tell Dvepo through its designated support channel if you suspect unauthorised account use. You are responsible for activity carried out through your account, subject to applicable law.'],
  ['4. Dvepo marketplace services', 'Dvepo provides an online marketplace through which customers can discover products and communicate or transact with participating merchants. The precise role Dvepo plays in each transaction, including as an agent or contracting party, must be confirmed by legal and business review.'],
  ['5. Customer and merchant responsibilities', 'Customers should review listings and provide accurate order information. Merchants are responsible for the accuracy of their listings and for handling orders they accept, subject to applicable law and the marketplace arrangements.'],
  ['6. Product listings, descriptions and pricing', 'Product availability, descriptions, condition, options, and prices are presented in listings. Review the listing and total displayed before ordering. Listing review and merchant verification practices require business review; Dvepo does not promise that every listing has been independently verified.'],
  ['7. Orders and order confirmation', 'Submitting an order is a request to purchase. An order is subject to confirmation and availability. The steps that make an order binding and the party responsible for accepting it require legal and business review.'],
  ['8. Payments and payment verification', 'Payment methods and payment instructions are those presented during checkout. Follow the displayed instructions and do not treat an order as paid until the applicable payment status is confirmed. Payment verification arrangements and the role of payment providers require business review.'],
  ['9. Delivery and fulfilment', 'Delivery or collection options depend on the listing and order arrangements. Confirm the applicable fulfilment details before ordering. Dvepo does not promise a delivery time or delivery guarantee unless that is expressly stated for the relevant service.'],
  ['10. Cancellations, returns and refunds', 'Cancellation, return, and refund eligibility may depend on applicable law, the listing, the order status, and the relevant merchant or payment arrangements. Review the terms shown for the transaction. Dvepo does not promise a refund period or outcome beyond applicable law and confirmed transaction terms.'],
  ['11. Prohibited conduct and misuse', 'Do not use Dvepo to break the law, mislead others, interfere with the platform, access accounts or data without permission, submit harmful material, or evade marketplace rules. Dvepo may investigate suspected misuse, subject to applicable law.'],
  ['12. Intellectual property', 'Dvepo and its licensors retain rights in the platform and its content. Merchants and users retain rights in material they provide and are responsible for having permission to provide it. By submitting content, you grant only the permissions needed to operate and display it through the marketplace; the exact licence scope requires legal review.'],
  ['13. Platform availability and service changes', 'Dvepo may update, suspend, or discontinue parts of the service for operational, security, or legal reasons. The platform may be unavailable from time to time. No uninterrupted availability is promised.'],
  ['14. Complaints and dispute handling', 'Raise order concerns through the support or complaint channel that Dvepo designates. The actual channel, response process, and escalation steps must be confirmed and published before launch. Legal rights and statutory complaint routes are not limited by this section.'],
  ['15. Limitation of liability', 'To the extent permitted by applicable law, Dvepo is not responsible for indirect or consequential loss arising from use of the marketplace. Nothing in these Terms excludes liability or consumer rights that cannot lawfully be excluded. The final limitation language requires Kenyan legal review.'],
  ['16. Suspension and account termination', 'Dvepo may restrict or suspend access where reasonably necessary for security, suspected misuse, legal compliance, or a breach of these Terms. Any suspension or termination is subject to applicable law and any rights relating to an active order.'],
  ['17. Changes to these Terms', 'Dvepo may update these Terms. The current version and effective date will be shown on this page. Material changes and how users will be notified require legal and business review.'],
  ['18. Governing law and jurisdiction', 'These Terms are governed by the laws of Kenya, subject to mandatory consumer protections and any rules on jurisdiction that apply. Disputes are subject to the jurisdiction of competent courts in Kenya, without limiting non-waivable rights.'],
  ['19. Contact and complaints information', 'Dvepo contact details and the designated customer complaints channel have not been confirmed in this draft. Before publication, provide a monitored contact method and complaint process; do not rely on this placeholder as a support channel.'],
];

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-gray-800">
      <Link to="/login" className="text-sm font-semibold text-orange-700 underline">Back to account</Link>
      <h1 className="mt-5 text-3xl font-bold text-gray-900">Terms and Conditions</h1>
      <p className="mt-2 text-sm text-gray-600">Version 2026-12-16-v1 · Effective 16 December 2026</p>
      <p className="mt-5 text-xs italic text-gray-500">Initial draft. Subject to legal and business review before publication.</p>
      <div className="mt-8 space-y-7">
        {sections.map(([heading, text]) => <section key={heading}><h2 className="text-xl font-semibold text-gray-900">{heading}</h2><p className="mt-2 leading-7">{text}</p></section>)}
      </div>
      <p className="mt-10 text-sm"><Link to="/privacy" className="font-semibold text-orange-700 underline">Read the Privacy Policy</Link></p>
    </main>
  );
}
