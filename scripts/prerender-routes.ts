import fs from 'node:fs';
import path from 'node:path';
import { allServices, CATEGORIES_META, getServiceByIdOrSlug } from '../src/data/servicesData.ts';
import { blogPosts, getBlogPostBySlug } from '../src/data/blogData.ts';
import { GLOBAL_FAQS } from '../src/data/faqData.ts';
import { SITE_CONFIG } from '../src/data/siteConfig.ts';
import {
  buildServiceSeoTitle,
  mergeServiceKeywords,
  truncateMetaDescription,
} from '../src/utils/seoUtils.ts';

const SITE_URL = 'https://buymailaccounts.com';
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const TODAY = new Date().toISOString().slice(0, 10);

interface RouteEntry {
  routePath: string; // e.g. '/', '/about', '/service/buy-usa-gmail-accounts'
  title: string;
  description: string;
  keywords: string[];
  ogType: 'website' | 'article' | 'product';
  priority: string;
  changefreq: string;
  schemaJson: object | object[];
  bodyHtml: string;
}

function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(data: object | object[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function renderNavAndFooter(contentHtml: string): string {
  const categoryLinks = CATEGORIES_META.filter((c) => c.id !== 'all')
    .map((c) => `<a href="/category/${escapeHtml(c.id)}">${escapeHtml(c.name)}</a>`)
    .join(' | ');

  return `
    <div data-prerendered="true">
      <header>
        <nav aria-label="Main navigation">
          <a href="/">BuyMailAccounts.com</a> | ${categoryLinks} | <a href="/blog">Blog</a> | <a href="/faq">FAQ</a> | <a href="/about">About</a> | <a href="/contact">Contact</a>
        </nav>
      </header>
      <main>${contentHtml}</main>
      <footer>
        <p>${escapeHtml(SITE_CONFIG.domain)} — ${escapeHtml(SITE_CONFIG.tagline)}</p>
        <p>Telegram: @${escapeHtml(SITE_CONFIG.telegramUsername)} | WhatsApp: ${escapeHtml(SITE_CONFIG.whatsappDisplay)} | Email: ${escapeHtml(SITE_CONFIG.supportEmail)}</p>
        <nav aria-label="Footer navigation">
          <a href="/about">About Us</a> |
          <a href="/contact">Contact Support</a> |
          <a href="/faq">FAQ</a> |
          <a href="/blog">Blog</a> |
          <a href="/refund-policy">Refund &amp; Replacement Policy</a> |
          <a href="/privacy-policy">Privacy Policy</a> |
          <a href="/terms">Terms of Service</a>
        </nav>
      </footer>
    </div>
  `.trim();
}

function buildRoutes(): RouteEntry[] {
  const routes: RouteEntry[] = [];

  const orgNode = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'BuyMailAccounts.com',
    url: SITE_URL,
    description:
      'Trusted provider of verified USA Gmail accounts, developer GitHub accounts, and KYC-verified banking gateways.',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: SITE_CONFIG.supportEmail,
      telephone: SITE_CONFIG.whatsappDisplay,
      availableLanguage: ['English', 'Spanish', 'German', 'Bengali'],
    },
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: 'BuyMailAccounts.com',
    description:
      'Buy Verified USA Gmail, GitHub, Bank & Social Media Accounts with 48H Replacement Warranty',
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  // 1. Homepage
  routes.push({
    routePath: '/',
    title: 'BuyMailAccounts.com | Buy Verified USA Gmail, GitHub & Bank Accounts (2026)',
    description: truncateMetaDescription(
      'Buy 100% verified USA Gmail accounts (PVA & Aged), developer GitHub profiles with commit history, verified PayPal/banking gateways, and Outlook in bulk. Instant delivery with 48-hour warranty.'
    ),
    keywords: [
      'buy gmail accounts',
      'buy usa gmail accounts',
      'buy pva gmail',
      'buy aged gmail',
      'buy github account with commits',
      'buy verified paypal account',
      'buy cash app accounts',
      'buy outlook accounts bulk',
      'buy google voice accounts',
    ],
    ogType: 'website',
    priority: '1.0',
    changefreq: 'daily',
    schemaJson: { '@context': 'https://schema.org', '@graph': [orgNode, websiteNode] },
    bodyHtml: renderNavAndFooter(`
      <h1>Buy Verified USA Gmail, GitHub, Bank &amp; Social Media Accounts</h1>
      <p>Browse ${allServices.length} verified digital account packages with 10-30 minute delivery, crypto checkout, 24/7 live support, and a 48-hour replacement warranty.</p>
      <section>
        <h2>Service Categories</h2>
        <ul>
          ${CATEGORIES_META.filter((c) => c.id !== 'all')
            .map(
              (c) =>
                `<li><a href="/category/${escapeHtml(c.id)}">${escapeHtml(c.name)} (${c.count})</a> — ${escapeHtml(c.description)}</li>`
            )
            .join('\n')}
        </ul>
      </section>
      <section>
        <h2>All Verified Account Services</h2>
        <ul>
          ${allServices
            .map(
              (s) =>
                `<li><a href="/service/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a> — From $${s.startingPrice}. ${escapeHtml(s.shortTagline)}</li>`
            )
            .join('\n')}
        </ul>
      </section>
      <section>
        <h2>Guides &amp; Knowledge Hub</h2>
        <ul>
          ${blogPosts
            .map(
              (p) =>
                `<li><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a> — ${escapeHtml(p.excerpt)}</li>`
            )
            .join('\n')}
        </ul>
      </section>
    `),
  });

  // 2. Category Hubs
  for (const cat of CATEGORIES_META.filter((c) => c.id !== 'all')) {
    const catServices = allServices.filter((s) => s.category === cat.id);
    const catKeywords = Array.from(
      new Set([
        `buy ${cat.id} accounts`,
        cat.name.toLowerCase(),
        `verified ${cat.id} accounts`,
        ...catServices.flatMap((s) => [s.title.toLowerCase(), s.primaryKeyword || '']).filter(Boolean),
        'buymailaccounts',
      ])
    ).slice(0, 20);

    routes.push({
      routePath: `/category/${cat.id}`,
      title: `${cat.name} | Verified Accounts & Fast Delivery | BuyMailAccounts.com`,
      description: truncateMetaDescription(
        `${cat.description}. Browse ${catServices.length} verified packages with 48-hour replacement warranty, instant delivery, and 24/7 support.`
      ),
      keywords: catKeywords,
      ogType: 'website',
      priority: '0.9',
      changefreq: 'daily',
      schemaJson: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: cat.name,
            description: cat.description,
            url: `${SITE_URL}/category/${cat.id}`,
            keywords: catKeywords.join(', '),
          },
          {
            '@type': 'ItemList',
            name: `${cat.name} Packages`,
            numberOfItems: catServices.length,
            itemListElement: catServices.map((s, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: s.title,
              url: `${SITE_URL}/service/${s.slug}`,
            })),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
              {
                '@type': 'ListItem',
                position: 2,
                name: cat.name,
                item: `${SITE_URL}/category/${cat.id}`,
              },
            ],
          },
        ],
      },
      bodyHtml: renderNavAndFooter(`
        <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; ${escapeHtml(cat.name)}</nav>
        <h1>${escapeHtml(cat.name)}</h1>
        <p>${escapeHtml(cat.description)}. Explore ${catServices.length} verified account packages backed by a 48-hour replacement warranty and 24/7 Telegram &amp; WhatsApp support.</p>
        <section>
          <h2>Available ${escapeHtml(cat.name)} Packages</h2>
          ${catServices
            .map(
              (s) => `
              <article>
                <h3><a href="/service/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a> — From $${s.startingPrice}</h3>
                <p>${escapeHtml(s.shortTagline)}</p>
                <p>${escapeHtml(s.seoDescription)}</p>
                <ul>${s.features.slice(0, 4).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
              </article>`
            )
            .join('\n')}
        </section>
        <section>
          <h2>Related Guides</h2>
          <ul>
            ${blogPosts
              .map(
                (p) =>
                  `<li><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></li>`
              )
              .join('\n')}
          </ul>
        </section>
      `),
    });
  }

  // 3. Individual Service Pages (FULL keyword-rich article content prerendered!)
  for (const service of allServices) {
    const mergedKeywords = mergeServiceKeywords(service);
    const seoTitle = buildServiceSeoTitle(service);
    const seoDescription = truncateMetaDescription(service.seoDescription);

    const related = service.relatedServiceIds
      .map((id) => getServiceByIdOrSlug(id))
      .filter((s): s is NonNullable<typeof s> => !!s);

    const schemaJson = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: service.title,
          description: seoDescription,
          category: service.categoryName,
          keywords: mergedKeywords.join(', '),
          brand: { '@type': 'Brand', name: 'BuyMailAccounts.com' },
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'USD',
            lowPrice: service.startingPrice,
            highPrice: Math.max(...service.pricingTiers.map((t) => t.price)),
            offerCount: service.pricingTiers.length,
            availability: 'https://schema.org/InStock',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: service.rating,
            reviewCount: service.reviewsCount,
            bestRating: '5',
            worstRating: '1',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: service.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            {
              '@type': 'ListItem',
              position: 2,
              name: service.categoryName,
              item: `${SITE_URL}/category/${service.category}`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: service.title,
              item: `${SITE_URL}/service/${service.slug}`,
            },
          ],
        },
      ],
    };

    const comparisonHtml =
      service.longContent.comparisonPoints && service.longContent.comparisonPoints.length > 0
        ? `
          <section>
            <h2>${escapeHtml(service.title)}: BuyMailAccounts vs Low-Quality Bot Accounts</h2>
            <table>
              <thead>
                <tr><th>Feature</th><th>BuyMailAccounts.com</th><th>Cheap Bot Accounts</th></tr>
              </thead>
              <tbody>
                ${service.longContent.comparisonPoints
                  .map(
                    (row) =>
                      `<tr><td>${escapeHtml(row.label)}</td><td>${escapeHtml(row.ourService)}</td><td>${escapeHtml(row.cheapBots)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </section>`
        : '';

    const technicalHtml =
      service.longContent.technicalDetails && service.longContent.technicalDetails.length > 0
        ? `
          <section>
            <h2>Technical Specifications &amp; Infrastructure Details</h2>
            ${service.longContent.technicalDetails
              .map(
                (td) =>
                  `<div><h3>${escapeHtml(td.heading)}</h3><p>${escapeHtml(td.content)}</p></div>`
              )
              .join('')}
          </section>`
        : '';

    const externalHtml =
      service.externalLinks && service.externalLinks.length > 0
        ? `
          <section>
            <h2>Authoritative References &amp; Documentation</h2>
            <ul>
              ${service.externalLinks
                .map(
                  (ext) =>
                    `<li><a href="${escapeHtml(ext.url)}" rel="noopener noreferrer">${escapeHtml(ext.title)} (${escapeHtml(ext.authority)})</a> — ${escapeHtml(ext.reason)}</li>`
                )
                .join('')}
            </ul>
          </section>`
        : '';

    routes.push({
      routePath: `/service/${service.slug}`,
      title: seoTitle,
      description: seoDescription,
      keywords: mergedKeywords,
      ogType: 'product',
      priority: '0.95',
      changefreq: 'weekly',
      schemaJson,
      bodyHtml: renderNavAndFooter(`
        <nav aria-label="Breadcrumb">
          <a href="/">Home</a> &gt;
          <a href="/category/${escapeHtml(service.category)}">${escapeHtml(service.categoryName)}</a> &gt;
          ${escapeHtml(service.title)}
        </nav>
        <article>
          <h1>${escapeHtml(service.title)}</h1>
          <p>${escapeHtml(service.shortTagline)}</p>
          <p>${escapeHtml(service.seoDescription)}</p>
          <p><strong>Delivery:</strong> ${escapeHtml(service.deliveryTime)} | <strong>Starting Price:</strong> $${service.startingPrice} | <strong>Warranty:</strong> ${escapeHtml(SITE_CONFIG.guaranteeHours)}</p>

          <section>
            <h2>Key Features &amp; Verification Standards</h2>
            <ul>${service.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
          </section>

          <section>
            <h2>Pricing Packages for ${escapeHtml(service.title)}</h2>
            <table>
              <thead>
                <tr><th>Package</th><th>Quantity</th><th>Price (USD)</th><th>Unit Price</th></tr>
              </thead>
              <tbody>
                ${service.pricingTiers
                  .map(
                    (t) =>
                      `<tr><td>${escapeHtml(t.name)}</td><td>${escapeHtml(String(t.quantity))}</td><td>$${t.price}</td><td>${escapeHtml(t.unitPrice || '-')}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </section>

          <section>
            <h2>Detailed Overview</h2>
            <p>${escapeHtml(service.longContent.overview)}</p>
          </section>

          <section>
            <h2>Why Choose ${escapeHtml(service.title)}</h2>
            <ul>${service.longContent.whyBuy.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul>
          </section>

          <section>
            <h2>Use Cases &amp; Ideal Buyers</h2>
            <ul>${service.longContent.useCases.map((u) => `<li>${escapeHtml(u)}</li>`).join('')}</ul>
          </section>

          ${technicalHtml}
          ${comparisonHtml}

          <section>
            <h2>Step-by-Step Setup Guide</h2>
            <ol>${service.longContent.setupGuide.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
          </section>

          <section>
            <h2>Anti-Ban &amp; Account Security Tips</h2>
            <ul>${service.longContent.securityTips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}</ul>
          </section>

          ${externalHtml}

          <section>
            <h2>Frequently Asked Questions About ${escapeHtml(service.title)}</h2>
            ${service.faqs
              .map(
                (faq) =>
                  `<div><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></div>`
              )
              .join('')}
          </section>

          <p>${escapeHtml(service.longContent.summary)}</p>

          ${
            related.length > 0
              ? `<section><h2>Related Verified Services</h2><ul>${related
                  .map(
                    (r) =>
                      `<li><a href="/service/${escapeHtml(r.slug)}">${escapeHtml(r.title)}</a> — From $${r.startingPrice}</li>`
                  )
                  .join('')}</ul></section>`
              : ''
          }
        </article>
      `),
    });
  }

  // 4. Core Informational & Legal Pages (Rich keyword-relevant semantic HTML)
  routes.push({
    routePath: '/about',
    title: 'About Us | BuyMailAccounts.com - Verified Email, GitHub & Bank Accounts Provider',
    description: truncateMetaDescription(
      'Learn about BuyMailAccounts.com: the trusted provider of aged USA Gmails, developer GitHub accounts, and KYC-verified banking credentials with 48-hour warranty.'
    ),
    keywords: [
      'about buymailaccounts',
      'trusted gmail provider',
      'verified github seller',
      'pva accounts company',
      'digital marketing infrastructure',
    ],
    ogType: 'website',
    priority: '0.8',
    changefreq: 'monthly',
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About BuyMailAccounts.com - Enterprise Digital Asset Infrastructure',
      description:
        'Learn about BuyMailAccounts.com, our manual account verification protocols, real SIM PVA networks, and commitment to deliverability and security.',
      url: `${SITE_URL}/about`,
      mainEntity: orgNode,
    },
    bodyHtml: renderNavAndFooter(`
      <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; About Us</nav>
      <h1>About BuyMailAccounts.com</h1>
      <p>BuyMailAccounts.com provides verified USA Gmail accounts, aged developer GitHub profiles, KYC-verified banking and crypto gateways, and social media accounts with fast delivery and a 48-hour replacement guarantee.</p>
      <section>
        <h2>Our Verification Standards</h2>
        <ul>
          <li>Real physical telecom SIM card verification (PVA) instead of disposable VoIP numbers.</li>
          <li>Clean residential IP registration environments for stronger deliverability and login stability.</li>
          <li>Manual quality assurance checks prior to delivery across all ${allServices.length} service categories.</li>
          <li>24/7 customer support via Telegram (@${escapeHtml(SITE_CONFIG.telegramUsername)}) and WhatsApp (${escapeHtml(SITE_CONFIG.whatsappDisplay)}).</li>
        </ul>
      </section>
      <section>
        <h2>Explore Our Service Categories</h2>
        <ul>
          ${CATEGORIES_META.filter((c) => c.id !== 'all')
            .map(
              (c) =>
                `<li><a href="/category/${escapeHtml(c.id)}">${escapeHtml(c.name)}</a> — ${escapeHtml(c.description)}</li>`
            )
            .join('\n')}
        </ul>
      </section>
    `),
  });

  routes.push({
    routePath: '/contact',
    title: 'Contact Us & 24/7 Support Desk | BuyMailAccounts.com',
    description: truncateMetaDescription(
      `Need assistance, custom bulk quote, or replacement warranty support? Contact BuyMailAccounts.com 24/7 via Telegram @${SITE_CONFIG.telegramUsername} or WhatsApp ${SITE_CONFIG.whatsappDisplay}.`
    ),
    keywords: [
      'contact buymailaccounts',
      'buymailaccounts telegram',
      'buymailaccounts whatsapp',
      'customer support email accounts',
      'custom bulk order accounts',
    ],
    ogType: 'website',
    priority: '0.8',
    changefreq: 'monthly',
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'Contact Customer Support | BuyMailAccounts.com',
      description:
        'Get in touch with BuyMailAccounts.com 24/7 customer support via Telegram, WhatsApp, or email for instant orders and replacement requests.',
      url: `${SITE_URL}/contact`,
      mainEntity: orgNode,
    },
    bodyHtml: renderNavAndFooter(`
      <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; Contact Support</nav>
      <h1>Contact BuyMailAccounts.com 24/7 Support Desk</h1>
      <p>Reach out for bulk quotes, test samples, order verification, or 48-hour replacement warranty support through your preferred channel.</p>
      <section>
        <h2>Official Support Channels</h2>
        <ul>
          <li><strong>Telegram:</strong> <a href="${escapeHtml(SITE_CONFIG.telegramLink)}" rel="noopener noreferrer">@${escapeHtml(SITE_CONFIG.telegramUsername)}</a></li>
          <li><strong>WhatsApp:</strong> <a href="${escapeHtml(SITE_CONFIG.whatsappLink)}" rel="noopener noreferrer">${escapeHtml(SITE_CONFIG.whatsappDisplay)}</a></li>
          <li><strong>Email:</strong> <a href="mailto:${escapeHtml(SITE_CONFIG.supportEmail)}">${escapeHtml(SITE_CONFIG.supportEmail)}</a></li>
          <li><strong>Hours:</strong> ${escapeHtml(SITE_CONFIG.workingHours)}</li>
        </ul>
      </section>
      <p>Looking for quick answers? Visit our <a href="/faq">Frequently Asked Questions</a> or review our <a href="/refund-policy">48-Hour Replacement Policy</a>.</p>
    `),
  });

  routes.push({
    routePath: '/faq',
    title: 'Frequently Asked Questions (FAQ) | BuyMailAccounts.com',
    description: truncateMetaDescription(
      'Find answers to all your questions about buying USA Gmails, developer GitHub accounts, verified PayPal/banking accounts, delivery speed, and 48-hour warranty.'
    ),
    keywords: [
      'buymailaccounts faq',
      'email accounts delivery speed',
      '48 hour replacement warranty',
      'crypto payment email accounts',
      'antidetect browser gmail proxies',
    ],
    ogType: 'website',
    priority: '0.8',
    changefreq: 'weekly',
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: GLOBAL_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
    bodyHtml: renderNavAndFooter(`
      <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; FAQ</nav>
      <h1>Frequently Asked Questions</h1>
      <p>Answers regarding USA Gmail, GitHub, verified banking accounts, crypto checkout, delivery times (10–30 minutes), proxies, and our 48-hour replacement guarantee.</p>
      <section>
        ${GLOBAL_FAQS.map(
          (faq) =>
            `<div><h2>${escapeHtml(faq.question)}</h2><p>${escapeHtml(faq.answer)}</p></div>`
        ).join('\n')}
      </section>
      <p>Still have questions? <a href="/contact">Contact our 24/7 support desk</a>.</p>
    `),
  });

  routes.push({
    routePath: '/privacy-policy',
    title: 'Privacy Policy | BuyMailAccounts.com Data Security & GDPR Compliance',
    description: truncateMetaDescription(
      'Review the BuyMailAccounts.com privacy policy. Learn how we handle customer data, zero-logging crypto transactions, and user privacy protection.'
    ),
    keywords: ['privacy policy', 'buymailaccounts privacy', 'data protection', 'gdpr compliance'],
    ogType: 'website',
    priority: '0.5',
    changefreq: 'monthly',
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Privacy Policy | BuyMailAccounts.com',
      url: `${SITE_URL}/privacy-policy`,
    },
    bodyHtml: renderNavAndFooter(`
      <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; Privacy Policy</nav>
      <h1>Privacy Policy &amp; Data Protection</h1>
      <section>
        <h2>Information Collection &amp; Zero-Logging Principle</h2>
        <p>We adhere to minimal data retention standards. Cryptocurrency checkout requires no personal banking credentials. Contact handles provided during Telegram or WhatsApp fulfillment are used solely to deliver orders and honor the 48-hour replacement warranty.</p>
      </section>
      <section>
        <h2>Third-Party Non-Disclosure &amp; Local Storage</h2>
        <p>BuyMailAccounts.com never sells, rents, or trades customer contact records with third-party brokers. Local browser storage is used only to preserve active shopping cart contents and filter preferences.</p>
      </section>
      <section>
        <h2>Contact Privacy Support</h2>
        <p>For data deletion requests or privacy questions, email <a href="mailto:${escapeHtml(SITE_CONFIG.supportEmail)}">${escapeHtml(SITE_CONFIG.supportEmail)}</a>.</p>
      </section>
    `),
  });

  routes.push({
    routePath: '/terms',
    title: 'Terms of Service | BuyMailAccounts.com User Agreement',
    description: truncateMetaDescription(
      'Read the official Terms of Service for BuyMailAccounts.com. Understand buyer obligations, acceptable use guidelines, delivery timelines, and liability limitations.'
    ),
    keywords: ['terms of service', 'buymailaccounts terms', 'acceptable use policy'],
    ogType: 'website',
    priority: '0.5',
    changefreq: 'monthly',
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Terms of Service | BuyMailAccounts.com',
      url: `${SITE_URL}/terms`,
    },
    bodyHtml: renderNavAndFooter(`
      <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; Terms of Service</nav>
      <h1>Terms of Service &amp; Acceptable Use Policy</h1>
      <section>
        <h2>Nature of Digital Goods Delivered</h2>
        <p>BuyMailAccounts.com delivers phone-verified (PVA) and aged digital account infrastructure for legitimate marketing, development, CI/CD, and business workflows with full administrative credential handover.</p>
      </section>
      <section>
        <h2>Acceptable Use &amp; Delivery Timelines</h2>
        <p>Customers agree not to use delivered assets for illegal activities, malware, or phishing. Standard orders deliver within 10 to 30 minutes of payment confirmation; large bulk orders may take 2 to 4 hours for verification.</p>
      </section>
      <section>
        <h2>Limitation of Liability</h2>
        <p>All orders include a 48-hour initial login warranty. After successful handover, BuyMailAccounts.com is not liable for suspensions resulting from non-compliant automation or improper proxy setup.</p>
      </section>
    `),
  });

  routes.push({
    routePath: '/refund-policy',
    title: '48-Hour Replacement Guarantee & Refund Policy | BuyMailAccounts.com',
    description: truncateMetaDescription(
      'Comprehensive 48-Hour Replacement Guarantee policy at BuyMailAccounts.com. Fast replacement for invalid credentials or login discrepancies.'
    ),
    keywords: ['refund policy', '48 hour replacement warranty', 'buymailaccounts guarantee'],
    ogType: 'website',
    priority: '0.6',
    changefreq: 'monthly',
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: '48-Hour Replacement & Refund Policy | BuyMailAccounts.com',
      url: `${SITE_URL}/refund-policy`,
    },
    bodyHtml: renderNavAndFooter(`
      <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; Refund &amp; Replacement Policy</nav>
      <h1>48-Hour Replacement &amp; Refund Policy</h1>
      <section>
        <h2>Eligible Replacement Scenarios</h2>
        <p>Every account purchased on BuyMailAccounts.com is protected by a 48-hour replacement guarantee covering invalid usernames or passwords upon delivery, pre-existing login locks, or missing advertised features.</p>
      </section>
      <section>
        <h2>How to Claim a Replacement</h2>
        <p>Contact our 24/7 support desk on Telegram (@${escapeHtml(SITE_CONFIG.telegramUsername)}) or WhatsApp (${escapeHtml(SITE_CONFIG.whatsappDisplay)}) with your order details within 48 hours of delivery for rapid replacement.</p>
      </section>
    `),
  });

  // 5. Blog Index & Individual Blog Articles
  routes.push({
    routePath: '/blog',
    title: 'Knowledge Hub & Deliverability Blog | BuyMailAccounts.com',
    description: truncateMetaDescription(
      'Comprehensive guides, tutorials, and best practices on warming up aged Gmail accounts, anti-detect browser setup, residential proxies, and GitHub commit history.'
    ),
    keywords: [
      'email deliverability blog',
      'aged gmail warmup guide',
      'antidetect browser tutorial',
      'pva accounts guide',
      'github developer accounts',
    ],
    ogType: 'website',
    priority: '0.85',
    changefreq: 'weekly',
    schemaJson: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'BuyMailAccounts.com Digital Deliverability & Account Security Blog',
      description:
        'Expert tutorials and guides on email warmup, antidetect browsers, developer GitHub workflows, and PVA infrastructure.',
      url: `${SITE_URL}/blog`,
      blogPost: blogPosts.map((p) => ({
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.metaDescription,
        datePublished: p.publishedDate,
        url: `${SITE_URL}/blog/${p.slug}`,
      })),
    },
    bodyHtml: renderNavAndFooter(`
      <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; Blog</nav>
      <h1>Knowledge Hub &amp; Deliverability Blog</h1>
      <p>Technical guides covering email warm-up schedules, PVA verification standards, anti-detect browser isolation, residential proxies, and aged GitHub developer infrastructure.</p>
      <section>
        ${blogPosts
          .map(
            (p) => `
            <article>
              <h2><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></h2>
              <p>${escapeHtml(p.excerpt)}</p>
              <p><em>Category: ${escapeHtml(p.category)} | ${escapeHtml(p.readTime)}</em></p>
            </article>`
          )
          .join('\n')}
      </section>
    `),
  });

  for (const post of blogPosts) {
    const relatedServices = post.relatedServiceIds
      .map((id) => getServiceByIdOrSlug(id))
      .filter((s): s is NonNullable<typeof s> => !!s);
    const relatedPosts = post.relatedBlogSlugs
      .map((slug) => getBlogPostBySlug(slug))
      .filter((p): p is NonNullable<typeof p> => !!p);

    const postKeywords = Array.from(
      new Set([post.primaryKeyword, ...post.secondaryKeywords])
    );

    routes.push({
      routePath: `/blog/${post.slug}`,
      title: `${post.seoTitle} | BuyMailAccounts.com`,
      description: truncateMetaDescription(post.metaDescription),
      keywords: postKeywords,
      ogType: 'article',
      priority: '0.8',
      changefreq: 'monthly',
      schemaJson: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: truncateMetaDescription(post.metaDescription),
          keywords: postKeywords.join(', '),
          datePublished: post.publishedDate,
          author: { '@type': 'Organization', name: post.author },
          publisher: orgNode,
          mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/blog/${post.slug}` },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: post.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
            {
              '@type': 'ListItem',
              position: 3,
              name: post.title,
              item: `${SITE_URL}/blog/${post.slug}`,
            },
          ],
        },
      ],
      bodyHtml: renderNavAndFooter(`
        <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; <a href="/blog">Blog</a> &gt; ${escapeHtml(post.title)}</nav>
        <article>
          <h1>${escapeHtml(post.title)}</h1>
          <p><em>Published: ${escapeHtml(post.publishedDate)} | By ${escapeHtml(post.author)} | ${escapeHtml(post.readTime)}</em></p>
          <p>${escapeHtml(post.content.introduction)}</p>
          ${post.content.sections
            .map(
              (sec) => `
              <section>
                <h2>${escapeHtml(sec.heading)}</h2>
                <p>${escapeHtml(sec.body)}</p>
                ${
                  sec.subsections
                    ? sec.subsections
                        .map(
                          (sub) =>
                            `<h3>${escapeHtml(sub.title)}</h3><p>${escapeHtml(sub.text)}</p>`
                        )
                        .join('')
                    : ''
                }
              </section>`
            )
            .join('')}
          <p>${escapeHtml(post.content.conclusion)}</p>
          <section>
            <h2>FAQs</h2>
            ${post.faqs
              .map(
                (f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`
              )
              .join('')}
          </section>
          ${
            relatedServices.length > 0
              ? `<section><h2>Related Services</h2><ul>${relatedServices
                  .map(
                    (s) =>
                      `<li><a href="/service/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a> — From $${s.startingPrice}</li>`
                  )
                  .join('')}</ul></section>`
              : ''
          }
          ${
            relatedPosts.length > 0
              ? `<section><h2>Related Articles</h2><ul>${relatedPosts
                  .map(
                    (rp) =>
                      `<li><a href="/blog/${escapeHtml(rp.slug)}">${escapeHtml(rp.title)}</a></li>`
                  )
                  .join('')}</ul></section>`
              : ''
          }
        </article>
      `),
    });
  }

  return routes;
}

