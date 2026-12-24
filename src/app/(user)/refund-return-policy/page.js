
import React from 'react';
import { Container, Typography, Box, Divider } from '@mui/material';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';

const sections = [
  {
    title: '1. Introduction',
    paragraphs: [
      'WREEO is committed to providing a fair and transparent process for returns, refunds, replacements and buyer protection across its global marketplace.',
      'This policy applies to buyers and sellers using WREEO and should be read together with the applicable marketplace Terms & Conditions and transaction-specific conditions.'
    ]
  },
  {
    title: '2. Scope and applicability',
    paragraphs: [
      'This policy covers eligible return requests, refund requests, replacement requests, cancellations, order-related disputes and associated procedures.',
      'The applicable conditions may vary depending on the product, seller, transaction, country and mandatory consumer protection laws.'
    ]
  },
  {
    title: '3. Return eligibility',
    paragraphs: [
      'Return eligibility depends on the reason for the request, the product category, the condition of the product, the applicable seller return conditions and the laws governing the transaction.',
      'Where a seller accepts change-of-mind returns, the applicable return period and product condition requirements must be clearly disclosed before purchase.',
      'Seller-specific return conditions cannot override mandatory consumer rights or remove responsibility for defective, incorrectly supplied, unsafe, counterfeit or materially misrepresented products.'
    ]
  },
  {
    title: '4. Change-of-mind returns',
    paragraphs: [
      'A buyer may request a return because they no longer require the product or have changed their mind where the relevant product and seller conditions permit it.',
      'Change-of-mind returns may be subject to product eligibility, the disclosed return period, product condition requirements and return shipping arrangements.',
      'A change-of-mind return is not automatically available for every product.'
    ]
  },
  {
    title: '5. Return condition requirements',
    paragraphs: [
      'Where applicable, products should be returned in the condition required by the relevant seller return conditions.',
      'Buyers should retain the original packaging, accessories, components and other items supplied with the product where required.',
      'Products should not be intentionally damaged, altered or misrepresented during the return process.',
      'Nothing in this section removes any mandatory consumer rights that apply to defective or incorrectly supplied products.'
    ]
  },
  {
    title: '6. Non-returnable products and exclusions',
    paragraphs: [
      'Certain products may be excluded from ordinary change-of-mind returns because of their category, nature, condition, hygiene requirements, customization or applicable legal restrictions.',
      'Applicable exclusions and product-specific conditions should be disclosed by the seller before the buyer completes the purchase.',
      'Any exclusion remains subject to mandatory consumer protection and warranty rights.'
    ]
  },
  {
    title: '7. Refund eligibility',
    paragraphs: [
      'A refund may be considered where a return is approved, an order is cancelled, a seller fails to fulfil an accepted order, or another eligible transaction issue requires a refund.',
      'Refund decisions may depend on the order and payment records, product condition, supporting evidence, seller response and applicable law.',
      'Depending on the circumstances, a full refund, partial refund, replacement or another appropriate resolution may be offered.'
    ]
  },
  {
    title: '8. Refund processing',
    paragraphs: [
      'Once a refund is approved, WREEO will coordinate the applicable refund process with the relevant seller and payment provider according to the transaction arrangements.',
      'Refunds will generally be processed through the original payment method or another permitted method where applicable.',
      'The time required for the funds to appear may depend on the payment gateway, bank, financial institution and payment method.'
    ]
  },
  {
    title: '9. Seller responsibilities',
    paragraphs: [
      'Sellers are responsible for maintaining accurate product information, stock availability, fulfilment details and applicable return conditions.',
      'Sellers are expected to review buyer requests promptly, examine complaints, request reasonable supporting evidence where necessary and provide a clear response.',
      'For defective, incorrectly dispatched, materially misrepresented, counterfeit or otherwise seller-related issues, the seller will generally be responsible for an appropriate resolution, subject to applicable law.',
      'Where a seller-related refund is approved, WREEO may recover or adjust the relevant amount against seller balances or settlements where contractually agreed and legally permitted.'
    ]
  },
  {
    title: '10. Return shipping and logistics',
    paragraphs: [
      'Return shipping responsibility depends on the reason for the return.',
      'For seller-related returns involving defective, damaged, incorrect, counterfeit or materially different products, the seller will generally bear applicable return shipping expenses, subject to applicable law.',
      'For buyer-requested change-of-mind returns, the buyer may bear return shipping expenses where this was properly disclosed and is legally permitted.',
      'Buyers should not send a product to an address that has not been authorized for the relevant return.',
      'An approved return may involve request submission, review, approval, return instructions, shipment, tracking, delivery confirmation and product inspection.'
    ]
  },
  {
    title: '11. Replacement and exchange policy',
    paragraphs: [
      'A replacement or exchange may be considered where a product arrives damaged, the wrong item is delivered, a manufacturing defect exists, essential components are missing or an equivalent replacement is available.',
      'The seller must confirm stock availability. The replacement should correspond to the original product or an agreed alternative, and any material differences must be disclosed to the buyer.',
      'Where an equivalent replacement is unavailable, the buyer may be offered a refund or another legally appropriate resolution.'
    ]
  },
  {
    title: '12. Dispute resolution and escalation',
    paragraphs: [
      'WREEO encourages buyers and sellers to resolve order-related concerns through direct communication wherever possible.',
      'If a dispute remains unresolved, the buyer or seller may request WREEO intervention.',
      'WREEO may review order and payment records, product descriptions, seller communications, shipping information, photographs, videos, return tracking and relevant transaction history.',
      'Possible resolutions include a full refund, partial refund, replacement, return and refund, seller compliance action or rejection of an unsupported claim.',
      'Where new and relevant evidence becomes available, a review of a decision may be requested within the applicable appeal period.'
    ]
  },
  {
    title: '13. Fraud prevention and misuse of returns',
    paragraphs: [
      'WREEO does not permit deliberate fraud, manipulation or abuse of return and refund facilities.',
      'Prohibited conduct includes false non-delivery claims, fraudulent damage evidence, returning a different or counterfeit product, deliberately damaging products, manipulating tracking information and seeking duplicate refunds.',
      'WREEO may investigate suspicious activity using relevant transaction, account, order, device, security and shipping information where legally permitted.',
      'Depending on the circumstances, WREEO may reject fraudulent claims, restrict return privileges where lawful, suspend accounts, cancel suspicious orders or refer suspected unlawful activity to relevant authorities.'
    ]
  },
  {
    title: '14. Payment disputes and chargebacks',
    paragraphs: [
      'Buyers are encouraged to contact WREEO customer support before initiating a payment dispute with their bank or payment provider.',
      'Where a chargeback is initiated, WREEO may review the order, payment authorization, fulfilment records, shipping evidence and relevant transaction information.',
      'WREEO may coordinate with the payment provider to avoid duplicate refunds where a chargeback and a marketplace refund concern the same payment.',
      'Nothing in this policy restricts a buyer’s statutory rights to dispute an unauthorized or incorrect payment.'
    ]
  },
  {
    title: '15. International transactions and cross-border refunds',
    paragraphs: [
      'International transactions may involve different currencies, payment providers, delivery partners, customs authorities and consumer protection regulations.',
      'Where the original payment and refund currencies differ, the amount received may vary because of exchange rate movements or payment provider conversion charges.',
      'Import duties, customs charges, VAT, GST and other government charges may apply. Responsibility depends on the shipping arrangement, transaction terms and applicable law.',
      'International refunds may take additional time because of cross-border payment networks, bank verification, currency conversion, payment gateway procedures and compliance requirements.',
      'Where local law provides stronger or additional consumer rights, those rights take precedence over any conflicting provision of this policy.'
    ]
  },
  {
    title: '16. Products covered by warranty',
    paragraphs: [
      'Some products may include manufacturer warranties, seller warranties or authorized service arrangements.',
      'Buyers should review warranty information displayed on the product listing.',
      'Depending on the warranty terms, a buyer may be directed to the manufacturer, authorized service centre, seller or WREEO support.',
      'Nothing in this section limits any statutory product guarantee or consumer right.'
    ]
  },
  {
    title: '17. Products sold through third-party sellers',
    paragraphs: [
      'WREEO operates as a marketplace connecting buyers with independent sellers.',
      'Unless expressly stated otherwise, sellers remain responsible for product listings, inventory, fulfilment, product quality and seller-specific return obligations.',
      'WREEO may facilitate order-related communications, transaction processing, return requests, dispute management and customer support.'
    ]
  },
  {
    title: '18. WREEO rights and marketplace responsibilities',
    paragraphs: [
      'Subject to applicable law and contractual obligations, WREEO may review return requests, request documentation, verify product and delivery information, investigate suspicious transactions and facilitate communication between buyers and sellers.',
      'WREEO may coordinate eligible refunds, request sellers to fulfil valid refund or replacement obligations, restrict non-compliant listings and take appropriate action against repeated policy violations.',
      'WREEO aims to handle disputes consistently and transparently based on the information available.'
    ]
  },
  {
    title: '19. Return and refund status tracking',
    paragraphs: [
      'Where supported by the platform, buyers and sellers may monitor return and refund requests through their respective accounts.',
      'Possible statuses include Return Request Submitted, Under Seller Review, Additional Information Required, Return Approved, Return Rejected, Awaiting Product Dispatch, Product In Transit, Product Received, Product Under Inspection, Refund Approved, Refund Processing, Refund Completed, Replacement Dispatched, Dispute Under Review and Case Closed.',
      'Available statuses depend on platform features and the relevant logistics or payment provider.'
    ]
  },
  {
    title: '20. Privacy and information handling',
    paragraphs: [
      'Information submitted during return, refund and dispute procedures will be handled in accordance with the WREEO Privacy Policy and applicable data protection requirements.',
      'Such information may include order details, buyer and seller account information, payment and refund references, product photographs and videos, shipping and tracking details, and communications relating to the complaint.',
      'Information may be shared with relevant sellers, payment providers, courier companies, customer support teams and authorized service providers where reasonably necessary to investigate or resolve a claim and legally permitted.',
      'WREEO will take appropriate measures to protect personal and transaction information.'
    ]
  },
  {
    title: '21. Limitation of marketplace responsibilities',
    paragraphs: [
      'WREEO acts as an intermediary marketplace facilitating transactions between buyers and independent sellers, except where WREEO expressly acts in another capacity.',
      'Product descriptions, availability, fulfilment, warranties and seller obligations are generally the responsibility of the relevant seller.',
      'WREEO may assist with resolving issues and facilitating refunds or replacements, but does not guarantee that every seller will fulfil every transaction without error.',
      'Nothing in this policy excludes, restricts or waives any responsibility or consumer right that cannot lawfully be excluded.'
    ]
  },
  {
    title: '22. Policy modifications',
    paragraphs: [
      'WREEO may revise this policy to reflect changes in marketplace operations, products and services, international shipping arrangements, payment provider requirements, legal developments and buyer or seller protection procedures.',
      'The latest version will be published on the WREEO website. Where legally required, users will be notified of material changes.'
    ]
  },
  {
    title: '23. Contact and customer support',
    paragraphs: [
      'For assistance with returns, refunds, replacements, cancellations or order-related disputes, buyers and sellers may contact WREEO through the customer support facilities available on the official platform.',
      'When contacting support, users should provide their registered account information, relevant order number, product name, description of the issue and supporting photographs or documents where applicable.'
    ]
  },
  {
    title: '24. Company and platform information',
    paragraphs: [
      'Platform Name: WREEO',
      'Business Category: Global E-Commerce Marketplace',
      'Powered By: NEXT BAY COMMERCIAL BROKER L.L.C',
      'Company Jurisdiction: United Arab Emirates (UAE)',
      'Business Operations: International / Worldwide E-Commerce'
    ]
  }
];

