import { Radio } from 'lucide-react';
import { FaYoutube,FaInstagram,FaXTwitter,FaTwitch,FaLinkedin,FaReddit,FaPinterest,FaFacebook } from 'react-icons/fa6';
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
];
export function SocialLinks(){return <div className="flex flex-wrap gap-3" aria-label="Social Platforms">{socialLinks.map(({name,url,icon:I,color})=><a key={name} href={url} target="_blank" rel="noreferrer" title={name} aria-label={`${name} (Opens In A New Tab)`} className="btn-3d social-logo grid h-14 w-14 place-items-center rounded-2xl"><I className={`h-7 w-7 ${color}`}/></a>)}</div>;}
