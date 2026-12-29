# Who can sign up and post

By default anyone can read the feedback space, register with email and post, and visitors
without an account can post too (their posts wait for approval). This guide shows the settings
that narrow this down, for example to "only people who bought my product" (upstream #30).

## The settings

| Setting | Where | Effect |
| --- | --- | --- |
| Private feedback space | Site settings › General › Privacy | Only signed-in people see boards, posts and the roadmap; RSS, sitemap and search engines get nothing |
| Anonymous feedback | Site settings › General › Moderation | Off: only signed-in people can post |
| Feedback approval | Site settings › General › Moderation | Posts wait for a moderator: always, only anonymous ones, or anonymous ones plus the first posts of each account |
| Approve new accounts | Site settings › General › Moderation | Sign-ups by email or OAuth wait until an admin approves them in Moderation › Users |
| Email registration | Site settings › Authentication | Anyone, no one, or only addresses from listed domains (e.g. `example.com`) |
| Login only with OAuth | Site settings › General | Hides email login and registration; people sign in with an OAuth provider |
| Invitations | Site settings › Invitations | Sends a sign-up link to listed addresses; invited people are active right away |
| SAML / LDAP | Site settings › Authentication, see [sso.md](sso.md) | People sign in with their company account; *auto-create* off lets in only people who already have an account |
| Widget sign-in | Site settings › Widget, see [widget.md](widget.md) | Your own app signs its users in (signed token); *Create an account for new visitors* off lets in only known accounts |

Moderators and admins always see everything and their posts never wait for approval.

## Recipes

**Only customers of my product.** Your app already knows who bought it, so let it vouch for them:

1. Turn on the private feedback space and turn off anonymous feedback.
2. Email registration: *No one can register with email*. Remove OAuth providers (or keep only
   the one your customers sign in with at your app).
3. Turn on the widget and sign your logged-in customers in with a token from your server
   ([widget.md](widget.md), step 3). Only people your server issues a token for get in; the
   license or purchase check stays in your app.

Without a widget, invite your customers instead: paste their addresses into Site settings ›
Invitations (for example one batch per release). There is no API for invitations yet.

**Only employees.** SAML or LDAP with *auto-create* on, email registration *No one*, private
feedback space on. Or, without single sign-on: email registration limited to your company domain.

**Public, but no spam.** Keep everything open, set feedback approval to *anonymous feedback and the
first posts of each account* and choose after how many approved posts an account is trusted.
Posts sent through the website form also pass a honeypot and a minimum fill time.

**Moderated community.** Approve new accounts on: anyone can register, but an account can only
be used once an admin approved it.

## What Astuto does not do

There is no call to an outside server during sign-up (such as checking a license key). Keep that
check in your own app and let it sign people in through the widget, or invite the people it approved.
