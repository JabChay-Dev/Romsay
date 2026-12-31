# Maintaining the support directory

The [directory](../src/features/support/SupportDirectory.jsx) reads the [public catalog](../src/features/support/catalog.js) in the browser. Changes require a frontend deployment. Search and filter values stay in the current page.

## Reviewing a listing

1. Check provider identity, services, contact destinations and permission to list individual professionals. Use official sources and an independent confirmation channel. Keep private evidence, consent records and staff notes outside the repository.
2. Record public details and the actual check date in the catalog. Use a local Cambodian phone number, an HTTPS source, English and Khmer search descriptions, and existing label keys. List only confirmed languages. Set `phoneService` only for the service available by phone.
3. Have a second reviewer check the contact details and bilingual wording. A source check does not establish credentials, fees, availability or quality of care.
4. Run `npm test` and `npm run build`. Check the result count, Khmer and English queries, combined filters, empty results, keyboard navigation and phone layout. Inspect call, email and website destinations without placing unsolicited calls.

## Expiry and corrections

Listings expire 90 days after midnight in Cambodia on the check date. The directory refreshes every minute and on window focus. A future or invalid date also hides a listing. Review dates regularly and reconfirm details before updating them.

Remove a suspected misdirected contact promptly and redeploy. Restore it only after confirmation. Keep emergency guidance separate from directory results. Sora links to the live directory so provider contacts have a single source.

[Catalog tests](../src/features/support/catalog.test.js) cover contact formats, bilingual labels, combined service filters and the expiry boundary.
