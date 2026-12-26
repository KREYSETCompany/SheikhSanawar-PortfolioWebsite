/** First-Person About Me Story, Written By The Owner. Blocks: p = Paragraph, ul = List, h3 = Sub Heading. */
export type AboutBlock = { p: string } | { ul: string[] } | { h3: string };
export type AboutSection = { title: string; blocks: AboutBlock[] };

export const ABOUT_INTRO = "I Am Sheikh Sanawar, Professionally Known Online As GamerOwlen. I Am An Indian Content Creator, Gamer, And Entrepreneur. I Am The Founder Of KREYSET, A Technology Company Established On 8 August 2026.";

export const ABOUT_FACTS: [string, string][] = [
  ["Also Known As", "GamerOwlen"],
  ["Date Of Birth", "14/12/2010"],
  ["Profession", "Content Creator, Gamer And Entrepreneur"],
  ["Relationship", "Sidra Parmin"],
  ["Location", "Hyderabad"],
  ["Education", "Intermediate - 1ST Year"],
];

export const ABOUT_SECTIONS: AboutSection[] = [
  { title: "Introduction", blocks: [
    { p: "My Work And Interests Span Gaming, Livestreaming, Technology, Digital Content, Software, Artificial Intelligence, And Entrepreneurship. Through GamerOwlen, I Aim To Establish My Identity As A Content Creator And Gamer, While Through KREYSET, I Pursue My Ambition Of Building A Global Technology Company." },
    { p: "My Early Entrepreneurial Milestones Include Establishing KREYSET And Developing Two Websites: KREYSET - Website And Sheikh Sanawar - Portfolio Website. I Also Develop Ideas For Several Future Technology Products Under The KREYSET Name." },
  ]},
  { title: "Early Life And Background", blocks: [
    { p: "I Was Born On 14 December 2010 In Anjira Village, Jagatsinghpur District, Odisha, India. I Moved To Hyderabad, Telangana, At The Age Of Two And Have Lived There Since." },
    { p: "I Describe Myself As An Introverted Person Who Generally Prefers Spending Time Alone. During My Childhood, I Spent Much Of My Time With Digital Devices, Television, Computers, And Studies. I Describe My Upbringing As A Good Environment And Do Not Characterise My Childhood Relationships As Toxic." },
    { p: "I Have An Interest In Reading, Writing, Music, Gaming, Technology, And Exploring New Ideas." },
  ]},
  { title: "Education", blocks: [
    { p: "I Study In Intermediate First Year Under The Indian Education System." },
    { p: "I Consider English, Hindi, Telugu, Social Studies, And Biological Science Among My Stronger Academic Subjects, While Mathematics And Physical Science Present Greater Challenges." },
    { p: "Alongside My Education, I Develop My Interests In Content Creation, Gaming, Technology, And Entrepreneurship." },
  ]},
  { title: "Interest In Gaming And Technology", blocks: [
    { p: "I Have Developed An Interest In Gaming And Technology And Spend Time Learning About The Gaming Industry, Popular Games, Game Mechanics, Content Creation, And The Development Of Successful Gaming Channels." },
    { p: "I Follow Several International And Indian Content Creators, Including Techno Gamerz, Dream, PewDiePie, Technoblade, BeastBoyShub, And GamerFleet. I Primarily Study Their Content And The Gaming Industry To Understand Online Entertainment And Gaming." },
    { p: "My Interest In Technology Also Extends To Software, Artificial Intelligence, Digital Products, Websites, And Other Areas Of Computing." },
  ]},
  { title: "Content Creation And GamerOwlen", blocks: [
    { p: "GamerOwlen Is My Online Identity For Content Creation And Gaming. I Established The Identity On 2 December 2024 After Spending Time Learning About Gaming And Exploring The Content-Creation Industry." },
    { p: "My Intended Content Categories Include:" },
    { ul: ["Gaming", "Livestreaming", "Technology", "Vlogging"] },
    { p: "I Aim To Reach Both Indian And International Audiences. Hindi And English Are My Primary Content Languages." },
    { p: "I Also Plan To Expand Into Other Languages Through Dubbing And Translation. These Include Telugu, Tamil, Kannada, Malayalam, Marathi, Gujarati, Punjabi, Bengali, Russian, Japanese, Spanish, Arabic, Portuguese, German, French, And Korean." },
    { p: "I Maintain Or Develop My Online Presence Across Platforms Including YouTube, Instagram, X, Facebook, Reddit, Twitch, Discord, Substack, Medium, Kick, Pinterest, LinkedIn, And Rooter." },
    { p: "My Long-Term Goal Is To Establish GamerOwlen As A Recognisable Content-Creation And Gaming Identity." },
  ]},
  { title: "Early Equipment And Development", blocks: [
    { p: "When I Began Exploring Content Creation And Technology Projects, I Had Limited Access To Computer Hardware. I Use An Older Computer For Research, Planning, Ideas, And Upload-Related Activities, While Using A Mobile Phone For Many Other Tasks." },
    { p: "Rather Than Depending On An Advanced Computer Setup, I Continue Exploring Digital Platforms, Learning About Technology, And Developing Ideas With The Equipment Available To Me." },
    { p: "These Early Conditions Form Part Of My Experience In Starting My Content-Creation And Entrepreneurial Activities." },
  ]},
  { title: "Entrepreneurship And KREYSET", blocks: [
    { p: "KREYSET Is A Technology Company I Founded On 8 August 2026." },
    { p: "I Started It Because Of My Interest In Social Media, Artificial Intelligence, Software, And Digital Products." },
  ]},
  { title: "Mission And Vision", blocks: [
    { p: "Our Mission Is To Provide Advanced, Affordable, Smarter, Faster, And Better Technologies Around The World." },
    { p: "We Want Users To Access And Control Their Data At Any Time, From Anywhere." },
  ]},
  { title: "Personal Philosophy: SHOWF", blocks: [
    { p: "SHOWF Is A Personal Philosophy I Created To Represent My Understanding Of Ambition And Success." },
    { p: "The Term Represents Five Elements:" },
    { ul: ["S — Status", "H — Honor", "O — Oath", "W — Wealth", "F — Fame"] },
    { p: "For Me, SHOWF Represents The Pursuit Of Achievement, Recognition, Financial Success, And Personal Commitments." },
    { p: "The Oath Element Reflects My Commitment To My Long-Term Ambitions, Particularly My Goal Of Building KREYSET Into A Successful International Technology Company." },
    { p: "SHOWF Serves As My Personal Motto And A Representation Of The Level Of Success I Aspire To Achieve." },
  ]},
  { title: "Personality And Interests", blocks: [
    { p: "I Describe Myself As Introverted, Ambitious, Independent, And Interested In Working On My Own Ideas." },
    { p: "My Interests Include:" },
    { ul: ["Gaming And Livestreaming", "Technology And Artificial Intelligence", "Software And Digital Products", "Writing And Reading", "Music", "Vlogging And Content Creation", "Entrepreneurship"] },
    { p: "I Prefer An Independent Working Environment And Spend Much Of My Time Exploring Ideas, Digital Platforms, Technology, And Personal Projects." },
  ]},
  { title: "Writing Style", blocks: [
    { p: "I Have A Distinctive Writing Preference In Which The First Letter Of Almost Every Word Is Capitalised. This Style Differs From Standard English Capitalisation." },
    { p: "I Frequently Use This Format In My Online Communication And Written Content. Other People Sometimes Make Jokes About My Capitalisation Style, Which Has Become A Recognisable Part Of My Online Expression." },
  ]},
  { title: "Future Ambitions", blocks: [
    { p: "I Aim To Establish GamerOwlen As A Successful Content Creator And Gamer With An International Audience." },
    { p: "At The Same Time, I Seek To Expand KREYSET Into A Global Technology Company Developing Products Across Software, Artificial Intelligence, Digital Products, Gaming, E-Commerce, Developer Tools, And Cloud Computing." },
    { p: "My Long-Term Ambition Is To Build Technologies That Become Useful In People's Everyday Lives While Giving Users Greater Freedom And Control Over Their Data." },
    { p: "I Continue To Develop My Ideas And Work Toward These Goals Through GamerOwlen And KREYSET." },
  ]},
];
