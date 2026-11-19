import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { resolveMedia } from '@/lib/community.functions';
export function PostMedia({postId}:{postId:string}){const f=useServerFn(resolveMedia);const {data}=useQuery({queryKey:['media',postId],queryFn:()=>f({data:{postId}})});return <div className="mt-8 space-y-5">{data?.map(m=>m.type==='image'?<img key={m.path} src={m.url} alt={m.name} className="w-full rounded-2xl object-contain"/>:m.type==='audio'?<audio key={m.path} controls src={m.url} className="w-full"/>:<video key={m.path} controls src={m.url} className="w-full rounded-2xl"/>)}</div>;}
