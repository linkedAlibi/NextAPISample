# Coherta LinkedIn dashboard data sources

The dashboard API is implemented at `GET /dashboard/linkedin?scope=personal|company&days=30`.

## Metrics and posts

- Posts and current counts: `crm_users_posts`
- Impression history: `crm_users_posts_impressions`
- Reaction history: `crm_users_posts_reactions`
- Person-level reactions and comments: `crm_users_posts_reaction_list`
- LinkedIn connection state: `crm_user_linkedin.status`

## People who engaged

People are grouped from `crm_users_posts_reaction_list` by participant/scrambled profile and returned with:

- Profile name, image, LinkedIn URL, and title/tagline
- Total engagements
- Reaction count
- Comment count
- Most recent engagement timestamp
- Company when the profile is connected to participant/company records

`participants_linkedin_scrambled` supplies the name, profile URL, image, and title for reactions where `participant_id` is not resolved yet.

## Remaining optional enrichment

Some scrambled profiles have no resolved `participant_id`. Their title/tagline is available, but company cannot always be returned as a separate verified field. Resolving `participants_linkedin_scrambled.participant_id` during collection would allow consistent company joins through `company_participants` and `company_names`.

## Company-page data

Company scope is page-specific and uses these dedicated sources:

- Available pages: `crm_user_pages` joined to `crm_pages`
- Page analytics and follower totals: `crm_pages_analytics`
- Company posts: `crm_pages_posts`
- Per-post and daily performance: `crm_pages_posts_performance`

The requested `company_id` must belong to the authenticated user through `crm_user_pages`. Personal `crm_users_posts` data is never used for company scope.

## Company follower profiles

Company "Your audience" data comes from `crm_pages_followers`, filtered by the selected `page_id`. Follower profiles join through `participant_id` to `participants_linkedin`, with tagline and company enrichment from the participant/company records when available.

The follower count remains sourced from the selected page's latest `crm_pages_analytics.total_followers` value. The audience list can be shorter because it only includes follower profiles collected in `crm_pages_followers`.
## Impression reconciliation

Period impressions are calculated from positive day-to-day deltas in `crm_users_posts_impressions` across all tracked posts, including posts published before the selected range. This is materially different from summing current lifetime impressions for posts published during the range.

A difference from LinkedIn's native 28-day number can remain if a snapshot was missed, data collection is delayed, LinkedIn applies a rolling-hour window rather than calendar dates, or LinkedIn revises its own analytics after collection. The API can only report impressions present in the collected snapshots.
