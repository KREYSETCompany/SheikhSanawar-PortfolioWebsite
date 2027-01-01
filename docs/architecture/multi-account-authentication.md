# Multi-Account Authentication Architecture

## Status

Design proposal only. No production database, authentication settings, published website, or existing source files have been changed.

## Requirements

- Allow different accounts to share the same contact email address.
- Allow different accounts to share the same contact phone number.
- Keep usernames unique.
- Keep passwords independent per account.
- Let a user enter an email address or phone number, choose the matching username when more than one account is associated, and then verify that account's password.
- Do not require an OTP in the account-discovery or password-login flow.
- Preserve account-specific user IDs, profiles, records, RLS, and storage ownership.

## Current Constraints Found

- Supabase Auth has a partial unique index on `auth.users.email` for non-SSO users and a unique index on `auth.users.phone`.
- The existing `profiles.id` is tied to `auth.users.id`; application data and RLS policies use that identity as the account boundary.
- `public.account_contacts` currently stores one phone number per user and has `user_id` as its primary key. It does not store email addresses.
- Current sign-in resolves an email directly through Supabase Auth, resolves phone numbers through `account_contacts`, and resolves usernames through `profiles`.
- Supabase browser auth now uses sessionStorage, scoped to each browser tab. The account switcher stores only account IDs and email labels in that tab's sessionStorage; it does not persist bearer tokens in localStorage. Switching accounts re-authenticates in the current tab.\n- Independent tab sessions are intended: Tab A can remain signed into Account A while Tab B uses Account B, and separate tabs may also use the same account. Signing out in one tab must not revoke the other tab's local session.
- Existing Google OAuth and password recovery depend on Supabase Auth's identity/email model.

## Recommended Architecture

Do not remove or weaken Supabase Auth's unique indexes. Do not create custom password hashes or store plaintext passwords.

Use a server-mediated account identity layer:

1. Keep each account's immutable Supabase Auth user ID as its application identity. This preserves existing foreign keys and RLS ownership.
2. Introduce a private contact-identity table that can associate multiple accounts with the same normalized email address or phone number. Store verification state and timestamps separately for each account/contact association.
3. Give each account a unique internal authentication principal that is not the user's shared contact address. Supabase Auth continues to own password hashing, password verification, session issuance, and JWTs.
4. Resolve a submitted email/phone on the server to a small, rate-limited list of account usernames. Do not return email addresses, phone numbers, user IDs, or other account metadata.
5. After the user selects a username, verify the password against that account's internal Supabase Auth principal using Supabase Auth. Return only the resulting session.
6. Keep service-role credentials server-only. Never trust client-supplied user IDs or metadata to choose the account after login.
7. Preserve OAuth only after a separate identity-linking design is implemented and tested. Google OAuth's email-based linking cannot safely be assumed to distinguish accounts that intentionally share an email.
8. Rework password recovery so it targets a specific selected account and its verified contact method. The current reset-by-email flow cannot safely identify one account when an email is shared.

## Important Security Trade-Off

Showing usernames before password verification reveals that an email address or phone number is associated with those usernames. This is an account-enumeration surface. The user explicitly requested this behaviour and no OTP in this login flow. Mitigations should include strict server-side rate limits, abuse monitoring, generic failure messages, CAPTCHA or equivalent bot controls where practical, and returning only the minimum account labels. These controls reduce risk but do not eliminate the disclosure inherent in the requested UX.

## Migration And Rollout Plan

1. Inventory every authentication-dependent path: signup, email confirmation, phone capture, username lookup, login, recovery, OAuth, account switching, session refresh, profile creation, and account deletion.
2. Audit every RLS policy, trigger, function, and Storage policy that relies on `auth.uid()`. Keep the existing user ID as the ownership key.
3. Design a reversible contact-identity migration. Backfill current emails from Auth and phones from `account_contacts` without exposing contact values to the browser.
4. Design internal auth principal assignment for existing accounts and a compatible path for new signups. Do not rewrite existing Auth identities until a tested migration and rollback plan exist.
5. Implement server-only discovery and password verification, then the account-selection UI.
6. Keep account-switcher metadata tab-scoped and never persist access or refresh tokens in localStorage. Require re-authentication when switching to a remembered account in the current tab.\n7. Verify two-tab isolation, including same-account sessions, different-account sessions, token refresh, OAuth callback handling, and sign-out in one tab.\n8. Add automated tests for cross-tab session isolation and RLS isolation.
7. Add automated tests for duplicate email, duplicate phone, unique email, unique phone, username login, wrong passwords, recovery, OAuth, and cross-account RLS isolation.
10. Run a staging migration and end-to-end tests before any production migration or deployment.

## Explicitly Out Of Scope Until Separately Designed

- Removing Supabase Auth's uniqueness constraints.
- Deleting or recreating existing Auth users.
- Changing existing profile IDs or foreign keys.
- Disabling Google OAuth without a replacement plan.
- Deploying an untested migration to the production database.
- Publishing the authentication changes before end-to-end verification.

## Current Findings Requiring Attention

The Supabase security advisor also reports an existing SECURITY DEFINER view, three SECURITY DEFINER RPC functions executable by authenticated users, and leaked-password protection disabled. These are existing findings, not changes made as part of this proposal. They should be reviewed separately so the authentication work does not silently broaden their privileges.
