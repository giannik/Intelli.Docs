import React from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import styles from './index.module.css';

const MODULES = [
  {
    title: 'Κονσόλα λογιστικού γραφείου',
    text: 'Το πελατολόγιο του γραφείου με myDATA, προθεσμίες και δηλώσεις ΦΠΑ, αποτελέσματα χρήσης, άδειες ασθενείας από τον e-ΕΦΚΑ, ΓΕΜΗ και πύλη πελατών.',
    links: [
      {label: 'Οδηγός χρήσης', to: '/accountants/user-guide'},
      {label: 'Τεχνικός οδηγός', to: '/accountants/technical-guide'},
    ],
  },
  {
    title: 'Εργασίες πεδίου',
    text: 'Από το τηλεφώνημα ως την πληρωμή: κράτηση έργου, πίνακας προγραμματισμού, η εφαρμογή του τεχνικού στο κινητό, τιμολόγηση myDATA και είσπραξη.',
    links: [{label: 'Οδηγός χρήσης', to: '/field-service/user-guide'}],
  },
];

export default function Home() {
  const {siteConfig} = useDocusaurusContext();

  return (
    <Layout title="Αρχική" description={siteConfig.tagline}>
      <header className={styles.hero}>
        <div className="container">
          <Heading as="h1" className={styles.title}>
            Οδηγοί χρήσης
          </Heading>
          <p className={styles.subtitle}>
            Για τους ανθρώπους που δουλεύουν κάθε μέρα στην πλατφόρμα, και για όσους τη ρυθμίζουν και την υποστηρίζουν.
          </p>
        </div>
      </header>
      <main className="container margin-vert--lg">
        <div className="row">
          {MODULES.map((module) => (
            <div key={module.title} className="col col--6 margin-bottom--lg">
              <div className={`card ${styles.card}`}>
                <div className="card__header">
                  <Heading as="h2">{module.title}</Heading>
                </div>
                <div className="card__body">
                  <p>{module.text}</p>
                </div>
                <div className="card__footer">
                  {module.links.map((link) => (
                    <Link key={link.to} className="button button--primary margin-right--sm margin-bottom--sm" to={link.to}>
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </Layout>
  );
}