function injectRouteIntoTemplate(template: string, route: RouteEntry): string {
  const canonicalUrl = route.routePath === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.routePath}`;
  const titleEsc = escapeHtml(route.title);
  const descEsc = escapeHtml(route.description);
  const keywordsEsc = escapeHtml(route.keywords.join(', '));
  const canonicalEsc = escapeHtml(canonicalUrl);

  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${titleEsc}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${descEsc}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="keywords" content="${keywordsEsc}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${canonicalEsc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${route.ogType}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${canonicalEsc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${titleEsc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${descEsc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${titleEsc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${descEsc}" />`
  );

  // Replace or inject JSON-LD schema with the same id used by SeoHead.tsx so React manages updates cleanly
  html = html.replace(
    /\s*<script\s+id="dynamic-jsonld-schema"[^>]*>[\s\S]*?<\/script>/gi,
    ''
  );
  const schemaTag = `    <script id="dynamic-jsonld-schema" type="application/ld+json">${safeJsonLd(route.schemaJson)}</script>\n  </head>`;
  html = html.replace(/<\/head>/i, schemaTag);

  // Inject pre-rendered crawlable semantic HTML inside <div id="root">
  html = html.replace(/<div id="root"><\/div>/i, `<div id="root">${route.bodyHtml}</div>`);

  return html;
}

