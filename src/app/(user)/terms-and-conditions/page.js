
import React from 'react';
import { Container, Typography, Box, Divider } from '@mui/material';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';

const sections = [
  {
    title: '1. Introduction and Acceptance of Terms',
    text: 'Welcome to WREEO, a global e-commerce marketplace connecting buyers and sellers across international markets. These Terms govern use of the WREEO website, applications, digital services and marketplace facilities. By accessing the platform, registering, browsing, placing orders or using our services, you acknowledge that you have read and agreed to these Terms and applicable marketplace policies. If you do not agree, discontinue use of the platform.'
  },
  {
    title: '2. Definitions and Interpretation',
    text: 'WREEO, Platform or Marketplace refers to the WREEO website, applications, marketplace infrastructure and associated services. Company, We, Us or Our refers to the legal entity operating WREEO, powered by NEXT BAY COMMERCIAL BROKER L.L.C. Buyer means a customer purchasing or intending to purchase products. Seller, Merchant or Vendor means an approved person or business offering products. User means any person accessing or using the platform. Other defined terms include Account, Product, Order, Transaction, Third-Party Service Provider and Marketplace Policies.'
  },
  {
    title: '3. Eligibility to Use WREEO',
    text: 'Users must meet the legal requirements applicable in their country. By using WREEO, users confirm they have legal capacity to enter into a binding agreement, provide accurate information, are not prohibited from using marketplace services and will comply with applicable laws. Users below the legal age of contractual capacity may use the platform only through a parent, guardian or legally authorized person where permitted.'
  },
  {
    title: '4. Account Registration and User Information',
    text: 'Certain features require registration. Users may be asked for their legal name, email address, contact number, country, billing and delivery information, business information and information needed for identity, security or regulatory verification. Users must keep information accurate and updated. WREEO may request additional verification and may refuse or restrict registration where information is incomplete, misleading or unverifiable, subject to applicable law.'
  },
  {
    title: '5. Account Security and Password Responsibility',
    text: 'Users must maintain the confidentiality of account credentials, use strong passwords, protect registered email and phone access, avoid sharing credentials and notify WREEO promptly about suspected unauthorized access. WREEO may temporarily restrict access where suspicious activity or security risks are detected.'
  },
  {
    title: '6. Marketplace Business Model and Role of WREEO',
    text: 'WREEO operates as a digital marketplace intended to connect buyers with independent sellers. Unless otherwise stated for a transaction, sellers are responsible for product ownership, availability, descriptions, quality, safety, pricing, fulfilment, dispatch, delivery arrangements and seller-related return obligations. WREEO provides marketplace infrastructure and may facilitate discovery, onboarding, order management, payments, support, communication, returns and dispute resolution. Its specific role may vary by transaction and will be reflected in relevant disclosures and arrangements.'
  },
  {
    title: '7. Buyer Terms and Conditions',
    text: 'Buyers must provide accurate registration and delivery information, review product details and specifications, check applicable shipping charges, taxes, customs duties and delivery estimates, use lawful payment methods, avoid fraudulent orders, follow return and refund procedures and communicate respectfully with sellers and support. Buyers should review seller and product information before purchase.'
  },
  {
    title: '8. Seller Registration and Onboarding',
    text: 'Individuals and businesses wishing to sell through WREEO must complete the applicable registration process. WREEO may request legal or business names, trade licences, business addresses, country of registration, representative and contact details, tax information, bank or settlement information, identity or beneficial ownership information and product category details. Additional documents may be required for regulated markets. Registration does not guarantee approval.'
  },
  {
    title: '9. Seller Obligations and Responsibilities',
    text: 'Sellers must offer genuine and lawful products, maintain accurate inventory, prices and specifications, avoid misleading claims, obtain required licences and approvals, maintain product safety and quality, fulfil confirmed orders, provide tracking information, respond to complaints and return requests, honour applicable warranties and refunds, maintain records, protect buyer information and cooperate with marketplace investigations.'
  },
  {
    title: '10. Product Listings and Information Accuracy',
    text: 'Listings must contain truthful and sufficiently detailed product names, brands, images, descriptions, specifications, variations, condition, quantity, price, taxes, warranty details, origin where required, delivery estimates, return eligibility and safety information. Sellers must not use misleading photographs, unauthorized trademarks, false quality claims, fabricated reviews, incorrect discounts or false origin information. WREEO may remove listings that violate platform standards or applicable law.'
  },
  {
    title: '11. Pricing, Currency and Product Availability',
    text: 'Product prices are determined by the relevant seller unless otherwise specified. Checkout prices are subject to disclosed taxes, shipping charges, currency conversion and other applicable fees. Supported currencies depend on country, payment provider and platform configuration. Displayed currency may differ from the bank charge currency, exchange rates may change and banks or payment providers may impose conversion fees. Availability and promotions may change subject to applicable law.'
  },
  {
    title: '12. Order Placement and Acceptance',
    text: 'Submitting an order constitutes a purchase request. An automated confirmation or payment receipt does not necessarily mean the seller has finally accepted the order unless checkout expressly says so. Orders may depend on payment authorization, inventory, seller acceptance, verification, shipping availability and regulatory checks. WREEO or the seller may decline or cancel orders for legitimate reasons such as unavailability, listing errors, suspected fraud, unauthorized payment, delivery restrictions or fulfilment issues. Applicable refunds will follow the Returns & Refunds Policy and law.'
  },
  {
    title: '13. Payment Terms and Payment Security',
    text: 'Payments may be processed through payment gateways, acquiring banks, financial institutions, digital payment providers and authorized partners. Available methods may vary and may include cards, supported wallets, bank transfers and cash on delivery where available. Users must be authorized to use their payment method. WREEO does not authorize payments to unofficial personal accounts or unauthorized third parties and may apply verification, monitoring and fraud screening.'
  },
  {
    title: '14. Seller Commissions, Fees and Settlements',
    text: 'Selling through WREEO may involve commissions, subscriptions, listing, advertising, payment processing, shipping or other commercial charges. Applicable fees will be communicated through seller registration, seller agreements, fee schedules or account dashboards. Settlements may depend on fulfilment, payment confirmation, delivery, refunds, chargebacks, compliance reviews, taxes and agreed commissions. Disputed or suspicious amounts may be held where contractually authorized and legally permitted.'
  },
  {
    title: '15. Taxes, Duties and Government Charges',
    text: 'Transactions may be subject to VAT, GST, sales tax, import duties, customs duties, excise taxes or other government charges depending on locations, product type and applicable rules. Responsibility for collecting, reporting and paying charges is determined by law and the transaction arrangement. Sellers must provide accurate tax information and issue invoices where legally required. Buyers may be responsible for properly disclosed import charges not included at checkout.'
  },
  {
    title: '16. Shipping, Delivery and Fulfilment',
    text: 'WREEO may support domestic and international shipping through sellers and third-party logistics providers. Delivery estimates may vary due to seller processing, courier availability, destination, customs, holidays, weather, transportation disruptions and other circumstances outside reasonable operational control. Sellers must dispatch within stated processing periods and provide tracking where available. Buyers must provide correct delivery information. Specific shipping arrangements are governed by the applicable Shipping & Delivery Policy.'
  },
  {
    title: '17. International Trade and Cross-Border Transactions',
    text: 'Users participating in international transactions must comply with import, export, customs, trade, product safety and other applicable laws in relevant countries. Users must not use WREEO to circumvent customs restrictions, misdeclare values, provide false shipping documents, evade taxes or duties, violate sanctions or engage in prohibited international trade activity.'
  },
  {
    title: '18. Prohibited and Restricted Products',
    text: 'Products may be prohibited or restricted under applicable law or platform policy. Examples include illegal drugs and controlled substances, firearms and prohibited weapons, explosives and hazardous materials, counterfeit or stolen goods, products violating intellectual property rights, sanctioned products, illegal wildlife products, exploitative products, unauthorized financial instruments, unlicensed regulated products and dangerous or recalled consumer goods. Additional restrictions may apply to medicines, supplements, alcohol, tobacco, cosmetics, food, electronics and digital services. WREEO may remove listings, cancel orders, suspend sellers or report suspected unlawful activity where appropriate.'
  },
  {
    title: '19. Intellectual Property Rights',
    text: 'Intellectual property in the WREEO brand, website design, logos, software, text, graphics and original platform materials belongs to WREEO or their authorized owners. Users may not copy proprietary materials, use trademarks without authorization, reverse engineer proprietary software or infringe third-party rights. Sellers must have the necessary rights to list and sell products. Sellers grant WREEO a non-exclusive, worldwide, royalty-free licence to use submitted listing materials for marketplace operations, promotion and related services for the applicable purposes and duration. Ownership is not transferred.'
  },
  {
    title: '20. Counterfeit Products and Brand Protection',
    text: 'WREEO does not permit counterfeit, unauthorized or deceptively represented products. Sellers must ensure branded products are genuine and lawfully offered. Brand owners or authorized representatives may report suspected violations. WREEO may request proof of ownership, trademark registration, authorization letters, invoices or authenticity evidence and may remove listings or restrict accounts after investigation.'
  },
  {
    title: '21. Reviews, Ratings and User-Generated Content',
    text: 'Users may be able to publish reviews, ratings, photographs, questions, answers and other content. Content must be genuine, lawful and relevant. Fake reviews, manipulated ratings, abusive language, hate speech, personal information belonging to others, defamatory statements, spam and intellectual property infringement are prohibited. WREEO may moderate, remove or investigate content that violates these Terms or applicable law.'
  },
  {
    title: '22. Advertising, Promotions and Discounts',
    text: 'WREEO may offer coupons, discount campaigns, seasonal offers, referral benefits, sponsored listings and other promotions. Offers may have validity periods, geographic restrictions, minimum purchase amounts, product conditions, eligibility requirements, quantity limits, seller participation or payment method requirements. Promotional benefits cannot be exchanged for cash unless stated otherwise. WREEO may correct errors, prevent abuse or discontinue promotions subject to applicable law and disclosed conditions.'
  },
  {
    title: '23. Third-Party Services and Integrations',
    text: 'WREEO may integrate payment gateways, banks, couriers, identity verification, cloud hosting, analytics, customer support, marketing and other technology providers. These providers may have their own terms and privacy policies. WREEO does not control every external provider or guarantee uninterrupted availability. Nothing removes responsibilities WREEO has under applicable law for providers acting on its behalf.'
  },
  {
    title: '24. Privacy and Data Protection',
    text: 'Personal information may be processed for account registration, identity and seller verification, orders, payment confirmation, shipping, support, refunds, dispute resolution, fraud prevention, platform security, service improvement and legal compliance. Processing must follow the separate WREEO Privacy Policy and applicable data protection laws. Depending on jurisdiction, users may have rights relating to access, correction, deletion, restriction, objection, portability and withdrawal of consent. Information may be shared with authorized sellers, payment providers, couriers, service providers and regulators where legally permitted and reasonably necessary. International transfers may occur subject to applicable safeguards.'
  },
  {
    title: '25. User Communications and Electronic Notices',
    text: 'Users may receive essential service communications such as account verification, order confirmations, payment notifications, shipping updates, refund notifications, security alerts, policy updates and support communications. Marketing communications will be handled in accordance with applicable consent and opt-out requirements. Users are responsible for maintaining access to their registered email and phone number.'
  },
  {
    title: '26. Fraud Prevention and Marketplace Security',
    text: 'WREEO may use reasonable security and fraud prevention systems. Suspicious activities may include unauthorized payments, identity misrepresentation, account takeover, fake orders, payment manipulation, refund abuse, chargeback fraud, seller collusion, counterfeit activity, unlawful financial activity or attempts to bypass marketplace controls. WREEO may investigate, request information, restrict transactions or suspend accounts where necessary and report activity where legally required.'
  },
  {
    title: '27. Prohibited User Activities',
    text: 'Users must not violate applicable laws, misuse another person’s identity, create fraudulent accounts, manipulate prices or rankings, interfere with platform operations, attempt unauthorized access, introduce malware, scrape data without authorization, send spam, circumvent security or payment procedures, misuse personal information, harass others, engage in fraudulent returns or use WREEO for unlawful financial transactions. Violations may result in restrictions, suspension, termination or legal action where appropriate.'
  },
  {
    title: '28. Account Suspension, Restriction and Termination',
    text: 'WREEO may restrict or terminate accounts for material breaches, false information, fraud, repeated policy violations, prohibited or counterfeit products, security risks, failure to meet legal requirements, authority requirements or material legal, security or operational risks. Where reasonably possible and legally appropriate, notice and an explanation will be provided. Users may request a review. Termination does not automatically remove existing payment, refund, settlement, confidentiality, intellectual property or legal obligations.'
  },
  {
    title: '29. Cancellations, Returns and Refunds',
    text: 'Order cancellations, product returns, replacements and refund requests are governed by the separate WREEO Returns & Refunds Policy and applicable Cancellation Policy. Users must follow the relevant procedures. Nothing in these Terms removes statutory cancellation, withdrawal, refund, warranty or consumer protection rights. WREEO may facilitate dispute resolution and refund processing according to its marketplace role and transaction arrangements.'
  },
  {
    title: '30. Warranties and Product Disclaimers',
    text: 'Products are offered by relevant sellers, manufacturers or authorized suppliers. Unless expressly stated otherwise, WREEO does not manufacture every product displayed. Product warranties may be provided by sellers or manufacturers under their published terms. WREEO does not independently guarantee every seller representation, product condition, availability or performance, but will take reasonable marketplace measures to address reported violations and unsafe or non-compliant listings. Mandatory statutory rights remain unaffected.'
  },
  {
    title: '31. Platform Availability and Technical Maintenance',
    text: 'WREEO aims to maintain continuous access but cannot guarantee uninterrupted availability. Maintenance, technical interruptions, server failures, network outages, software updates, security incidents, payment gateway interruptions and third-party failures may affect services. WREEO may temporarily suspend or modify features for maintenance, security or operational reasons and will take reasonable steps to restore affected services.'
  },
  {
    title: '32. Limitation of Liability',
    text: 'To the maximum extent permitted by applicable law, WREEO will not be liable for indirect, incidental, special, punitive or consequential losses arising from marketplace use. Subject to applicable law, WREEO is not responsible for losses caused by independent seller misconduct, incorrect user information, certain unauthorized account use, third-party interruptions, circumstances beyond reasonable control or a user’s failure to follow reasonable security procedures. Nothing excludes or limits liability for fraud, wilful misconduct, gross negligence, death or personal injury where exclusion is prohibited, or mandatory consumer rights.'
  },
  {
    title: '33. Indemnification',
    text: 'To the extent permitted by law, users agree to indemnify WREEO, its lawful operating entity, affiliates, directors, officers, employees and authorized service providers against third-party claims and reasonable expenses arising directly from unlawful conduct, fraud, material breach, intellectual property infringement, misuse of personal information, product or trade regulation violations or false representations attributable to the user. This does not apply where a claim results from WREEO’s own breach of law, negligence, wilful misconduct or conduct for which indemnification cannot lawfully be imposed.'
  },
  {
    title: '34. Force Majeure',
    text: 'WREEO is not responsible for delays or failures to perform obligations to the extent caused by events beyond reasonable control, including natural disasters, severe weather, war, civil unrest, government restrictions, public health emergencies, labour disruptions, transportation interruptions, customs restrictions, internet or telecommunications failures, major cyber incidents or infrastructure failures. The affected party will take reasonable steps to reduce the impact and resume performance. Legally enforceable payment and refund obligations remain.'
  },
  {
    title: '35. Compliance with International Laws',
    text: 'Users must comply with laws applicable to their activities, including consumer protection, e-commerce, commercial and trade, tax and customs, product safety, data protection, intellectual property, anti-counterfeiting, export control, sanctions, anti-money laundering, advertising and electronic payment regulations. Sellers are responsible for ensuring products can legally be offered and delivered to selected countries.'
  },
  {
    title: '36. Governing Law and Jurisdiction',
    text: 'These Terms are governed by the applicable laws of the United Arab Emirates, subject to mandatory laws and consumer protection rights applicable to the relevant user or transaction. Disputes will be referred to competent UAE courts, subject to mandatory jurisdictional rules and any valid separately agreed dispute resolution arrangement. Nothing prevents consumers from exercising rights before a court, tribunal, regulator or authority where applicable law grants those rights. Parties are encouraged to first attempt good-faith resolution through WREEO support.'
  },
  {
    title: '37. Severability',
    text: 'If any provision is held invalid, unlawful or unenforceable by a competent authority, the remaining provisions continue to apply to the extent legally permitted. The affected provision will be interpreted or modified only to the extent necessary to make it enforceable where permitted by law.'
  },
  {
    title: '38. No Waiver',
    text: 'Failure by WREEO to enforce a provision on one occasion does not waive its right to enforce that provision or another provision in the future. Any waiver must be expressly made by an authorized representative where required.'
  },
  {
    title: '39. Assignment and Transfer',
    text: 'Users may not transfer or assign their rights or obligations without WREEO’s prior written consent, except where permitted by law. WREEO may assign or transfer its rights and obligations to an affiliated entity, successor or lawful service operator in connection with a restructuring, merger, acquisition or business transfer, subject to applicable legal requirements.'
  },
  {
    title: '40. Changes to These Terms',
    text: 'WREEO may update these Terms to reflect new features, business operations, payment and logistics arrangements, international trade requirements, legal developments, security improvements or policy changes. The latest version and effective date will be published on the platform. Where required, WREEO will provide advance notice or obtain user consent. Continued use after changes takes effect constitutes acceptance only to the extent legally permitted.'
  },
  {
    title: '41. Contact and Official Communication',
    text: 'For questions, complaints, account concerns, legal notices or other matters relating to these Terms, users may contact WREEO through the official contact and support channels published on the website. Users should include registered account information, order references and relevant supporting details.'
  },
  {
    title: '42. Entire Agreement',
    text: 'These Terms, together with the applicable Privacy Policy, Returns & Refunds Policy, Shipping & Delivery Policy, Cancellation Policy, Seller Agreement and other published marketplace rules, form the applicable agreement governing WREEO services. They should be read together. Mandatory applicable law takes precedence, followed by specific transaction terms and applicable platform policies to the extent legally permitted.'
  },
  {
    title: '43. Company and Platform Details',
    text: 'Marketplace Name: WREEO. Platform Type: Global E-Commerce Marketplace. Powered By: NEXT BAY COMMERCIAL BROKER L.L.C. Company Location: United Arab Emirates (UAE). Business Operations: International E-Commerce. Target Market: Worldwide.'
  }
];

