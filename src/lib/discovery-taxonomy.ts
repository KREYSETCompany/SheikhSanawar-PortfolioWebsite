export type DiscoveryCategory = { name: string; group: string; icon: string; featured?: boolean };

const groups: Record<string, string[]> = {
  "People & Identity": ["Sheikh Sanawar","GamerOwlen","Sanawar","Owlen","Creators","Content Creators","Entrepreneurs","Founders","Developers","Writers","Artists","Designers","Gamers","Streamers","Educators","Researchers","Public Figures","Community Stories"],
  "KREYSET & Technology": ["KREYSET","Technology","Software","Artificial Intelligence","Machine Learning","Generative AI","Developer Tools","Web Development","App Development","Cloud Computing","Cybersecurity","Data Science","Databases","Open Source","Search Engines","Robotics","Virtual Reality","Augmented Reality","Internet Of Things","Startups","Innovation","Digital Products","E-Commerce","Digital Marketing","Technology News"],
  "Gaming & Entertainment": ["Gaming","PC Gaming","Mobile Gaming","Console Gaming","Game Development","Esports","Game Reviews","Gaming Hardware","Gaming News","Streaming","Content Creation","Video Production","Photography","Music","Movies","Television","Animation","Digital Art","Graphic Design","Social Media"],
  "Brands & Devices": ["Phones","Mobiles","Smartphones","Samsung","NVIDIA","Google","Meta","Microsoft","Apple","Android","iOS","Processors","Graphics Cards","Laptops","Computers","Tablets","Wearables","Accessories","Consumer Electronics","Telecommunications"],
  "Writing & Knowledge": ["Writing","Blogging","Quotes","Poetry","Books","Literature","Education","Learning","Science","Mathematics","History","Philosophy","Psychology","Productivity","Career Development","Business","Leadership","Finance Basics","Economics","Law And Society"],
  "Lifestyle & Society": ["Relationships","Marriage","Family","Friendship","Communication","Personal Growth","Wellbeing","Health Education","Sex Education","Sexual Health","Sexual Health Education","Consent And Boundaries","Reproductive Health","Digital Wellbeing","Culture","Travel","Food","Fashion","Lifestyle","Ethics","Community","Accessibility","Environment","Sustainability"],
  "Questions & Guides": ["How-To Guides","Tutorials","Explainers","Frequently Asked Questions","Troubleshooting","Comparisons","Recommendations","Opinion","Reviews","Case Studies","Research Notes","News And Updates","Events","Announcements","Tips And Tricks","Beginner Guides","Advanced Guides","Resources","Discussions","Uncategorized"],
};

export const DISCOVERY_CATEGORIES: DiscoveryCategory[] = Object.entries(groups).flatMap(([group, names]) =>
  names.map((name, index) => ({ name, group, icon: group === "Brands & Devices" ? "cpu" : group === "People & Identity" ? "users" : group === "Gaming & Entertainment" ? "gamepad-2" : group === "KREYSET & Technology" ? "cpu" : group === "Writing & Knowledge" ? "book-open" : group === "Lifestyle & Society" ? "heart-handshake" : "layers", featured: index < 4 }))
);

export const FEATURED_CATEGORIES = DISCOVERY_CATEGORIES.filter((item) => item.featured).slice(0, 24);
export const categorySlug = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
