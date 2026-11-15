import type {Metadata} from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import {getEntitlements} from '@/lib/entitlements';
import ExperimentClient from './ExperimentClient';
export const metadata:Metadata={title:'Sensitivity A/B experiment — Pro Beta',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default async function Page(){const ent=await getEntitlements();return <><Header/><main className="mx-auto max-w-5xl px-4 py-10 space-y-6 text-gray-300"><h1 className="text-3xl font-bold text-white">Sensitivity A/B experiment / 灵敏度对照实验 · Pro Beta</h1>{ent.isPro?<ExperimentClient/>:<><p>Keep the same drill and compare two settings across two days. This is an individual experiment, not a promise of optimal sensitivity.</p><p>Integration in progress / 接入中. Paid checkout is temporarily unavailable while payment integration is in progress.</p>{ent.userId?<Link className="text-blue-400 underline" href="/upgrade">Integration in progress / 接入中</Link>:<Link className="text-blue-400 underline" href="/login?next=%2Faccount%2Fexperiments">Sign in / 登录</Link>}</>}</main></>;}
