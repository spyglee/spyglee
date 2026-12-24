import { useEffect } from 'react';
import { ChartColumn, FileDown, LayoutDashboard, LockKeyhole, ScanLine, TrendingUp } from 'lucide-react';
import { Nav } from '../components/Nav';
import { Footer } from '../components/Footer';
import { useLanguage, useT } from '../i18n.jsx';
import { legal } from '../legal.js';
import './LedgerPage.css';

// No country in the App Store link, so each visitor gets their own country's store.
const APP_STORE_URL = 'https://apps.apple.com/app/id6841939056';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=work.spyglee.ledger';

// The free limits and Pro contents below are new in Ledger 1.1.
// Set to true once 1.1 is live on the App Store.
const SHOW_PLANS = false;

const screens = [
  { src: '/ledger/prices.webp', id: 'prices' },
  { src: '/ledger/receipt.webp', id: 'receipt' },
  { src: '/ledger/month.webp', id: 'home' },
  { src: '/ledger/budgets.webp', id: 'budgets' },
];

const reasons = [
  { id: 'privacy', icon: LockKeyhole },
  { id: 'design', icon: LayoutDashboard },
  { id: 'stats', icon: ChartColumn },
  { id: 'inflation', icon: TrendingUp },
  { id: 'scanner', icon: ScanLine },
  { id: 'copy', icon: FileDown },
];
const features = ['month', 'accounts', 'receipts', 'budgets', 'prices', 'privacy'];

function StoreButton({ note }) {
  const t = useT();
  return (
    <>
      <div className="ledger-stores">
        <a className="store-link" href={APP_STORE_URL} target="_blank" rel="noreferrer">
          <img src="/app-store.svg" alt={t('ledger.store.apple')} />
        </a>
        {/* <a disabled className="store-link store-link-play" href={PLAY_STORE_URL} target="_blank" rel="noreferrer">
          <img src="/google-play.png" alt={t('ledger.store.google')} />
        </a>
        <a>Coming soon</a> */}
      </div>
      {note ? <p className="ledger-note">{t('ledger.storeNote')}</p> : null}
    </>
  );
}

function Plans() {
  const t = useT();
  return (
    <section className="section ledger-plans" aria-labelledby="ledger-plans-heading">
      <div className="section-heading">
        <h2 id="ledger-plans-heading">{t('ledger.plans.title')}</h2>
      </div>
      <div className="ledger-feature-grid">
        {['free', 'pro'].map((plan) => (
          <article className="ledger-feature" key={plan}>
            <h3>{t(`ledger.plans.${plan}.title`)}</h3>
            <p>{t(`ledger.plans.${plan}.text`)}</p>
            {plan === 'pro' ? <p className="ledger-price">{t('ledger.plans.pro.price')}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export function LedgerPage() {
  const t = useT();
  const { language } = useLanguage();
  const legalText = legal[language] ?? legal.en;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = t('ledger.metaTitle');
    const description = document.querySelector('meta[name="description"]');
    const previousDescription = description?.getAttribute('content');
    description?.setAttribute('content', t('ledger.metaDescription'));
    return () => {
      document.title = previousTitle;
      if (previousDescription != null) description?.setAttribute('content', previousDescription);
    };
  }, [t]);

  return (
    <main>
      <Nav home={false} />
      <header className="ledger-hero">
        <div className="ledger-app">
          <img src="/ledger/icon.webp" width="480" height="480" alt="" />
          <span>Ledger</span>
        </div>
        <h1>{t('ledger.heroTitle')}</h1>
        <p className="ledger-lead">{t('ledger.lead')}</p>
        <StoreButton note />
      </header>

      <section className="section ledger-gallery" aria-labelledby="ledger-screens-heading">
        <div className="section-heading">
          <p className="eyebrow">{t('ledger.screensEyebrow')}</p>
          <h2 id="ledger-screens-heading">{t('ledger.screensTitle')}</h2>
        </div>
        <div className="ledger-shots">
          {screens.map((screen) => (
            <figure className="ledger-shot" key={screen.src}>
              <div className="ledger-phone">
                <img src={screen.src} width="660" height="1363" alt={t(`ledger.screen.${screen.id}Alt`)} />
              </div>
              <figcaption>{t(`ledger.screen.${screen.id}`)}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="section ledger-why" aria-labelledby="ledger-why-heading">
        <div className="section-heading reveal">
          <p className="eyebrow">{t('ledger.why.eyebrow')}</p>
          <h2 id="ledger-why-heading">{t('ledger.why.title')}</h2>
        </div>
        <div className="ledger-why-grid">
          {reasons.map((reason) => {
            const Icon = reason.icon;
            return (
              <article className="ledger-why-card" key={reason.id}>
                <div className="card-heading">
                  <Icon size={24} />
                  <h3>{t(`ledger.why.${reason.id}.title`)}</h3>
                </div>
                <p>{t(`ledger.why.${reason.id}.text`)}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section ledger-features" aria-labelledby="ledger-features-heading">
        <div className="section-heading">
          <p className="eyebrow">{t('ledger.featuresEyebrow')}</p>
          <h2 id="ledger-features-heading">{t('ledger.featuresTitle')}</h2>
        </div>
        <div className="ledger-feature-grid">
          {features.map((feature) => (
            <article className="ledger-feature reveal" key={feature}>
              <h3>{t(`ledger.feature.${feature}.title`)}</h3>
              <p>{t(`ledger.feature.${feature}.text`)}</p>
            </article>
          ))}
        </div>
      </section>
      {SHOW_PLANS ? <Plans /> : null}
      <div className="ledger-end">
        <StoreButton />
      </div>
      <nav className="ledger-legal">
        <a href="/ledger/privacy">{legalText.privacy.title}</a>
        <a href="/ledger/terms">{legalText.terms.title}</a>
      </nav>
      <Footer home={false} />
    </main>
  );
}
