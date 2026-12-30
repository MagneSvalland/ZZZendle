import { GAME } from '@/lib/game'
import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  path: '/privacy',
  title: 'Privacy Policy',
  description: `How ${GAME.siteName} handles data: what is stored in your browser, what analytics are collected and who to contact.`,
})

const CONTACT_EMAIL = 'magne.svalland@outlook.com'
const LAST_UPDATED = '18 December 2026'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-base font-semibold text-zinc-200">{title}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  )
}

export default function PrivacyPage() {
  return (
    <main className="flex-1 flex flex-col px-4 py-10">
      <article className="mx-auto w-full max-w-2xl rounded-xl border border-zinc-800/60 bg-zinc-950/80 px-5 py-6 text-sm leading-relaxed text-zinc-400 backdrop-blur-sm">
        <Link href="/" className="text-xs text-yellow-500/80 hover:text-yellow-300 transition-colors">
          ← Back to the game
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-zinc-100">Privacy Policy</h1>
        <p className="mt-1 text-xs text-zinc-500">Last updated: {LAST_UPDATED}</p>

        <p className="mt-4">
          {GAME.siteName} is a free, non-commercial fan game. It has no accounts, no ads and no tracking cookies.
          This page explains the little data that is handled when you play.
        </p>

        <Section title="Who is responsible">
          <p>
            {GAME.siteName} is run by Magne Svalland, Norway. Contact:{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-yellow-500/80 hover:text-yellow-300 transition-colors">
              {CONTACT_EMAIL}
            </a>
          </p>
        </Section>

        <Section title="Stored in your browser">
          <p>
            Your guesses, streaks, stats and settings (background, seasonal effects) are saved in your browser&apos;s
            local storage so the game remembers where you left off. This data never leaves your device.
            You can delete it at any time by clearing your browser&apos;s site data.
          </p>
          <p>
            When you finish a daily game, a short-lived cookie (48 hours) makes sure your result is only
            counted once in the global stats.
          </p>
        </Section>

        <Section title="Global stats">
          <p>
            When you finish a daily game, the number of guesses you used is added to an anonymous total for
            that mode and day. This is used to show the average and your ranking. No IP address or other
            identifier is stored with it, and the totals are deleted after 30 days.
          </p>
        </Section>

        <Section title="Hosting and analytics">
          <p>
            The site is hosted by Vercel, which processes your IP address to deliver the site and keeps
            short-term server logs for security and operation.
          </p>
          <p>
            Visitor numbers are counted with Vercel Web Analytics. It uses no cookies and does not identify
            you: visits are counted with an anonymous hash that changes every day. The site remembers in
            local storage which pages you have already been counted on today, so repeat visits are not sent
            again.
          </p>
          <p>
            Vercel is based in the USA and processes data under the EU-US Data Privacy Framework and standard
            contractual clauses. Global stats are stored with Upstash.
          </p>
        </Section>

        <Section title="Why">
          <p>
            Data is only used to run the site and to see how many people play. The legal basis is legitimate
            interest (GDPR Article 6(1)(f)). Nothing is sold or used for advertising.
          </p>
        </Section>

        <Section title="Your rights">
          <p>
            You can ask for access to, correction or deletion of personal data about you by emailing the
            address above. If you have any concerns, please get in touch first and I will sort it out. You
            also have the right to lodge a complaint with a data protection authority.
          </p>
        </Section>

        <Section title="External links">
          <p>
            Links to Ko-fi, GitHub, Discord and X take you to other sites with their own privacy policies.
          </p>
        </Section>
      </article>
    </main>
  )
}
