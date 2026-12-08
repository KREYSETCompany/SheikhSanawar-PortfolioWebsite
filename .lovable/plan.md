# Account, Community, And Glass Website Redesign

## Outcome

Rebuild The Website Around The Uploaded Dark Glass, Blue Edge Glow, Chrome, And White Mirror-Glass References. Make The 3D Mode Deep And Animated; Keep 2D Mode Completely Flat. Default To Verdana And 80% Text Size. Keep The Home Banner To “Sheikh Sanawar ✨” And “Portfolio Website,” With Typing, Subtle Shiver, Tilt, And Float Motion.

## What Will Change

1. **Visual System:** Restyle Shared Pages And Repeated Surfaces With Black/White Glass, Blue Light Edges, Chrome Highlights, Layered Depth, And Gentle Scroll Motion. Preserve A Flat, Motion-Free 2D Mode And Reduced-Motion Support.
2. **Account Management:** Add A Dedicated Signed-In Account Page For Name, Username, Profile Photo, Email, Password, Friend Requests, Friends, And Saved Audios. Show Saved Profile Photos In Account, Community, Comments, And Blog Author Areas.
3. **Friends And Messages:** Add Requests, Accept/Decline, Friends Lists, And Private One-To-One Chats. Only Accepted Friends Can Exchange Text, URLs, Photos, And Videos.
4. **Calls:** Add One-To-One Voice/Video Calls Using Browser WebRTC And Protected Signaling. Calls Need Camera/Microphone Permission And May Not Connect On Networks That Require A TURN Relay.
5. **Administrator Panel:** Add A Server-Verified Admin Area For Deleting Any Blog Post, Comment, Or Account. Admin Grants Are Limited To The Three Named Owner Accounts, Based On Confirmed Email Ownership; Profile Badges Stay Golden And Based On Verified Accounts. Use The Existing GamerOwlen Email Until The Pending Spelling Question Is Answered.
6. **Audio Covers:** Let Account Owners Add, Change, And Remove Cover Art For Their Saved Audio Files, And Show The Cover In Their Audio List And Player.
7. **Security And Storage:** Add Only The Tables, Storage Access, And Server Actions Needed For These Features. Keep Private Messages And Uploads Visible Only To Accepted Chat Participants; Enforce Admin Authority On The Server And In Database Policies.

## Technical Approach

- Keep TanStack Start, Existing Supabase Integration, And The Current Account Session.
- Use RLS-Protected Data And Authenticated Server Functions For Friendships, Messages, Calls, And Admin Actions; Load Privileged Account Deletion Only After A Verified Admin Check.
- Keep Profile And Chat Media In The Narrowest Appropriate Storage Scope; Add Migration/Storage Changes Through The Project’s Supported Supabase Workflow.
- Keep The Existing 2D/3D Preference, Extend Tests For The New Verdana/80% Defaults And The Lower Text-Size Bound, And Add Focused Authorization Tests.

## Verification

- Run Relevant Tests For Settings, Profile/Role Rules, Friend Requests, And Message Access.
- Exercise Account Editing, Photo Rendering, Friend Acceptance, Chat, Media, Call Controls, Audio Covers, And Admin Actions In The Preview.
- Check Desktop And Mobile Layouts, Reduced Motion, And The Final Build Log. Report Any Live Account Or Network-Dependent Flow That Cannot Be Verified.