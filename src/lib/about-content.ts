/** About Page Content. Keep The Same Sections And Detail While Using Simple English. */
export type AboutBlock = { p: string } | { ul: string[] } | { h3: string };
export type AboutSection = { title: string; blocks: AboutBlock[] };

export const ABOUT_INTRO = "I Am Sheikh Sanawar, Also Known Online As GamerOwlen. I Am An Indian Content Creator, Gamer, And Entrepreneur. I Founded KREYSET, A Technology Company, On 8 August 2026.";

export const ABOUT_FACTS: [string, string][] = [
  ["Also Known As", "GamerOwlen"],
  ["Profession", "Content Creator, Gamer, And Entrepreneur"],
  ["Location", "Hyderabad, India"],
  ["Education", "Intermediate - First Year"],
  ["Main Interests", "Gaming, Technology, Software, And AI"],
  ["Company", "Founder Of KREYSET"],
];

export const ABOUT_SECTIONS: AboutSection[] = [
  { title: "Introduction", blocks: [
    { p: "I Am Interested In Gaming, Livestreaming, Technology, Digital Content, Software, Artificial Intelligence, And Business. Through GamerOwlen, I Want To Build My Name As A Content Creator And Gamer. Through KREYSET, I Want To Build A Technology Company That Can Serve People Around The World." },
    { p: "Some Of My Early Business And Project Work Includes Starting KREYSET And Building Two Websites: KREYSET - Website And Sheikh Sanawar - Portfolio Website. I Also Work On Ideas For More Technology Products And Services Under The KREYSET Name." },
  ]},
  { title: "Early Life And Background", blocks: [
    { p: "I Was Born In Anjira Village, In Jagatsinghpur District, Odisha, India. I Moved To Hyderabad, Telangana, When I Was Two Years Old. Hyderabad Has Been My Home Since Then." },
    { p: "I Am Usually A Quiet And Private Person. I Often Prefer To Spend Time On My Own. As A Child, I Spent Time With Digital Devices, Television, Computers, And My Studies. I Value The Support And Experiences That Have Helped Me Grow." },
    { p: "I Enjoy Reading, Writing, Music, Gaming, Technology, And Learning About New Ideas. These Interests Have Helped Shape The Work I Do Today." },
  ]},
  { title: "Education", blocks: [
    { p: "I Am Studying In Intermediate First Year Under The Indian Education System." },
    { p: "Some Subjects I Feel More Confident In Include English, Hindi, Telugu, Social Studies, And Biological Science. I Find Mathematics And Physical Science More Challenging, So I Continue Working To Improve In These Areas." },
    { p: "Along With My Studies, I Spend Time Learning About Content Creation, Gaming, Technology, And Business. I Believe Education And Practical Learning Can Support Each Other." },
  ]},
  { title: "Interest In Gaming And Technology", blocks: [
    { p: "I Have A Strong Interest In Gaming And Technology. I Learn About The Gaming Industry, Popular Games, Game Features, Content Creation, And How Successful Gaming Channels Work." },
    { p: "I Follow Indian And International Creators Such As Techno Gamerz, Dream, PewDiePie, Technoblade, BeastBoyShub, And GamerFleet. I Watch Their Content To Learn About Gaming, Online Entertainment, And How Creators Connect With Their Audiences." },
    { p: "My Interest In Technology Also Includes Software, Artificial Intelligence, Digital Products, Websites, Computers, And Other Areas Of Computing. I Like Learning How These Tools Work And How They Can Help People." },
  ]},
  { title: "Content Creation And GamerOwlen", blocks: [
    { p: "GamerOwlen Is My Online Name For Gaming And Content Creation. I Started Building This Identity On 8 August 2026 After Learning About Gaming And Exploring The Content Creation Industry." },
    { p: "The Main Types Of Content I Want To Create Include:" },
    { ul: ["Gaming", "Livestreaming", "Technology", "Vlogging"] },
    { p: "I Want To Reach Viewers In India And Other Countries. Hindi And English Are The Main Languages I Plan To Use For My Content." },
    { p: "In The Future, I May Also Share Content In More Languages Through Dubbing And Translation. These May Include Telugu, Tamil, Kannada, Malayalam, Marathi, Gujarati, Punjabi, Bengali, Russian, Japanese, Spanish, Arabic, Portuguese, German, French, And Korean." },
    { p: "I Use Or Plan To Use Platforms Such As YouTube, Instagram, X, Facebook, Reddit, Twitch, Discord, Substack, Medium, Kick, Pinterest, LinkedIn, And Rooter To Share My Work And Connect With People." },
    { p: "My Long-Term Goal Is To Make GamerOwlen A Recognised Name In Gaming And Content Creation." },
  ]},
  { title: "Early Equipment And Development", blocks: [
    { p: "When I Started Learning About Content Creation And Technology Projects, I Had Limited Computer Equipment. I Used An Older Computer For Research, Planning, Developing Ideas, And Tasks Related To Uploading Content. I Used A Mobile Phone For Many Other Activities." },
    { p: "I Do Not Wait For Expensive Equipment Before Learning Or Starting A Project. I Use The Devices Available To Me, Explore Online Tools, Learn New Skills, And Keep Working On My Ideas." },
    { p: "Working With Limited Equipment Has Been One Part Of My Early Experience In Content Creation And Building My Own Projects. I Continue To Learn And Improve As My Tools And Skills Develop." },
  ]},
  { title: "Entrepreneurship And KREYSET", blocks: [
    { p: "KREYSET Is A Technology Company That I Founded On 8 August 2026. I Started It Because I Am Interested In Social Media, Artificial Intelligence, Software, And Digital Products." },
    { p: "KREYSET Plans To Work In Many Areas Of Technology. These Include Software, AI, Digital Products, E-Commerce, Gaming Products, Developer Tools, Cloud Services, Digital Content, Search, And Other Technology Services." },
    { p: "The Aim Is To Build Products That Are Modern, Useful, Affordable, And Simple To Use, And Available To People Around The World. KREYSET Also Believes That Users Should Have The Freedom To Access And Control Their Own Data." },
  ]},
  { title: "Mission And Vision", blocks: [
    { p: "My Mission Is To Create Useful Content, Learn New Skills, And Build Products That Can Help People. I Want My Work To Be Clear, Helpful, And Available To A Wide Audience." },
    { p: "KREYSET Aims To Offer Advanced, Affordable, Smart, Fast, And Reliable Technology Around The World. We Want Users To Be Able To Access And Control Their Data." },
  ]},
  { title: "Personal Philosophy: SHOWF", blocks: [
    { p: "SHOWF Is A Personal Idea I Created To Describe My Goals And My View Of Success. It Is A Short Name Made From Five Words." },
    { p: "Each Letter Stands For One Part Of This Idea:" },
    { ul: ["S — Status", "H — Honor", "O — Oath", "W — Wealth", "F — Fame"] },
    { p: "For Me, SHOWF Represents Achievement, Respect, Keeping Promises, Financial Success, And Recognition. These Are Goals I Think About While Planning My Future." },
    { p: "The Oath Part Reminds Me To Stay Committed To My Long-Term Plans. One Of My Main Plans Is To Build KREYSET Into A Successful Technology Company That Can Work In Many Countries." },
    { p: "SHOWF Is My Personal Motto. It Represents The Kind Of Success I Want To Work Towards Through My Learning, Projects, And Future Work." },
  ]},
  { title: "Personality And Interests", blocks: [
    { p: "I See Myself As Introverted, Ambitious, Independent, And Interested In Building My Own Ideas. I Often Prefer A Quiet Place Where I Can Focus On Learning And Working." },
    { p: "My Interests Include:" },
    { ul: ["Gaming And Livestreaming", "Technology And Artificial Intelligence", "Software And Digital Products", "Writing And Reading", "Music", "Vlogging And Content Creation", "Entrepreneurship"] },
    { p: "I Like Working On Personal Projects And Exploring New Ideas. I Also Spend Time Learning About Digital Platforms, Technology, And The Work Needed To Build A Company." },
  ]},
  { title: "Writing Style", blocks: [
    { p: "I Have A Writing Style Where I Start Almost Every Word With A Capital Letter. This Is Different From The Normal English Writing Style, Where Only The First Word And Proper Names Usually Start With A Capital Letter." },
    { p: "I Often Use This Style In My Messages And Online Content. Some People Make Jokes About It, But It Has Become A Recognisable Part Of The Way I Write And Share My Ideas." },
  ]},
  { title: "Future Ambitions", blocks: [
    { p: "I Want To Grow GamerOwlen Into A Successful Gaming And Content Creation Name With Viewers From India And Around The World. I Plan To Keep Learning, Improve My Content, And Try New Ways To Reach People." },
    { p: "At The Same Time, I Want To Grow KREYSET Into An International Technology Company. I Want It To Build Products And Services In Software, Artificial Intelligence, Digital Products, Gaming, E-Commerce, Developer Tools, Cloud Computing, And Other Areas." },
    { p: "My Long-Term Goal Is To Build Technology That People Can Use In Their Daily Lives. I Also Want KREYSET Products To Respect User Freedom And Give People More Control Over Their Own Data." },
    { p: "I Am Still Learning And Developing My Ideas. I Plan To Keep Working Towards These Goals Through GamerOwlen, KREYSET, My Education, And My Personal Projects." },
  ]},
];
