/** Content For The About Page. Keep This File Focused On Public, Professional Information. */
export type AboutBlock = { p: string } | { ul: string[] } | { h3: string };
export type AboutSection = { title: string; blocks: AboutBlock[] };

export const ABOUT_INTRO = "I Am Sheikh Sanawar, Also Known Online As GamerOwlen. I Create Gaming And Technology Content. I Am Also The Founder Of KREYSET, A Technology Company.";

export const ABOUT_FACTS: [string, string][] = [
  ["Also Known As", "GamerOwlen"],
  ["Profession", "Content Creator, Gamer, And Entrepreneur"],
  ["Location", "Hyderabad, India"],
  ["Main Interests", "Gaming, Technology, Software, And AI"],
];

export const ABOUT_SECTIONS: AboutSection[] = [
  { title: "Introduction", blocks: [
    { p: "I Am Sheikh Sanawar. I Am Interested In Gaming, Technology, And Creating Digital Content. I Use The Name GamerOwlen For My Online Content." },
    { p: "I Also Build Ideas And Projects Through KREYSET. My Goal Is To Create Useful Technology That People Can Use Around The World." },
  ]},
  { title: "Education And Learning", blocks: [
    { p: "I Am Continuing My Education While Learning About Gaming, Software, Websites, And Artificial Intelligence." },
    { p: "I Believe That Learning Should Continue Outside The Classroom. I Use Projects And Research To Improve My Knowledge And Skills." },
  ]},
  { title: "Gaming And Technology", blocks: [
    { p: "I Enjoy Gaming And Learning How Games, Computers, And Digital Platforms Work." },
    { p: "I Am Also Interested In Software, Artificial Intelligence, Websites, Digital Products, And New Technology." },
  ]},
  { title: "Content Creation And GamerOwlen", blocks: [
    { p: "GamerOwlen Is My Online Name For Gaming And Content Creation. I Plan To Create Content About Gaming, Technology, Livestreaming, And Everyday Experiences." },
    { p: "I Want To Share My Content With People In India And Other Countries. I Aim To Make My Content Clear And Easy To Understand." },
  ]},
  { title: "My Projects", blocks: [
    { p: "I Work On Digital Projects, Websites, And New Product Ideas. I Use These Projects To Learn, test Ideas, And Improve My Skills." },
    { p: "My Work Includes Planning, Research, Design, And Development. I Continue To Improve My Projects Over Time." },
  ]},
  { title: "KREYSET", blocks: [
    { p: "KREYSET Is A Technology Company Founded By Me. It Is Focused On Building Software, Artificial Intelligence, Digital Products, Developer Tools, Gaming Products, Cloud Services, And Other Technology." },
    { p: "KREYSET Aims To Make Technology Useful, Modern, Affordable, And Easy To Use." },
  ]},
  { title: "Mission And Vision", blocks: [
    { p: "My Goal Is To Build Helpful Products And Share Useful Content With People Around The World." },
    { p: "KREYSET Aims To Give Users More Freedom To Access And Control Their Own Data." },
  ]},
  { title: "Personal Interests", blocks: [
    { p: "My Interests Include:" },
    { ul: ["Gaming And Livestreaming", "Technology And Artificial Intelligence", "Software And Digital Products", "Reading And Writing", "Music", "Content Creation", "Entrepreneurship"] },
  ]},
  { title: "Future Goals", blocks: [
    { p: "I Want To Grow GamerOwlen Into A Recognised Gaming And Content Creation Brand." },
    { p: "I Also Want To Develop KREYSET Into An International Technology Company That Builds Useful Products And Services." },
  ]},
];
