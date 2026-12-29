export interface FaqItem {
  id: string;
  category: 'general' | 'delivery' | 'warranty' | 'payments' | 'proxies';
  categoryLabel: string;
  question: string;
  answer: string;
}

export const GLOBAL_FAQS: FaqItem[] = [
  {
    id: 'f1',
    category: 'general',
    categoryLabel: 'General & Services',
    question: 'What types of accounts do you offer at BuyMailAccounts.com?',
    answer: 'We provide 34 verified digital account services across four main categories: 1) USA PVA & Aged Gmail Accounts (Google Ads, Cold Email, Reviews); 2) GitHub Accounts (New, Aged, Active, Followers, Developer, Commit History, Old); 3) Bank & Crypto Accounts (Verified PayPal, Cash App BTC, Chase, Relay Bank, Kraken, RedotPay); 4) Other & Social Media Accounts (Outlook, Hotmail, Google Voice, TextNow, Edu Mail, Talkatone, TextPlus, Facebook, Instagram, Twitter/X, LinkedIn, Yelp, Trustpilot, WhatsApp, Telegram).'
  },
  {
    id: 'f2',
    category: 'general',
    categoryLabel: 'General & Services',
    question: 'Are your accounts created using bots or real physical devices?',
    answer: 'All our premium accounts are handcrafted using real physical cellular SIM cards (T-Mobile, AT&T, Verizon) and authentic consumer residential ISP connections. We never use cheap datacenter proxies or recycled VoIP numbers, guaranteeing maximum longevity and stable login reliability.'
  },
  {
    id: 'f3',
    category: 'delivery',
    categoryLabel: 'Delivery & Formats',
    question: 'How fast will I receive my order after payment?',
    answer: 'Our average delivery speed is 10 to 30 minutes. Once your crypto or direct transaction is confirmed, our automated and manual dispatch team transmits the credentials directly via your preferred channel (Instant on-screen / Telegram / WhatsApp / Email).'
  },
  {
    id: 'f4',
    category: 'delivery',
    categoryLabel: 'Delivery & Formats',
    question: 'What format are the credentials delivered in?',
    answer: 'Accounts are delivered in standardized, copy-paste and CSV ready formats: "Email : Password : RecoveryEmail" (and where applicable, 2FA backup codes, phone numbers, or account tokens). For bank/PayPal accounts, full verification documentation packs and details are included.'
  },
  {
    id: 'f5',
    category: 'warranty',
    categoryLabel: 'Security & Warranty',
    question: 'What is your 48-Hour Replacement Guarantee policy?',
    answer: 'Every purchase includes an unconditional 48-hour warranty. If any credential fails login, exhibits unexpected password errors, or requires impossible phone verification during your initial setup, our Telegram and WhatsApp support staff will provide an immediate replacement with zero hassle.'
  },
  {
    id: 'f6',
    category: 'warranty',
    categoryLabel: 'Security & Warranty',
    question: 'Can I change the password, recovery email, and 2FA after receiving the accounts?',
    answer: 'Yes! You receive 100% full administrative ownership of both the service account and the associated recovery email. We recommend updating recovery passwords and enabling 2FA after your initial login inspection.'
  },
  {
    id: 'f7',
    category: 'payments',
    categoryLabel: 'Payment Methods & Crypto',
    question: 'Which payment methods do you accept?',
    answer: 'We accept Bitcoin (BTC), Litecoin (LTC), Ethereum (ETH), USDT (TRC-20, ERC-20, BEP-20), Solana (SOL), and major cryptocurrencies for instant checkout. We also accommodate direct peer-to-peer payments and bank transfers via our Telegram and WhatsApp support desk.'
  },
  {
    id: 'f8',
    category: 'payments',
    categoryLabel: 'Payment Methods & Crypto',
    question: 'Is crypto payment safe and anonymous?',
    answer: 'Yes. Crypto checkout requires zero invasive personal data, offers near-instant blockchain confirmation, and features the lowest network transaction fees.'
  },
  {
    id: 'f9',
    category: 'proxies',
    categoryLabel: 'Proxies & Anti-Detect Browsers',
    question: 'Do I need to use proxies and anti-detect browsers when logging into accounts?',
    answer: 'For long-term account health and multi-account scaling, we strongly advise using anti-detect browsers like AdsPower, Dolphin{anty}, or Multilogin paired with clean static residential proxies matching the geographic origin of the account (e.g. US residential IP for USA Gmail accounts).'
  },
  {
    id: 'f10',
    category: 'proxies',
    categoryLabel: 'Proxies & Anti-Detect Browsers',
    question: 'How many accounts can I safely use per proxy IP?',
    answer: 'For high-tier banking and primary email assets, we recommend 1 dedicated static residential IP per account. For secondary outreach and social accounts, you can safely host up to 2-3 accounts per residential IP.'
  }
];
