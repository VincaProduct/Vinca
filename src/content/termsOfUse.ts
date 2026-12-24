/**
 * Terms of Use text, as HTML. Shared by the page and the pages edge function
 * (which puts it in the page's HTML for readers that don't run JavaScript).
 * Must not import anything that uses the "@/" alias.
 *
 * Written in plain English for review by Vinca's lawyer / compliance contact
 * before publishing; keep in step with privacyPolicy.ts.
 */
export const TERMS_LAST_UPDATED = '5 December 2026';

const H2 = 'class="text-2xl font-semibold text-foreground"';
const UL = 'class="list-disc pl-6 space-y-2"';

export const TERMS_OF_USE_HTML = `
<p class="text-lg">
  These Terms of Use apply to everyone who visits vincawealth.com or uses its tools, dashboard and community features
  (together, "the Services"). By using the Services, or by creating an account, you agree to these Terms and to our
  <a href="/privacy-policy">Privacy Policy</a>. If you don't agree, please don't use the Services.
</p>

<section class="space-y-4">
  <h2 ${H2}>1. Who we are</h2>
  <p>
    The Services are run by <strong>Vinca Investments Private Limited</strong> ("Vinca Wealth", "we", "us"),
    CIN U65999KA2022PTC169569, with its registered office at 183/8, Adjacent to Daddy's Elixir Apartment,
    Singenagrahara, Huskur Post, Sarjapura Hobli, Phase II, Electronic City, Bengaluru, Karnataka 560100.
  </p>
  <ul ${UL}>
    <li>AMFI-registered Mutual Fund Distributor (ARN-293401)</li>
    <li>APMI-registered PMS Distributor (APRN09071)</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>2. What we do, and what we don't</h2>
  <ul ${UL}>
    <li>We distribute mutual funds (AMFI ARN-293401) and Portfolio Management Services (APMI APRN09071).</li>
    <li>We are <strong>not</strong> an investment adviser registered with SEBI, and we do not offer financial planning.
      Any suggestions we make are limited to mutual fund schemes (and PMS, as an APMI-registered distributor), based on
      your risk profile. We don't charge you any fee.</li>
    <li>We are paid <strong>commission by the fund houses and product providers</strong> whose products you invest in
      through us. The commission on mutual funds is typically 0.3% to 1.2% a year, and it can differ between
      products, which is a possible conflict of interest. Ask us and we will tell you what we earn on any product.
      We deal only in Regular plans of mutual funds.</li>
    <li>Nothing on the Services is a personal recommendation, an offer, or a solicitation to buy or sell any
      security, fund or product.</li>
    <li>Mutual fund investments are subject to market risks. Read all scheme-related documents carefully.
      Past performance does not guarantee future returns.</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>3. Who can use the Services</h2>
  <ul ${UL}>
    <li>You must be at least 18 years old.</li>
    <li>The Services are meant for residents of India and Non-Resident Indians (NRIs). Some products are not
      available to NRIs living in certain countries (for example, the United States and Canada); we will tell
      you before you invest.</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>4. Your account</h2>
  <ul ${UL}>
    <li>You sign in with your Google account. Keep that account secure; you are responsible for what happens
      through your login.</li>
    <li>Give us accurate details, and keep them up to date.</li>
    <li>We may suspend or close an account that breaks these Terms, misuses the Services, or that we are required
      to close by law. You can ask us to close your account at any time by writing to support@vincawealth.com.</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>5. Calculators and tools</h2>
  <ul ${UL}>
    <li>Our calculators and dashboard tools (for example the Financial Freedom Score, Real Worth and market
      pages) give <strong>estimates</strong> based on the numbers you enter and on stated assumptions, such as
      inflation and expected returns.</li>
    <li>They are not predictions, promises or guarantees of any outcome, and they are not personal advice.
      Real results will differ.</li>
    <li>Check important decisions with a qualified professional, and read the product documents before you invest.</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>6. Articles, emails and other content</h2>
  <ul ${UL}>
    <li>Our blog articles, emails, videos and events are for general information and education only.</li>
    <li>Articles by Vinca Expert Panel members are for education only. They do not recommend any stock, mutual fund
      scheme or other product, and they do not claim or promise returns. The views are the author's own. We check each
      author and each article before publishing.</li>
    <li>Information may change after it is published, and may contain errors. We try to keep it accurate but can't
      guarantee it.</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>7. Compass calls with our team</h2>
  <ul ${UL}>
    <li>A Compass call is a conversation with our team about your goals and how we can help you invest. There is no
      obligation to invest.</li>
    <li>Any investment is made only after KYC and risk profiling, and on the basis of the product's own documents
      (such as the Scheme Information Document), which you should read.</li>
    <li>Your money goes directly from your bank account to the fund house or product provider. We never collect
      investment money into our own account.</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>8. Emails and messages</h2>
  <ul ${UL}>
    <li>We may contact you about your account and the Services you use.</li>
    <li>We may also send you emails about our tools and services. Every such email lets you unsubscribe, and you can
      also write to us to stop them.</li>
    <li>How we handle your information is explained in our <a href="/privacy-policy">Privacy Policy</a>.</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>9. Posting on the Services (Raise, Expert Panel and other features)</h2>
  <p>Some features let you post content, such as questions on Raise or articles as an Expert Panel member. When you post:</p>
  <ul ${UL}>
    <li>Post only content that you have the right to share, and that is true to the best of your knowledge.</li>
    <li>Don't post anything that is unlawful, misleading, defamatory, obscene, hateful or threatening; that infringes
      someone else's copyright, trademark or privacy; that contains viruses or spam; or that impersonates anyone.</li>
    <li>Don't name stocks or mutual fund schemes to buy or sell, promise returns, or promote paid tips, courses or
      unregistered advisers.</li>
    <li>Don't share personal financial details such as account numbers, PAN or passwords in posts.</li>
    <li>You keep ownership of what you post, and you give us a free, non-exclusive licence to show, edit for
      clarity or compliance, and keep it on the Services.</li>
    <li>We review posts and may decline, edit or remove any post, and suspend accounts, without notice.</li>
    <li>Answers from our team on Raise are general education, not a recommendation for you.</li>
    <li>To report a post, write to the Grievance Officer (section 12).</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>10. Our content</h2>
  <p>
    The Services, including our articles, tools, designs, logo and the name "Vinca Wealth", belong to Vinca Investments
    Private Limited or its licensors. You may read and share links to our pages for personal use. Don't copy,
    republish or sell our content, or use our name or logo, without our written permission.
  </p>
</section>

<section class="space-y-4">
  <h2 ${H2}>11. Limits of our responsibility</h2>
  <ul ${UL}>
    <li>The Services are provided "as is". We work to keep them available and accurate, but we don't promise that
      they will always be available, error-free or up to date.</li>
    <li>You are responsible for your own investment decisions. As far as the law allows, we are not liable for any
      loss arising from decisions you make using the Services, from market movements, or from the products of fund
      houses and other providers.</li>
    <li>Links to other websites are for convenience; we are not responsible for their content or practices.</li>
    <li>Nothing in these Terms limits any right you have, or any duty we have, under the rules of SEBI, AMFI, APMI,
      IRDAI or other law.</li>
  </ul>
</section>

<section class="space-y-4">
  <h2 ${H2}>12. Complaints and Grievance Officer</h2>
  <p>
    For any complaint about the Services, content on the Services, or your personal data, contact our
    <strong>Grievance Officer</strong>:
  </p>
  <ul ${UL}>
    <li>Email: <a href="mailto:support@vincawealth.com">support@vincawealth.com</a></li>
    <li>Phone: +91 73868 09164</li>
    <li>Address: Vinca Investments Private Limited, at the registered office in section 1</li>
  </ul>
  <p>We acknowledge complaints within 24 hours and aim to resolve them within 15 days.</p>
  <p>
    For complaints about a mutual fund investment that we can't resolve, you can also contact the fund house, and then
    SEBI through SCORES (<a href="https://scores.sebi.gov.in" target="_blank" rel="noopener">scores.sebi.gov.in</a>) or the
    Online Dispute Resolution portal (<a href="https://smartodr.in" target="_blank" rel="noopener">smartodr.in</a>).
    For PMS, contact the portfolio manager first, then SCORES or SMART ODR.
  </p>
</section>

<section class="space-y-4">
  <h2 ${H2}>13. Changes, governing law and contact</h2>
  <ul ${UL}>
    <li>We may update these Terms. The date below shows the latest version; important changes will be shown on the
      site. Using the Services after a change means you accept the updated Terms.</li>
    <li>These Terms are governed by the laws of India. The courts in Bengaluru, Karnataka have jurisdiction.</li>
    <li>Questions: <a href="mailto:support@vincawealth.com">support@vincawealth.com</a>.</li>
  </ul>
</section>

<p class="text-sm">Last updated: ${TERMS_LAST_UPDATED}</p>
`;
