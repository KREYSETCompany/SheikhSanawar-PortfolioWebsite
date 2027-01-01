import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, type CSSProperties } from 'react';
import { FaYoutube,FaInstagram,FaXTwitter,FaTwitch,FaLinkedin,FaReddit,FaPinterest,FaFacebook,FaQuora,FaMedium,FaBandcamp,FaBluesky } from 'react-icons/fa6';
import { SiSubstack } from 'react-icons/si';
function RooterIcon({className}:{className?:string}) { return <img src="https://img.utdstc.com/icon/19e/de7/19ede76b55176e6de43c101d9cdab83143b03fcf2b5593b1a75a41d08b3a0bfa%3A600" alt="Rooter" className={className ?? "h-12 w-12 object-contain"} />; }
export const socialLinks=[
 {name:'YouTube',url:'https://www.youtube.com/@SheikhSanawar20',icon:FaYoutube,color:'text-brand-youtube'},
 {name:'Instagram',url:'https://www.instagram.com/Gamer_Owlen',icon:FaInstagram,color:'text-brand-instagram'},
 {name:'X',url:'https://x.com/GamerOwlen',icon:FaXTwitter,color:'text-foreground'},
 {name:'Twitch',url:'https://www.twitch.tv/GamerOwlen',icon:FaTwitch,color:'text-brand-twitch'},
 {name:'LinkedIn',url:'https://www.linkedin.com/GamerOwlen',icon:FaLinkedin,color:'text-brand-linkedin'},
 {name:'Reddit',url:'https://www.reddit.com/u/GamerOwlen',icon:FaReddit,color:'text-brand-reddit'},
 {name:'Pinterest',url:'https://www.pinterest.com/GamerOwlen',icon:FaPinterest,color:'text-brand-pinterest'},
 {name:'Facebook',url:'https://www.facebook.com/GamerOwlen',icon:FaFacebook,color:'text-brand-facebook'},
 {name:'Rooter',url:'https://rooter.gg/profile/2104689284',icon:RooterIcon,color:'text-icon-sky'},
 {name:'Quora',url:'https://sheikhsanawar.quora.com',icon:FaQuora,color:'text-[#b92b27]'},
 {name:'Medium',url:'https://sheikhsanawar.medium.com',icon:FaMedium,color:'text-foreground'},
 {name:'Substack',url:'https://substack.com/@sheikhsanawar',icon:SiSubstack,color:'text-[#ff6719]'},
 {name:'Bandcamp',url:'https://sheikhsanawar.bandcamp.com',icon:FaBandcamp,color:'text-[#1da0c3]'},
 {name:'Bluesky',url:'https://bsky.app/profile/sheikhsanawar.bsky.social',icon:FaBluesky,color:'text-[#1185fe]'},
];
export function SocialLinks(){
 const rail=useRef<HTMLDivElement>(null);
 const move=(direction:number)=>{const node=rail.current;if(node)node.scrollBy({left:direction*node.clientWidth*.82,behavior:'smooth'});};
 return <div className="relative">
  <div ref={rail} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none]" aria-label="Social Platforms">
   {socialLinks.map(({name,url,icon:I,color})=><article key={name} style={{"--brand-accent":name==="YouTube"?"#ff0033":name==="Instagram"?"#d9468b":name==="X"?"#a8b3c7":name==="Twitch"?"#9146ff":name==="LinkedIn"?"#0a66c2":name==="Reddit"?"#ff4500":name==="Pinterest"?"#bd081c":name==="Facebook"?"#1877f2":name==="Bluesky"?"#1185fe":name==="Substack"?"#ff6719":"#3295c9"} as CSSProperties} className="social-brand-card liquid-glass relative flex min-h-[14.25rem] min-w-[min(71vw,14.25rem)] snap-start flex-col items-center justify-between overflow-hidden rounded-[1.65rem] p-4 text-center sm:min-w-[14.25rem] sm:p-4">
    <span className="text-xs font-semibold uppercase tracking-[.2em] text-muted-foreground">{name}</span>
    <span className="social-brand-mark grid h-[4.25rem] w-[4.25rem] place-items-center rounded-full sm:h-20 sm:w-20"><I className={`h-12 w-12 ${color} sm:h-14 sm:w-14`}/></span>
    <a href={url} target="_blank" rel="noreferrer" className="social-brand-visit inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">Visit Link <ArrowRight className="h-4 w-4"/></a>
   </article>)}
  </div>
  <div className="mt-1 flex items-center justify-between gap-3">
   <button type="button" aria-label="Previous Social Media Card" onClick={()=>move(-1)} className="btn-3d grid h-10 w-10 shrink-0 place-items-center rounded-full"><ArrowLeft className="h-4 w-4"/></button>
   <p className="text-xs text-muted-foreground">Swipe To Explore Social Platforms</p>
   <button type="button" aria-label="Next Social Media Card" onClick={()=>move(1)} className="btn-3d grid h-10 w-10 shrink-0 place-items-center rounded-full"><ArrowRight className="h-4 w-4"/></button>
  </div>
 </div>;
}