export default function RefundReturnPolicy() {
  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      <HeaderBreadcrumbs
        heading="Returns & Refunds Policy"
        links={[
          { name: 'Home', href: '/' },
          { name: 'Returns & Refunds Policy' }
        ]}
      />

      <Box sx={{ maxWidth: 1100, mx: 'auto', mt: 4 }}>
        <Typography variant="h3" component="h1" fontWeight={700} gutterBottom>
          WREEO Returns, Refunds, Replacements & Buyer Protection Policy
        </Typography>

        <Typography color="text.secondary" paragraph>
          Effective Date: 23 December 2026
        </Typography>

        <Typography paragraph color="text.secondary">
          WREEO – Global E-Commerce Marketplace. Powered by NEXT BAY
          COMMERCIAL BROKER L.L.C, United Arab Emirates.
        </Typography>

        <Divider sx={{ my: 3 }} />

        {sections.map((section) => (
          <Box key={section.title} sx={{ mb: 3 }}>
            <Typography variant="h5" component="h2" fontWeight={700} gutterBottom>
              {section.title}
            </Typography>

            {section.paragraphs.map((paragraph, index) => (
              <Typography key={index} variant="body1" paragraph color="text.secondary">
                {paragraph}
              </Typography>
            ))}
          </Box>
        ))}

        <Divider sx={{ my: 3 }} />

        <Typography variant="h5" fontWeight={700} gutterBottom>
          Our Commitment
        </Typography>
        <Typography color="text.secondary" paragraph>
          At WREEO, we believe that trust is the foundation of successful
          global commerce. We aim to create an environment where buyers can
          shop with confidence, sellers can operate with transparency, and
          transactions are supported by clear policies and fair procedures.
        </Typography>
        <Typography fontWeight={600}>
          WREEO – Connecting Buyers and Sellers Worldwide.
        </Typography>
      </Box>
    </Container>
  );
}
