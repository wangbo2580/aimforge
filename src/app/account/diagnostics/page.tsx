import Header from '@/components/layout/Header';
import {getEntitlements} from '@/lib/entitlements';
import {redirect} from 'next/navigation';
import Desk from './Desk';
export const dynamic='force-dynamic';
export const metadata={title:'My aim checks · CS2 Practice',robots:{index:false,follow:false}};
export default async function Page(){
 const ent=await getEntitlements();
 if(!ent.userId)redirect('/login?next=/account/diagnostics');
 return <><Header/><main className="mx-auto max-w-5xl px-4 py-12"><h1 className="mb-6 text-4xl font-bold">My aim checks</h1><Desk/></main></>;
}
