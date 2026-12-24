/**
 * Privacy policy text, as HTML. Shared by the page and the pages edge
 * function, which puts it in the page's HTML so readers that don't run
 * JavaScript (Meta's ad review, AI assistants, search engines) can read it.
 * Must not import anything that uses the "@/" alias.
 *
 * Rewritten in plain English for review by Vinca's lawyer / compliance
 * contact before publishing; keep in step with termsOfUse.ts.
 */
export const PRIVACY_LAST_UPDATED = '5 December 2026';

const H2 = 'class="text-2xl font-semibold text-foreground"';
const UL = 'class="list-disc pl-6 space-y-2"';

export const PRIVACY_POLICY_HTML = `
<p class="text-lg">
  This policy explains what personal data Vinca Investments Private Limited ("Vinca Wealth", "we", "us") collects
  through vincawealth.com and its dashboard, why, who we share it with, and the choices and rights you have.
  It should be read with our <a href="/terms">Terms of Use</a>.
</p>

<section class="space-y-4">
  <h2 ${H2}>1. Who is responsible for your data</h2>
  <p>
    Vinca Investments Private Limited, CIN U65999KA2022PTC169569, AMFI-registered Mutual Fund Distributor (ARN-293401),
    registered office at 183/8, Adjacent to Daddy's Elixir Apartment, Singenagrahara, Huskur Post, Sarjapura Hobli,
    Phase II, Electronic City, Bengaluru, Karnataka 560100. Contact: support@vincawealth.com, +91 73868 09164.
  </p>
</section>

<section class="space-y-4">
  <h2 ${H2}>2. What we collect</h2>
  <p><strong>When you visit the site</strong> (without signing in):</p>
  <ul ${UL}>
    <li>Technical data: pages you visit, time spent, device and browser type, IP address, approximate location,
      the page that referred you, and cookies or similar identifiers.</li>
    <li>If you arrive from an ad: the ad's tracking details, such as campaign tags (UTM) and the click ID added by
      Google or Meta.</li>
    <li>Numbers you type into a calculator before signing in are kept in your own browser. If you switch from the
      Instagram or Facebook app to your phone's browser to sign in, we hold them briefly to carry them across, and
      delete them within an hour.</li>
  </ul>
  <p><strong>When you sign in with Google</strong>:</p>
  <ul ${UL}>
    <li>Your name, email address and profile photo from your Google account. We never see your Google password.</li>
  </ul>
  <p><strong>When you use the dashboard and our services</strong>:</p>
  <ul ${UL}>
    <li>Information you enter, such as your age, income, expenses, investments, goals, insurance and other answers in
      our calculators and checklists.</li>
    <li>Your phone number and answers when you book a Compass call.</li>
    <li>Questions and posts you share on Raise, and applications, profile details and articles if you join the
      Expert Panel.</li>
    <li>Your email address if you subscribe to our newsletter.</li>
  </ul>
  <p><strong>If you become a client</strong>:</p>
  <ul ${UL}>
    <li>Your KYC details (such as PAN, address, bank and nominee details) and your risk profile answers, used to open
      your account and process transactions. We keep these records for as long as SEBI and AMFI rules require.</li>
  </ul>
  <p>We don't ask for passwords, bank account numbers or card details on the site. Calls with our team are not recorded.</p>
</section>

<section class="space-y-4">
  <h2 ${H2}>3. Why we use it</h2>
  <ul ${UL}>
    <li>To run your account and show your plan, scores and dashboard.</li>
    <li>To respond to you, arrange Compass calls and provide the services you ask for.</li>
    <li>To keep a record of you in our customer system so our team can help you.</li>
    <li>To understand how the site is used, measure our ads, fix problems and improve the Services.</li>
    <li>To send you emails about our tools and services; you can unsubscribe at any time (see section 5).</li>
    <li>To meet legal and regulatory duties, including those of SEBI, AMFI and APMI, and to prevent misuse.</li>
  </ul>
  <p>We don't sell your personal data.</p>
</section>

<section class="space-y-4">
  <h2 ${H2}>4. Cookies, analytics and advertising</h2>
  <p>We use cookies and similar tools from these providers:</p>
  <ul ${UL}>
    <li><strong>Google Tag Manager and Google Analytics</strong>, to understand site usage.</li>
    <li><strong>Google Ads</strong> and the <strong>Meta Pixel</strong>, to measure whether our ads lead to sign-ups and
      bookings and to show our ads to relevant people. We send them events such as "signed up" or "booked a call",
      never your financial details. These tools may use a scrambled (hashed) form of your email or phone number to
      match a visit to their own users.</li>
    <li><strong>Zoho</strong>, for our customer records and site visit tracking.</li>
  </ul>
  <p>You can block or delete cookies in your browser settings. Some parts of the site may not work fully without them.</p>
</section>

<section class="space-y-4">
  <h2 ${H2}>5. Your consent and choices</h2>
  <ul ${UL}>
    <li>By signing in and using the Services, you agree that we can use your data for the purposes in section 3 that
      are needed to provide the Services.</li>
    <li>Every marketing email and newsletter lets you unsubscribe, and you can also write to us to stop them.</li>
    <li>You can withdraw your consent at any time by writing to support@vincawealth.com. Withdrawing it doesn't affect
      what was done before, and we may then be unable to provide some Services.</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>6. Who we share it with</h2>
  <ul ${UL}>
    <li><strong>Service providers</strong> that run parts of the Services for us, under contract: Supabase (database
      and file storage), Netlify (website hosting), Google (sign-in, analytics, advertising), Meta (advertising),
      Zoho (customer records and bookings) and email service providers.</li>
    <li><strong>Fund houses, PMS providers, insurers and KYC agencies</strong>, when you choose to invest or buy a
      product through us, including IFANOW (our transaction platform) and the fund houses' registrars (CAMS,
      KFintech).</li>
    <li><strong>Insurance Samadhan</strong>, only if you ask for help with an insurance claim and agree to share your
      details.</li>
    <li><strong>Regulators, courts and authorities</strong>, when the law requires it.</li>
  </ul>
  <p>
    Some of these providers may store or process data outside India. We use reputable providers and require them to
    protect your data.
  </p>
</section>

<section class="space-y-4">
  <h2 ${H2}>7. How long we keep it</h2>
  <p>
    We keep your data while your account is active and for as long as needed for the purposes above, including any
    period required by law or by regulators. When it is no longer needed, we delete it or make it anonymous.
  </p>
</section>

<section class="space-y-4">
  <h2 ${H2}>8. Your rights</h2>
  <p>Under Indian law, including the Digital Personal Data Protection Act, 2023, you can ask us to:</p>
  <ul ${UL}>
    <li>tell you what personal data we hold about you and how we use it;</li>
    <li>correct, complete or update it;</li>
    <li>delete it, unless we must keep it by law;</li>
    <li>withdraw your consent;</li>
    <li>name another person to use these rights on your behalf if you die or become unable to.</li>
  </ul>
  <p>Write to support@vincawealth.com. We may need to confirm it's you before acting on a request.</p>
</section>

<section class="space-y-4">
  <h2 ${H2}>9. Security</h2>
  <p>
    Data travels between your device and our servers over an encrypted (HTTPS) connection, and access to it is limited
    to people and providers who need it. No system is completely secure, so if you think your account has been misused,
    secure your Google account and contact us straight away. If a data breach affects your data, we will tell you
    and the Data Protection Board of India.
  </p>
</section>

<section class="space-y-4">
  <h2 ${H2}>10. Children</h2>
  <p>The Services are for people aged 18 and over. We don't knowingly collect data from children.</p>
</section>

<section class="space-y-4">
  <h2 ${H2}>11. Grievance Officer</h2>
  <p>For any question or complaint about your personal data, contact our Grievance Officer:</p>
  <ul ${UL}>
    <li>Email: <a href="mailto:support@vincawealth.com">support@vincawealth.com</a></li>
    <li>Phone: +91 73868 09164</li>
    <li>Address: the registered office in section 1</li>
  </ul>
  <p>
    We acknowledge complaints within 24 hours and aim to resolve them within 15 days. If you are not satisfied, you may
    approach the Data Protection Board of India.
  </p>
</section>

<section class="space-y-4">
  <h2 ${H2}>12. Changes to this policy</h2>
  <p>
    We may update this policy. The date below shows the latest version, and important changes will be shown on the site.
  </p>
</section>

<p class="text-sm">Last updated: ${PRIVACY_LAST_UPDATED}</p>
`;
