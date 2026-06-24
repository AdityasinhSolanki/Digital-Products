import { LegalLayout, LegalSection } from '@/components/legal-layout';

export const metadata = {
  title: 'Terms of Service — EasyScan',
  description: 'The terms and conditions for using EasyScan document and PDF tools.',
};

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" updated="June 2026">
      <LegalSection heading="Acceptance of terms">
        <p>
          By accessing or using EasyScan, you agree to be bound by these Terms
          of Service. If you do not agree, you may not use the service.
        </p>
      </LegalSection>

      <LegalSection heading="Use of the service">
        <p>
          EasyScan grants you a personal, non-exclusive, non-transferable
          license to use the toolkit for lawful document processing. You agree
          not to misuse the service, including by uploading content that is
          unlawful, infringes the rights of others, or attempts to disrupt
          service operations.
        </p>
      </LegalSection>

      <LegalSection heading="Your content">
        <p>
          You retain all rights to the documents you upload. You grant
          EasyScan a limited license to process your files solely to provide
          the requested tool functionality, after which they are deleted.
        </p>
        <p>
          You are responsible for ensuring you have the rights to upload and
          process any documents you submit.
        </p>
      </LegalSection>

      <LegalSection heading="Acceptable use">
        <ul className="ml-4 list-disc space-y-1.5">
          <li>Do not upload content that is illegal or infringes intellectual property.</li>
          <li>Do not attempt to overload, reverse-engineer, or disrupt the service.</li>
          <li>Do not use automated scraping tools without written permission.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="Service availability">
        <p>
          EasyScan is provided on an &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo; basis. We do not guarantee uninterrupted or
          error-free operation and may modify or discontinue features at any
          time.
        </p>
      </LegalSection>

      <LegalSection heading="Limitation of liability">
        <p>
          To the maximum extent permitted by law, EasyScan and its operators
          are not liable for any indirect, incidental, or consequential
          damages arising from your use of the service.
        </p>
      </LegalSection>

      <LegalSection heading="Changes to these terms">
        <p>
          We may revise these Terms periodically. Continued use after changes
          constitutes acceptance of the revised terms.
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        <p>
          Questions about these Terms? Reach us at hello@easyscan.app or via
          the Contact page.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
