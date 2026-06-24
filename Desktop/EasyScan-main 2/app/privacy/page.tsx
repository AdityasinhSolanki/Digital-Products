import { LegalLayout, LegalSection } from '@/components/legal-layout';

export const metadata = {
  title: 'Privacy Policy — EasyScan',
  description: 'How EasyScan collects, processes, and protects your documents and personal data.',
};

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" updated="June 2026">
      <LegalSection heading="Overview">
        <p>
          EasyScan is built to be private by design. This policy explains what
          happens to your documents and any personal information when you use
          the service.
        </p>
        <p>
          By using EasyScan, you agree to the practices described here. If you
          do not agree, please discontinue use.
        </p>
      </LegalSection>

      <LegalSection heading="Document handling">
        <p>
          Files you upload are transmitted over encrypted connections and
          processed to complete your requested task. They are held in
          short-lived, ephemeral storage and automatically purged shortly after
          the result is delivered to you.
        </p>
        <p>
          We do not use your documents to train machine-learning models, and we
          do not share document contents with third parties.
        </p>
      </LegalSection>

      <LegalSection heading="Information we collect">
        <p>
          We collect minimal service data required to operate EasyScan,
          including anonymous usage analytics (aggregate tool usage, performance
          metrics) and basic request metadata (IP address, timestamps) used
          for security and rate-limiting.
        </p>
        <p>
          If you contact us, we retain the information you provide in that
          correspondence solely to respond to your inquiry.
        </p>
      </LegalSection>

      <LegalSection heading="Cookies and local storage">
        <p>
          EasyScan uses local storage to remember preferences such as theme.
          We do not use third-party advertising cookies.
        </p>
      </LegalSection>

      <LegalSection heading="Data retention">
        <p>
          Documents are retained only as long as necessary to complete
          processing — typically minutes. Anonymous analytics are retained in
          aggregate and do not identify individual users.
        </p>
      </LegalSection>

      <LegalSection heading="Your rights">
        <p>
          You may request deletion of any personal data we hold about you by
          contacting us. As we do not maintain user accounts, most processing
          is anonymous by default.
        </p>
      </LegalSection>

      <LegalSection heading="Changes to this policy">
        <p>
          We may update this policy from time to time. Material changes will be
          reflected by updating the &ldquo;Last updated&rdquo; date above.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
