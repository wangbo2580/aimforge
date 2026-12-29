'use client';
import {useI18n} from '@/lib/i18n';

type Section = string[];

export default function FieldNotes({notes,language}:{language?:'en'|'zh'; notes: {en:Section[]; zh:Section[]}}) {
  const {locale}=useI18n();
  const zh=(language??locale)==='zh';
  const chapters=zh?notes.zh:notes.en;
  return <article lang={zh?'zh':'en'} data-field-notes className="mx-auto my-12 min-w-0 max-w-3xl border-t border-slate-700 pt-8 text-left text-base leading-8 text-slate-300">
    <nav aria-label={zh?'阅读目录':'On this page'} className="mb-7 grid gap-x-6 gap-y-2 rounded-2xl bg-slate-900 p-5 text-sm sm:grid-cols-2">
      {chapters.map(([heading],i)=><a key={i} href={'#note-'+(i+1)} className="text-sky-300 underline underline-offset-4 hover:text-white">{i+1}. {heading}</a>)}
    </nav>
    {chapters.map(([title,...copy],i)=><section key={i} id={'note-'+(i+1)} className="mb-10 scroll-mt-24">
      <h2 className="mb-4 text-2xl font-bold leading-tight text-white">{title}</h2>
      {copy.map((line,j)=><p className="mb-4" key={j}>{line}</p>)}
    </section>)}
    <a className="text-sky-300 underline" href="#top">{zh?'回到页首':'Back to top'}</a>
  </article>;
}
