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
    { p: "I Come From An Upper-Middle-Class Family. My Father, Shaikh Saradar, Is A Chef, My Mother, Suhana Parmin, Is A Homemaker, And My Brother, Sk Sakib, Is A Cricketer." },
    { p: "I Describe Myself As An Introverted Person Who Generally Prefers Spending Time Alone. During My Childhood, I Spent Much Of My Time With Digital Devices, Television, Computers, And Studies. I Describe My Upbringing As A Good Environment And Do Not Characterise My Childhood Relationships As Toxic." },
    { p: "I Have An Interest In Reading, Writing, Music, Gaming, Technology, And Exploring New Ideas." },
  ]},
  { title: "Education", blocks: [
    { p: "I Pursue My Education Through The Indian Education System And Study In Intermediate First Year." },
    { p: "I Consider English, Hindi, Telugu, Social Studies, And Biological Science Among My Stronger Academic Subjects, While Mathematics And Physical Science Present Greater Challenges." },
    { p: "Alongside My Education, I Develop My Interests In Content Creation, Gaming, Technology, And Entrepreneurship." },
  ]},
  { title: "Interest In Gaming And Technology", blocks: [
    { p: "I Develop An Interest In Gaming And Technology And Spend Time Learning About The Gaming Industry, Popular Games, Game Mechanics, Content Creation, And The Development Of Successful Gaming Channels." },
    { p: "I Follow Several International And Indian Content Creators, Including Techno Gamerz, Dream, PewDiePie, Technoblade, BeastBoyShub, And GamerFleet. I Primarily Study Their Content And The Gaming Industry To Understand Online Entertainment And Gaming." },
    { p: "My Interest In Technology Also Extends To Software, Artificial Intelligence, Digital Products, Websites, And Other Areas Of Computing." },
  ]},
  { title: "Content Creation And GamerOwlen", blocks: [
    { p: "GamerOwlen Is My Online Identity For Content Creation And Gaming. I Established The Identity On 8 August 2026 After Spending Time Learning About Gaming And Exploring The Content-Creation Industry." },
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
    { p: "The Idea Behind KREYSET Comes From My Interest In The Growing Role Of Social Media, Artificial Intelligence, Software, Digital Products, And Technology In Everyday Life." },
    { p: "KREYSET Aims To Develop Products And Services Across A Broad Range Of Technology Categories, Including:" },
    { ul: ["Software Applications And Websites", "Artificial Intelligence, Agents, Robots, And Automations", "Digital Products", "Developer Tools, Software Builders, APIs, And Development Platforms", "Data, Privacy, Security, And Information Technologies", "Digital Gaming Products, Games, Characters, Maps, And Servers", "Fashion, Clothing, Merchandise, And Wearables", "E-Commerce And Online Shopping", "Search Engines And Digital Information", "Digital Content", "Cloud Computing", "Other Technology-Based Products And Services"] },
    { h3: "Mission And Vision" },
    { p: "Our Stated Mission At KREYSET Is To Provide Advanced, Modern, Seamless, Affordable, Smarter, Faster, And Better Technologies Around The World." },
    { p: "Our Company Also Emphasises Giving Users The Freedom To Access And Control Their Data At Any Time And From Anywhere." },
    { p: "Our Broader Vision Is To Develop A Technology Ecosystem That Can Serve Different Digital Needs Through Connected Products And Services." },
    { p: "During Its Early Development, I Handle Multiple Responsibilities Within The Company, Including Its Planning, Product Ideas, Website Development, And Management." },
  ]},
  { title: "Existing KREYSET Projects", blocks: [
    { h3: "1. KREYSET - Website" },
    { p: "KREYSET - Website Is Our Company's Official Website. It Introduces The Company, Our Mission, Our Technology-Focused Vision, And Information About Our Projects." },
    { p: "It Serves As KREYSET's Main Online Presence." },
    { h3: "2. Sheikh Sanawar - Portfolio Website" },
    { p: "Sheikh Sanawar - Portfolio Website Is My Personal Portfolio Website. It Is Designed To Present My Identity, Background, Work, Projects, And Online Presence." },
    { p: "Both Websites Are Developed Using Lovable, An AI-Assisted Website Development Platform." },
    { p: "These Two Websites Represent The Initial Publicly Developed Projects In My Work With KREYSET." },
  ]},
  { title: "Planned KREYSET Projects", blocks: [
    { p: "In Addition To Our Existing Websites, KREYSET Has Several Other Product Concepts Under Consideration. These Projects Represent Future Development Plans And Should Not Be Considered Completed Or Publicly Launched Products." },
    { h3: "1. KREYSET - App" },
    { p: "KREYSET - App Is A Planned Application Intended To Extend Our Company's Website-Based Presence Into An Application Experience." },
    { h3: "2. Sheikh Sanawar - Portfolio App" },
    { p: "Sheikh Sanawar - Portfolio App Is A Planned Application Version Of My Personal Portfolio Website." },
    { h3: "3. KREYSET - Ventraze AI" },
    { p: "KREYSET - Ventraze AI Is A Planned Artificial Intelligence Product. Its Vision Is To Provide Advanced, Affordable, Modern, Unfiltered, Raw, Honest, Accurate, Smarter, Faster, And Better AI Capabilities." },
    { p: "The Concept Includes AI Assistance For General Conversations, Research, Coding, Image Generation, Video Generation, And Other Digital Tasks." },
    { h3: "4. KREYSET - Urs Agent" },
    { p: "KREYSET - Urs Agent Is A Planned Personalised AI-Agent System." },
    { p: "The Concept Allows Users To Configure Their Own AI Agents, Including Their Names, Profiles, Voices, Accents, Languages, Personalities, And Other Preferences." },
    { p: "It Also Envisions Personal Memory, User-Controlled Information, Customisation, Background Activities, And Different Levels Of Personalisation." },
    { p: "Privacy And User Control Form Important Parts Of The Concept. The Intended System Gives Users Control Over Their Information, Memory, Permissions, And Agent Activities." },
    { h3: "5. KREYSET - U2U" },
    { p: "KREYSET - U2U Is A Planned Digital Storage And Security Application." },
    { p: "Its Concept Focuses On Helping Users Store And Manage Different Types Of Digital Information, Including Photographs, Videos, Audio, URLs, Code, Passwords, PINs, And Other Personal Data." },
    { p: "The Project's Intended Direction Includes Secure Access, User Verification, And Data Protection." },
    { h3: "6. KREYSET - MultiRack" },
    { p: "KREYSET - MultiRack Is A Planned Centralised Platform For Discovering And Accessing Technologies Developed By KREYSET." },
    { p: "It Is Envisioned As A Common Hub For Our Company's Software, Applications, And Other Digital Products." },
    { h3: "7. KREYSET - WorkHours" },
    { p: "KREYSET - WorkHours Is A Planned Workplace Collaboration And Project-Management Platform." },
    { p: "The Concept Focuses On Helping Companies And Teams Organise Projects, Assign Responsibilities, Coordinate Employees, Develop Software, Test Products, And Manage Workflows Within Shared Workspaces." },
    { h3: "8. KREYSET - Bigpany" },
    { p: "KREYSET - Bigpany Is A Planned Company And Employee Management Application." },
    { p: "Its Intended Features Include Organising Employee Information, Company Structures, Job Positions, Responsibilities, Project Assignments, And Management Activities." },
    { p: "Together, These Planned Products Reflect My Ambition To Develop KREYSET Into A Broader Technology Ecosystem." },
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
