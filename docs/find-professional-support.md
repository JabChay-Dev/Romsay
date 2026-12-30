# Find Professional Support

## Goal and first release

Someone in Cambodia can find an organization or individual professional offering a suitable service, see when a contact was checked, and reach out directly without an account. The first release covers discovery and contact. Booking, reviews, clinical recommendations, and in-app messaging can wait.

Use the current React and Vite homepage for the pilot. Keep the existing #support anchor and replace the coming-soon message with a compact directory. This keeps existing links working and lets people browse without another page load. Revisit a standalone page when the catalog needs shareable profiles or pagination.

## User journey

1. Select **Find Support** in the navbar or footer, or **Find Professional Support** in the feature card. Land on a bilingual section with a short explanation that Romsay does not monitor requests or provide emergency response. Place any locally reviewed urgent-help information above filters. Never publish an unconfirmed emergency number.
2. Browse all current listings immediately. Search by Khmer or English name, alternate spelling, place, or service. Filter by province or municipality, service, spoken language, in-person or remote access, and organization or individual. Keep secondary filters collapsible on mobile. Show a result count and Clear all.
3. Compare cards showing name, provider type, services, location or remote coverage, languages, fee information, and the most recent check for the primary contact. Expand details for hours, eligibility, accessibility, directions, and additional channels. Label unknown costs “Ask about fees.” Distinguish interface language from languages spoken by the provider.
4. Choose Call, Email, or Visit website. Show the actual destination and a copy option for phone numbers. Display the check date beside each channel. Explain that a contact check confirms the destination only. It does not guarantee credentials, availability, or quality of care.
5. If nothing matches, offer to remove a filter or show remote options explicitly. If the whole catalog is unavailable, explain that contacts are being updated. Keep reviewed urgent-help information independent of results.

## Data and publication

Start with a reviewed static catalog. Ship only public fields in src/data/support.json. Keep evidence, staff notes, and consent records outside the public repository and build.

| Record | Fields |
| --- | --- |
| Provider | Stable ID, organization or individual, Khmer and English display names where available, aliases, professional role, public source URL |
| Service | Provider ID, service category, location and coverage, delivery mode, languages, audience, fees, hours, public address, access notes |
| Contact | Applicable service IDs, channel type, display value, normalized destination, checked date, review due date |
| Private review log | Record ID, evidence of role and contact ownership, publication permission, reviewer, decision, correction history |

Keep filters tied to the same service. A provider with English-only remote sessions and Khmer-only in-person sessions must not match a search for remote Khmer sessions. Match any selected value within a filter and all active filters together. Normalize Unicode and whitespace, support Khmer substring search without requiring spaces, and sort matching providers alphabetically in the chosen language.

### Verification workflow

- Assign a directory editor and a backup reviewer before collecting entries. Begin with a small pilot covering both provider types and more than one location. Describe coverage honestly.
- The editor checks official sources and confirms each public channel with the provider through an independently established route. Confirm service details and permission to list individual professionals. Verify claimed roles against appropriate documentation with local expertise. Omit unsupported claims and hold listings whose identity or role remains unclear.
- A second reviewer checks evidence and bilingual wording before publication. Publish only approved entries with at least one current channel. Use “Contact checked” with a date. Avoid a general verified badge.
- Proposed pilot schedule: review due dates weekly and reconfirm every 90 days. Hide expired channels at display time and remove affected services when no valid channel remains. Recheck on page focus and rebuild after changes. Assign responsibility for redeploying urgent corrections.
- Provide **Report incorrect information** through a monitored mailbox with the listing ID prefilled. Ask only for the incorrect field and discourage sharing personal health details. Quarantine suspected misdirected contacts immediately upon review, investigate, then require fresh confirmation before restoring them.

## Delivery sequence

| Step | Owner | Work and exit criteria |
| --- | --- | --- |
| 1. Prepare content | Directory editor and Cambodian language reviewer | Agree service labels, translate controls and fallback copy, establish a reporting mailbox, and complete an end-to-end review of one organization and one professional. |
| 2. Build the catalog | Frontend developer | Add src/lib/support.js for validation, filtering, and expiry. Add a prebuild check in package.json for duplicate IDs, broken references, unsafe URLs, missing dates, and invalid destinations. Use fictional fixtures only in tests. |
| 3. Connect discovery | Frontend developer | Keep SupportBanner.jsx as the #support wrapper. Replace #support-note with a link to #support-directory and render SupportDirectory, SupportFilters, and ProviderCard below the introduction. Update Features.jsx and FeatureCard.jsx to support an optional link. Keep Navbar.jsx and Footer.jsx links intact. Reuse existing CSS variables and responsive styles. |
| 4. Review the pilot | Editor, reviewer, and QA | Check every public channel, confirm Khmer rendering and translations, test corrections and expiry, and verify the production build. Publish only after a named editor accepts ongoing ownership. |

Steps 1 and 2 can run together. A static catalog requires a deployment for corrections. Move to a managed publishing system if editors need to withdraw entries independently.

## Release checks

- Run Node tests for Khmer and English queries, mixed service combinations, missing fields, expiry boundaries, and removal of the last valid channel. Run npm run build and inspect the production preview.
- Test a narrow phone viewport, keyboard-only navigation, visible focus, screen-reader result counts, long Khmer names, and 200% zoom. Confirm every entry point reaches the directory and filters can be cleared.
- Verify phone links use international dialing format, email links use the displayed address, and external websites use HTTPS. Check link destinations without placing unsolicited calls.
- Keep searches and filters in memory. Exclude them from URLs, storage, analytics, and logs. Avoid embedded third-party maps and trackers. Check network traffic during search and filtering.
- Ask Khmer and English readers to find an appropriate contact and explain what the check date means. Track pilot quality through task completion, overdue contacts, and correction turnaround. Do not infer treatment outcomes from clicks.
