/** First-Person About Me Story, Written By The Owner. Blocks: p = Paragraph, ul = List, h3 = Sub Heading. */
export type AboutBlock = { p: string } | { ul: string[] } | { h3: string };
export type AboutSection = { title: string; blocks: AboutBlock[] };

export const ABOUT_INTRO = "I Am Sheikh Sanawar, Professionally Known Online As GamerOwlen. I Am An Indian Content Creator, Gamer, And Entrepreneur. I Am The Founder Of KREYSET, A Technology Company Established On 8 August 2026.";

export const ABOUT_FACTS: [string, string][] = [
  ["Also Known As", "GamerOwlen"],
  ["Content Creation Started", "2026"],
  ["Profession", "Content Creator, Gamer And Entrepreneur"],
  ["Company", "Founder Of KREYSET"],
  ["Location", "Hyderabad"],
  ["Education", "Intermediate - 1ST Year"],
];

export const ABOUT_SECTIONS: AboutSection[] = [
  { title: "Introduction", blocks: [
    { p: "I Am Interested In Gaming, Livestreaming, Technology, Digital Content, Software, Artificial Intelligence, And Business. Through GamerOwlen, I Want To Build My Name As A Content Creator And Gamer, While Through KREYSET, I Work Towards Building A Technology Company For People Around The World." },
    { p: "My Early Business Steps Include Starting KREYSET And Building Two Websites: KREYSET - Website And Sheikh Sanawar - Portfolio Website. I Also Plan More Technology Products Under The KREYSET Name." },
  ]},
  { title: "Early Life And Background", blocks: [
    { p: "I Was Born On 14 December 2010 In Anjira Village, Jagatsinghpur District, Odisha, India. I Moved To Hyderabad, Telangana, At The Age Of Two And Have Lived There Since." },
    { p: "I Am Introverted And Usually Prefer Spending Time Alone. During My Childhood, I Spent A Lot Of Time With Digital Devices, Television, Computers, And Studies. I Had A Supportive Upbringing And Value The People And Experiences That Helped Me Grow." },
    { p: "I Enjoy Reading, Writing, Music, Gaming, Technology, And Learning About New Ideas." },
  ]},
  { title: "Education", blocks: [
    { p: "I Study In Intermediate First Year Under The Indian Education System." },
    { p: "I Feel More Confident In English, Hindi, Telugu, Social Studies, And Biological Science. Mathematics And Physical Science Are More Challenging, So I Keep Working To Improve." },
    { p: "Along With My Studies, I Learn About Content Creation, Gaming, Technology, And Business." },
  ]},
  { title: "Interest In Gaming And Technology", blocks: [
    { p: "I Am Interested In Gaming And Technology. I Learn About The Gaming Industry, Popular Games, Game Features, Content Creation, And Successful Gaming Channels." },
    { p: "I Follow Indian And International Creators Such As Techno Gamerz, Dream, PewDiePie, Technoblade, BeastBoyShub, And GamerFleet. I Watch Their Content To Learn About Gaming And Online Entertainment." },
    { p: "I Am Also Interested In Software, Artificial Intelligence, Digital Products, Websites, And Other Areas Of Computing." },
  ]},
  { title: "Content Creation And GamerOwlen", blocks: [
    { p: "GamerOwlen Is My Online Name For Content Creation And Gaming. I Started Building This Identity On 8 August 2026 After Learning About Gaming And Content Creation." },
    { p: "The Main Types Of Content I Want To Create Include:" },
    { ul: ["Gaming", "Livestreaming", "Technology", "Vlogging"] },
    { p: "I Want To Reach Viewers In India And Other Countries. Hindi And English Are The Main Languages I Plan To Use." },
    { p: "I May Also Share Content In More Languages Through Dubbing And Translation. These May Include Telugu, Tamil, Kannada, Malayalam, Marathi, Gujarati, Punjabi, Bengali, Russian, Japanese, Spanish, Arabic, Portuguese, German, French, And Korean." },
    { p: "I Use Or Plan To Use Platforms Such As YouTube, Instagram, X, Facebook, Reddit, Twitch, Discord, Substack, Medium, Kick, Pinterest, LinkedIn, And Rooter." },
    { p: "My Long-Term Goal Is To Establish GamerOwlen As A Recognisable Content-Creation And Gaming Identity." },
  ]},
  { title: "Early Equipment And Development", blocks: [
    { p: "When I Started Learning About Content Creation And Technology Projects, I Had Limited Computer Equipment. I Use An Older Computer For Research, Planning, Ideas, And Upload Tasks. I Use A Mobile Phone For Many Other Activities." },
    { p: "I Do Not Wait For Advanced Equipment. I Explore Digital Platforms, Learn About Technology, And Develop Ideas With The Devices I Have." },
    { p: "These Early Conditions Are Part Of My Experience In Starting Content Creation And Business Projects." },
  ]},
  { title: "Entrepreneurship And KREYSET", blocks: [
    { p: "KREYSET Is A Technology Company That I Started On 8 August 2026." },
    { p: "I Started It Because I Am Interested In Social Media, Artificial Intelligence, Software, And Digital Products." },
  ]},
  { title: "Mission And Vision", blocks: [
    { p: "Our Mission Is To Offer Advanced, Affordable, Smart, Fast, And Better Technology Around The World." },
    { p: "We Want Users To Access And Control Their Own Data At Any Time And From Anywhere." },
  ]},
  { title: "Personal Philosophy: SHOWF", blocks: [
    { p: "SHOWF Is A Personal Idea I Created To Explain My Goals And My View Of Success." },
    { p: "It Stands For Five Things:" },
    { ul: ["S — Status", "H — Honor", "O — Oath", "W — Wealth", "F — Fame"] },
    { p: "For Me, SHOWF Means Achievement, Recognition, Financial Success, And Keeping My Promises." },
    { p: "The Oath Part Reminds Me To Stay Committed To My Long-Term Goals, Especially Building KREYSET Into A Successful International Technology Company." },
    { p: "SHOWF Is My Personal Motto. It Represents The Success I Want To Achieve." },
  ]},
  { title: "Personality And Interests", blocks: [
    { p: "I Am Introverted, Ambitious, Independent, And Interested In Building My Own Ideas." },
    { p: "My Interests Include:" },
    { ul: ["Gaming And Livestreaming", "Technology And Artificial Intelligence", "Software And Digital Products", "Writing And Reading", "Music", "Vlogging And Content Creation", "Entrepreneurship"] },
    { p: "I Prefer Working Independently And Spend Time Exploring Ideas, Digital Platforms, Technology, And Personal Projects." },
  ]},
  { title: "Writing Style", blocks: [
    { p: "My Writing Style Starts Almost Every Word With A Capital Letter. This Is Different From Normal English Capitalisation." },
    { p: "I Often Use This Style In My Messages And Online Content. Some People Make Jokes About It, But It Has Become A Recognisable Part Of How I Write." },
  ]},
  { title: "Future Ambitions", blocks: [
    { p: "I Want GamerOwlen To Become A Known Content Creator And Gamer With An International Audience." },
    { p: "I Also Want To Grow KREYSET Into A Global Technology Company Building Products In Software, Artificial Intelligence, Digital Products, Gaming, E-Commerce, Developer Tools, And Cloud Computing." },
    { p: "My Long-Term Goal Is To Build Useful Technology For Everyday Life And Give Users More Freedom And Control Over Their Data." },
    { p: "I Keep Developing My Ideas And Working Towards These Goals Through GamerOwlen And KREYSET. I Also Want To Improve My Communication, Planning, And Technical Skills. Building A Company And Creating Content Takes Time, Practice, And Patience. I Will Learn From My Work, Listen To Useful Feedback, And Make Changes When Needed. My Main Focus Is To Build Helpful Projects And Keep Moving Forward Daily." },
  ]},
];
