# Sheikh Sanawar - Portfolio Website — Build Plan

## What We Will Build

A Personal Portfolio For Sheikh Sanawar Also Known As GamerOwlen, Kept Separate From The KREYSET Company Website. Footer Attribution: "A Product By KREYSET".

## Pages

1. **Home** — "Sheikh Sanawar", Wordmark (In Selected Font Of User From Font Option In Website Settings), "Content Creator / Gamer / Entrepreneur", Your Signature Photo, And Links To Every Page.
2. **About Me** — Identity, Creator Name, Roles, Intermediate 1st Year, Hyderabad, Telangana, Interests, Gaming, Content Creation, Founding Of KREYSET (8 August 2026), Known Projects, And A Separate "Goals And Future Plans" Section. No Parents' Names, No Address, No Invented Achievements.
3. **Gallery** — Your Uploaded Photos Only, With Categories, Filters, A Swipeable Slideshow, And Downloads. Photos Are Stored In Supabase So More Can Be Added Later.
4. **Stay Connected** — Instagram @sheikhsanawar60 And YouTube /GamerOwlen, Plus A Contact Form With Three Categories: WorkWithKREYSET, WorkWithOwlen, Inquiries. Messages Are Saved In Supabase; Success Is Shown Only After A Confirmed Save, Otherwise An Honest Temporary-Error Message.
5. **Legal Documentation** — Privacy, Terms, And Cookie Information Written Plainly, Clearly Marked As Not Legal Advice.
6. **Manage Your Account** — Opens The KREYSET Account Hub (kreyset.lovable.app) In A New Tab. No Account Dashboard Inside The Portfolio.

Background Music

- One Floating Player That Keeps Playing Across Pages Without Restarting.
- Section "Audios By KREYSET" With Only "Velvet Love" — "Velvet Love By KREYSET (AI)" — Labelled "KREYSET AI", Using Your Uploaded MP3.
- "More Musics — Coming Soon" Shown, With No Fake Tracks.
- Play, Pause, Volume, Mute, And On/Off. Music Starts Only After You Tap Play (Browser Rule).

## Design

- Near-Black Background, Bright White Text, Red Accent From The Owlen Wordmark, Pixel Font For The Wordmark, Clean Readable Font For Text.
- Working Light/Dark Switch, Mobile-First Layout.
- Hidden Triple-Click On The Fonts Control Turns On The Every-Word-Capitalised Writing Style.

## Supabase Data

- Gallery Photos (Title, Category, Image) — Public To View.
- Contact Messages — Anyone Can Send, Nobody Can Read Them From The Website (You Read Them In Supabase).

## Points To Confirm (Will Not Be Invented)

- The Music File Is Named "The Velvet Promise", But The Prompt Says The Track Name Is "Velvet Love". I Will Follow The Prompt ("Velvet Love") Unless You Say Otherwise.
- Other Platform Links (X, Twitch, Discord, Etc.) Will Be Added Only When You Give The Exact URLs.
- KREYSET Account Hub, Video Gallery, Contact Email Notifications, And Music Upload/Library Belong To Later Steps Or The KREYSET Website.

## Technical Details

- Tables: `gallery_items`, `contact_messages` With RLS (Public Select On Gallery; Insert-Only On Messages With Server-Side Validation).
- Photos And MP3 Hosted As CDN Assets; Gallery Rows Reference Them.
- Routes: `/`, `/about`, `/gallery`, `/stay-connected`, `/legal`; Player Mounted In Root Layout So It Persists.
- Unique Page Titles And Descriptions Per Page.