import { Radio } from 'lucide-react';
import { FaYoutube,FaInstagram,FaXTwitter,FaTwitch,FaLinkedin,FaReddit,FaPinterest,FaFacebook,FaQuora,FaMedium,FaBandcamp,FaBluesky } from 'react-icons/fa6';
import { SiSubstack } from 'react-icons/si';
export const socialLinks=[
 {name:'YouTube',url:'https://www.youtube.com/@SheikhSanawar20',icon:FaYoutube,color:'text-brand-youtube'},
 {name:'Instagram',url:'https://www.instagram.com/Gamer_Owlen',icon:FaInstagram,color:'text-brand-instagram'},
 {name:'X',url:'https://x.com/GamerOwlen',icon:FaXTwitter,color:'text-foreground'},
 {name:'Twitch',url:'https://www.twitch.tv/GamerOwlen',icon:FaTwitch,color:'text-brand-twitch'},
 {name:'LinkedIn',url:'https://www.linkedin.com/GamerOwlen',icon:FaLinkedin,color:'text-brand-linkedin'},
 {name:'Reddit',url:'https://www.reddit.com/u/GamerOwlen',icon:FaReddit,color:'text-brand-reddit'},
 {name:'Pinterest',url:'https://www.pinterest.com/GamerOwlen',icon:FaPinterest,color:'text-brand-pinterest'},
 {name:'Facebook',url:'https://www.facebook.com/GamerOwlen',icon:FaFacebook,color:'text-brand-facebook'},
 {name:'Rooter',url:'https://rooter.gg/profile/2104689284',icon:Radio,color:'text-icon-sky'},
 {name:'Quora',url:'https://sheikhsanawar.quora.com',icon:FaQuora,color:'text-[#b92b27]'},
 {name:'Medium',url:'https://sheikhsanawar.medium.com',icon:FaMedium,color:'text-foreground'},
 {name:'Substack',url:'https://substack.com/@sheikhsanawar',icon:SiSubstack,color:'text-[#ff6719]'},
 {name:'Bandcamp',url:'https://sheikhsanawar.bandcamp.com',icon:FaBandcamp,color:'text-[#1da0c3]'},
 {name:'Bluesky',url:'https://bsky.app/profile/sheikhsanawar.bsky.social',icon:FaBluesky,color:'text-[#1185fe]'},
];
export function SocialLinks(){return <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3" aria-label="Social Platforms">{socialLinks.map(({name,url,icon:I,color})=><a key={name} href={url} target="_blank" rel="noreferrer" title={name} aria-label={`${name} (Opens In A New Tab)`} className="glass-card flex min-w-[10.5rem] snap-start flex-col items-center justify-center gap-3 rounded-[1.65rem] border border-glass-edge bg-card/50 p-5 text-center backdrop-blur-xl"><I className={`h-8 w-8 ${color}`}/><span className="text-sm font-semibold">{name}</span><span className="text-xs text-muted-foreground">Visit Profile ↗</span></a>)}</div>;}
