import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';

const title = 'CS2 Aim Training Routine: 15-Minute Daily Plan';
const description =
  'Follow a 15-minute CS2 aim training routine with a 5-minute warm-up, a seven-day practice schedule, three ways to track progress, and free browser drills.';

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'cs2 aim training',
    'cs2 aim training routine',
    'cs2 practice routine',
    'daily warmup routine cs2',
    'how to practice aim in cs2',
  ],
  alternates: { canonical: '/guides/cs2-aim-training' },
  openGraph: { title, description, type: 'article' },
};

const faq = [
  {
    question: 'What is a good CS2 aim training routine for beginners?',
    answer: 'Start with five minutes of warm-up, seven minutes on one skill, and three minutes of in-game practice. Use comfortable drill settings and repeat them before making a drill harder.',
  },
  {
    question: 'Is five minutes enough when I am short on time?',
    answer: 'Yes, if the goal is to warm up before playing. Skip the focus block on busy days and resume the schedule next time instead of doubling up.',
  },
  {
    question: 'Can a browser trainer replace CS2 practice?',
    answer: 'No. Browser drills let you isolate mouse control. Use CS2 itself to practice recoil, movement timing, and map angles, and to see whether the habit carries over.',
  },
  {
    question: 'Should I change sensitivity if my scores drop?',
    answer: 'Not based on one run. Start with your usual CS2 sensitivity and mouse DPI. Keep those settings and the browser input mode consistent when comparing runs.',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

const headingClass = 'text-2xl font-bold mb-4';
const listClass = 'list-disc pl-5 space-y-2';
const linkClass = 'text-blue-400 hover:underline';

export default function Cs2AimTrainingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />
      <Header />
      <main className="flex-1 py-12 px-4">
        <article className="max-w-3xl mx-auto space-y-10">
          <header>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">CS2 Aim Training Routine: A 15-Minute Daily Plan</h1>
            <p className="text-lg text-gray-200">
              Before your first CS2 queue, spend five minutes warming up, seven minutes on one skill,
              and three minutes testing it in Deathmatch. Use the week below to decide what to practice
              each day and what to repeat next week.
            </p>
          </header>

          <section>
            <h2 className={headingClass}>1. Set a goal before you practice</h2>
            <div className="text-gray-300 space-y-3">
              <p>Think back to one recurring miss from your last CS2 session. Pick a cue you can notice in a replay:</p>
              <ul className={listClass}>
                <li><strong>You click too early:</strong> use Gridshot and confirm the crosshair is on the target before clicking.</li>
                <li><strong>You lose moving targets:</strong> use Tracking and focus on staying with the target as it changes direction.</li>
                <li><strong>You swing past unexpected targets:</strong> use Flicking and focus on stopping on the target before clicking.</li>
              </ul>
              <p>If you are not sure where to start, choose click timing and record a baseline on day one.</p>
            </div>
          </section>

          <section>
            <h2 className={headingClass}>2. Warm up for five minutes each day</h2>
            <div className="text-gray-300 space-y-3">
              <ol className="list-decimal pl-5 space-y-2">
                <li><strong>0:00–2:00 · Gridshot:</strong> start at a pace that lets you confirm each click.</li>
                <li><strong>2:00–4:00 · Tracking:</strong> follow the target without rushing direction changes.</li>
                <li><strong>4:00–5:00 · Flicking:</strong> make controlled stops instead of trying to set a speed record.</li>
              </ol>
              <p>Keep this block easy. Save harder settings for the focus block so the warm-up stays the same from day to day.</p>
            </div>
          </section>

          <section>
            <h2 className={headingClass}>3. Follow a seven-day progression</h2>
            <div className="text-gray-300 space-y-3">
              <p>On full days, use the seven-minute focus block for short rounds of the same drill. Use the time between rounds to reset and note what caused your misses.</p>
              <ol className="list-decimal pl-5 space-y-2">
                <li><strong>Monday — click timing baseline:</strong> run Gridshot at a comfortable target size and save your results.</li>
                <li><strong>Tuesday — moving target baseline:</strong> run Tracking with one movement pattern and speed.</li>
                <li><strong>Wednesday — flick baseline:</strong> run Flicking and note whether misses tend to come from overshooting or clicking early.</li>
                <li><strong>Thursday — light day:</strong> do just the five-minute warm-up before playing.</li>
                <li><strong>Friday — repeat your weakest drill:</strong> use the original settings so you can compare with its baseline.</li>
                <li><strong>Saturday — change one setting if ready:</strong> repeat Friday’s setup first. If your results are steady, try one harder setting, such as smaller targets or faster movement, not both.</li>
                <li><strong>Sunday — rest and review:</strong> skim your notes, then pick a cue for Monday. If you missed a day, carry on without doubling up.</li>
              </ol>
            </div>
          </section>

          <section>
            <h2 className={headingClass}>4. Open the drill for today’s goal</h2>
            <p className="text-gray-300 mb-4">Start the warm-up, then open just one focus drill. All four run free in your browser with no download.</p>
            <Link href="/play/warmup" className="inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500">
              Start the 5-minute warm-up →
            </Link>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              <li><Link href="/play/gridshot" className={linkClass}>Start Gridshot — click timing</Link></li>
              <li><Link href="/play/tracking" className={linkClass}>Start Tracking — moving targets</Link></li>
              <li><Link href="/play/flicking" className={linkClass}>Start Flicking — controlled snaps</Link></li>
            </ul>
            <p className="mt-4 text-gray-300">
              Working on recoil or movement timing instead? Set up your own CS2 practice server with the{' '}
              <Link href="/commands" className={linkClass}>practice commands</Link>. The browser drills do not simulate either mechanic.
            </p>
          </section>

          <section>
            <h2 className={headingClass}>5. Track three signs of progress</h2>
            <div className="text-gray-300 space-y-3">
              <p>Compare the same drill, duration, target settings, and input mode across days. Scores from different drills are not directly comparable.</p>
              <ol className="list-decimal pl-5 space-y-2">
                <li><strong>Accuracy:</strong> record the displayed accuracy for each round. Look for improvement at a similar pace and difficulty.</li>
                <li><strong>Consistency:</strong> compare the gap between your best and worst accuracy across three matched rounds. Look for a smaller gap without a drop in your typical accuracy.</li>
                <li><strong>In-game follow-through:</strong> count how often you used today’s cue out of five relevant Deathmatch encounters. Track the habit, not the scoreboard.</li>
              </ol>
            </div>
          </section>

          <section>
            <h2 className={headingClass}>6. FAQ</h2>
            <div className="space-y-5">
              {faq.map(({ question, answer }) => (
                <div key={question}>
                  <h3 className="text-xl font-semibold mb-2">{question}</h3>
                  <p className="text-gray-300">{answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="pb-8">
            <h2 className={headingClass}>7. Test it in a CS2 match</h2>
            <div className="text-gray-300 space-y-3">
              <p>
                Open CS2 Deathmatch and spend about three minutes applying the cue you picked at the start.
                On a click-timing day, for example, notice whether you confirm the crosshair before the first click.
                If you see fewer than five relevant encounters, log the number you actually had.
              </p>
              <p>
                Write one line afterward: <em>“Confirmed the first click in three of five encounters; rushed the other two.”</em>{' '}
                If the same mistake keeps showing up, repeat that drill at the original settings next session.
              </p>
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}
