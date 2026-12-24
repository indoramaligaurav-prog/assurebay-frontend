
import React from 'react';
import { Container, Typography, Box, Divider } from '@mui/material';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';

const sections = [
  {
    title: '1. Introduction',
    paragraphs: [
      'WREEO respects the privacy and security of users who access and use its global e-commerce marketplace.',
      'This notice describes the categories of personal information and processing purposes identified in WREEO marketplace policies. It should be read together with applicable laws and any additional privacy information presented when using particular services.'
    ]
  },
  {
    title: '2. Information relating to marketplace use',
    paragraphs: [
      'Depending on the service or transaction, information submitted to WREEO may include account registration information, identity and seller verification information, order details, buyer and seller account information, payment and refund references, shipping and tracking details, product photographs and videos, and communications relating to customer support or disputes.',
      'The information required may vary depending on the marketplace feature, transaction and applicable verification requirements.'
    ]
  },
  {
    title: '3. Purposes of processing',
    paragraphs: [
      'Personal information may be processed for account registration, identity and seller verification, order processing, payment confirmation, shipping and delivery, customer support, refunds and dispute resolution, fraud prevention, platform security, service improvement and legal or regulatory compliance.'
    ]
  },
  {
    title: '4. Sharing of information',
    paragraphs: [
      'Where legally permitted and reasonably necessary for the relevant purpose, information may be shared with authorized sellers, payment providers, courier and logistics companies, customer support teams, technology or other authorized service providers, regulators and other relevant parties.',
      'For example, information relating to a return or refund claim may be shared with the relevant seller, payment provider or courier to investigate and resolve that claim.'
    ]
  },
  {
    title: '5. International data transfers',
    paragraphs: [
      'WREEO operates with an international marketplace vision. Personal information may be transferred internationally where required to operate marketplace services.',
      'Such transfers are subject to applicable data protection laws and relevant legal safeguards.'
    ]
  },
  {
    title: '6. Data protection and security',
    paragraphs: [
      'WREEO will take appropriate measures to protect personal and transaction information.',
      'Users are also responsible for maintaining account security, protecting their login credentials and notifying WREEO promptly if they suspect unauthorized account access.'
    ]
  },
  {
    title: '7. Privacy rights',
    paragraphs: [
      'Depending on the jurisdiction and applicable data protection law, users may have rights relating to access, correction, deletion, restriction of processing, objection, data portability and withdrawal of consent.',
      'The availability and scope of these rights depend on the applicable law and the circumstances of the processing.'
    ]
  },
  {
    title: '8. Third-party services',
    paragraphs: [
      'WREEO may integrate with payment gateways, banks, courier and logistics companies, identity verification providers, cloud hosting providers, analytics providers, customer support systems and other technology partners.',
      'Third-party services may operate under their own terms and privacy policies. Users may be required to review those policies when using the relevant external service.'
    ]
  },
  {
    title: '9. Communications',
    paragraphs: [
      'Users may receive essential service communications relating to account verification, orders, payments, shipping, refunds, security, policy updates and customer support.',
      'Marketing communications are handled in accordance with applicable consent and opt-out requirements.'
    ]
  },
  {
    title: '10. Policy updates',
    paragraphs: [
      'WREEO may update its privacy information to reflect changes in marketplace operations, services, technology, legal requirements and data protection practices.',
      'The latest version will be published on the WREEO platform. Where legally required, users will be notified of material changes.'
    ]
  },
  {
    title: '11. Contact and company information',
    paragraphs: [
      'For privacy-related questions or requests, users should contact WREEO through the official contact and support channels published on the platform.',
      'Platform: WREEO',
      'Powered By: NEXT BAY COMMERCIAL BROKER L.L.C',
      'Company Jurisdiction: United Arab Emirates (UAE)'
    ]
  }
];

export default function PrivacyPolicy() {
  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      <HeaderBreadcrumbs
        heading="Privacy Policy"
        links={[
          { name: 'Home', href: '/' },
          { name: 'Privacy Policy' }
        ]}
      />

      <Box sx={{ maxWidth: 1100, mx: 'auto', mt: 4 }}>
        <Typography variant="h3" component="h1" fontWeight={700} gutterBottom>
          WREEO Privacy & Data Protection Notice
        </Typography>

        <Typography color="text.secondary" paragraph>
          WREEO – Global E-Commerce Marketplace
        </Typography>

        <Divider sx={{ my: 3 }} />

        <Typography
          variant="body1"
          color="text.secondary"
          paragraph
          sx={{
            p: 2,
            borderRadius: 2,
            bgcolor: 'action.hover'
          }}
        >
          Important: This notice summarizes the privacy and data-handling
          provisions contained in WREEO’s current marketplace documents. It
          is not a complete standalone Privacy Policy. Additional details
          about data retention, cookies, analytics, specific legal bases and
          privacy request procedures must be confirmed before this notice is
          treated as the final policy.
        </Typography>

        {sections.map((section) => (
          <Box key={section.title} sx={{ mb: 3 }}>
            <Typography variant="h5" component="h2" fontWeight={700} gutterBottom>
              {section.title}
            </Typography>

            {section.paragraphs.map((paragraph, index) => (
              <Typography
                key={index}
                variant="body1"
                color="text.secondary"
                paragraph
              >
                {paragraph}
              </Typography>
            ))}
          </Box>
        ))}
      </Box>
    </Container>
  );
}