function buildSitemapXml(routes: RouteEntry[]): string {
  const urlNodes = routes
    .map((r) => {
      const loc = r.routePath === '/' ? `${SITE_URL}/` : `${SITE_URL}${r.routePath}`;
      return [
        '  <url>',
        `    <loc>${escapeHtml(loc)}</loc>`,
        `    <lastmod>${TODAY}</lastmod>`,
        `    <changefreq>${r.changefreq}</changefreq>`,
        `    <priority>${r.priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes}\n</urlset>\n`;
}

function main() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const template = fs.readFileSync(indexHtmlPath, 'utf-8');
  const routes = buildRoutes();

  for (const route of routes) {
    const html = injectRouteIntoTemplate(template, route);

    if (route.routePath === '/') {
      fs.writeFileSync(indexHtmlPath, html, 'utf-8');
      continue;
    }

    const cleanRel = route.routePath.replace(/^\/+/, '');

    // Write dist/<route>/index.html (serves /route/ with HTTP 200 OK)
    const dirTarget = path.join(DIST_DIR, cleanRel);
    fs.mkdirSync(dirTarget, { recursive: true });
    fs.writeFileSync(path.join(dirTarget, 'index.html'), html, 'utf-8');

    // Write dist/<route>.html (serves /route directly on GitHub Pages with HTTP 200 OK — zero 301, zero 404!)
    const fileTarget = path.join(DIST_DIR, `${cleanRel}.html`);
    fs.mkdirSync(path.dirname(fileTarget), { recursive: true });
    fs.writeFileSync(fileTarget, html, 'utf-8');
  }

  // Write synchronized sitemap.xml to both dist/ and public/
  const sitemapXml = buildSitemapXml(routes);
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

  // Ensure CNAME and .nojekyll exist in dist/
  fs.writeFileSync(path.join(DIST_DIR, 'CNAME'), 'buymailaccounts.com\n', 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf-8');

  console.log(`Prerendered ${routes.length} full SEO static routes and synced sitemap.xml.`);
}

main();
