export default function PracticeReading({lang,sections}:{lang:'en'|'zh';sections:string[][]}) {
  return (
    <article lang={lang} className="mx-auto max-w-3xl space-y-10 pt-4 text-slate-300">
      <nav aria-label={lang==='zh'?'本页指南':'On this page'} className="grid gap-3 border-y border-slate-700 py-5 text-sm sm:grid-cols-2">
        {sections.map(([heading],i)=><a key={heading} className="text-sky-300 hover:underline" href={'#practice-'+(i+1)}>{i+1}. {heading}</a>)}
      </nav>
      {sections.map(([heading,...paragraphs],i)=><section key={heading} id={'practice-'+(i+1)} className="scroll-mt-6 space-y-4 leading-8">
        <h2 className="text-2xl font-bold leading-tight text-white">{heading}</h2>
        {paragraphs.map(p=><p key={p}>{p}</p>)}
      </section>)}
    </article>
  );
}
