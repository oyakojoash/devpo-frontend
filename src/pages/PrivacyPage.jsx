import React from 'react';
import { Link } from 'react-router-dom';

const sections = [
  ['1. Who Dvepo is', 'Dvepo operates an online marketplace for customers and merchants. Dvepo’s full legal identity and registered details have not been confirmed in this draft and must be added after legal review.'],
  ['2. Personal information collected', 'Depending on how you use the service, information may include contact and account details, order and transaction details, messages or support communications, and technical information generated when you access the platform. The precise collection inventory requires operational review.'],
  ['3. Account and registration information', 'Customer registration currently asks for a name, email address, password, and phone number. Passwords are stored as password hashes by the backend; do not send your password to another person.'],
  ['4. Order and transaction information', 'The service processes information needed to create and manage orders, such as products, quantities, delivery details, order status, and transaction status. Confirm the exact fields and retention practices with the product and operations teams.'],
  ['5. Communications and customer support', 'Information you include in messages, enquiries, or complaints may be processed to provide the service and address the issue. The support channels and any separate communication systems require review.'],
  ['6. Technical data, cookies, and usage information', 'The service uses authentication cookies and may process technical request information such as IP address, browser or device details, and service logs. Analytics, advertising cookies, and any additional tracking technologies must be confirmed before this notice is finalised.'],
  ['7. Purposes and lawful bases', 'Information may be used to create and secure accounts, operate the marketplace and orders, communicate about the service, prevent misuse, and meet legal obligations. The lawful basis applicable to each purpose—including contract, legal obligation, consent, or legitimate interests where permitted—must be confirmed under Kenyan law.'],
  ['8. Sharing with merchants and service providers', 'Relevant order information may be shared with the merchant handling an order. Information may also be processed by service providers needed to operate the platform. The actual provider list, roles, and agreements must be confirmed and disclosed before publication.'],
  ['9. Payment processing', 'Payment processing may involve the payment method or provider presented during checkout. Dvepo’s handling of payment data, including whether any payment credentials are stored, has not been verified. Confirm the actual payment flow and provider terms; this draft makes no claim that Dvepo stores card or mobile-money credentials.'],
  ['10. Data retention', 'Information should be retained only as long as necessary for the stated purpose and applicable legal requirements. Actual account, order, communication, and log retention periods have not been confirmed and must be set by the responsible team.'],
  ['11. Data security', 'Dvepo uses technical and organisational measures intended to protect information. Specific controls, review cadence, certifications, and incident procedures require confirmation; no certification or absolute security guarantee is claimed here.'],
  ['12. International transfers', 'Hosting or service providers may process information outside Kenya. Locations and transfer safeguards have not been confirmed. Before publication, identify relevant transfers and describe the safeguards used under applicable law.'],
  ['13. Data-subject rights', 'Under applicable Kenyan data-protection law, you may have rights to request access, correction, deletion, objection, restriction, or other remedies, subject to legal conditions and exceptions. The exact process and response timelines require legal review.'],
  ['14. Privacy requests and complaints', 'A monitored Dvepo privacy contact channel has not been confirmed. Before publication, provide a working contact method and instructions for privacy requests and complaints. You may also have the right to complain to the competent Kenyan data-protection authority.'],
  ['15. Children’s information', 'The service is not represented here as designed for children. Eligibility rules and procedures for handling children’s information must be confirmed with Kenyan legal counsel before publication.'],
  ['16. Changes to this policy', 'Dvepo may update this policy as the service changes. The current version and effective date will be shown here. The process for notifying users of material changes requires review.'],
  ['17. Contact details', 'Dvepo’s full legal identity and privacy contact details are not available in this draft. Add confirmed details and a monitored privacy channel before publication.'],
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-gray-800">
      <Link to="/login" className="text-sm font-semibold text-orange-700 underline">Back to account</Link>
      <h1 className="mt-5 text-3xl font-bold text-gray-900">Privacy Policy</h1>
      <p className="mt-2 text-sm text-gray-600">Version 2026-12-16-v1 · Effective 16 December 2026</p>
      <p className="mt-5 text-xs italic text-gray-500">Initial draft. Subject to legal and business review before publication.</p>
      <div className="mt-8 space-y-7">
        {sections.map(([heading, text]) => <section key={heading}><h2 className="text-xl font-semibold text-gray-900">{heading}</h2><p className="mt-2 leading-7">{text}</p></section>)}
      </div>
      <p className="mt-10 text-sm"><Link to="/terms" className="font-semibold text-orange-700 underline">Read the Terms and Conditions</Link></p>
    </main>
  );
}