export default function TermsAndConditions() {
  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      <HeaderBreadcrumbs
        heading="Terms & Conditions"
        links={[
          { name: 'Home', href: '/' },
          { name: 'Terms & Conditions' }
        ]}
      />

      <Box sx={{ maxWidth: 1100, mx: 'auto', mt: 4 }}>
        <Typography variant="h3" component="h1" fontWeight={700} gutterBottom>
          WREEO – Global Marketplace Terms & Conditions
        </Typography>

        <Typography color="text.secondary" paragraph>
          Effective Date: 23 December 2026
        </Typography>

        <Typography color="text.secondary" paragraph>
          Powered by NEXT BAY COMMERCIAL BROKER L.L.C | United Arab Emirates
          (UAE)
        </Typography>

        <Divider sx={{ my: 3 }} />

        {sections.map((section) => (
          <Box key={section.title} sx={{ mb: 3 }}>
            <Typography variant="h5" component="h2" fontWeight={700} gutterBottom>
              {section.title}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {section.text}
            </Typography>
          </Box>
        ))}

        <Divider sx={{ my: 3 }} />

        <Typography variant="h5" fontWeight={700} gutterBottom>
          Our Commitment
        </Typography>
        <Typography color="text.secondary" paragraph>
          At WREEO, our goal is to build a trusted international marketplace
          that creates opportunities for buyers, sellers, merchants and
          business partners. We believe in transparent transactions,
          responsible business practices, secure digital operations and fair
          marketplace standards.
        </Typography>
        <Typography fontWeight={600}>
          WREEO – Connecting Buyers and Sellers Worldwide.
        </Typography>
      </Box>
    </Container>
  );
}
