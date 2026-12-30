# Product Recall Check

Check the products in your notes against official U.S. recall lists — without sending your product names anywhere.

Keep a stock list, a resale list or a supplier sheet in your Obsidian vault? This plugin downloads public recall lists from the U.S. Consumer Product Safety Commission (CPSC) and openFDA (food and drug recalls), matches them against the products you keep in your vault entirely on your device, and writes the answer into your note or shows it in a sidebar table. Your product names never leave your computer or phone; only the public recall lists are downloaded, and a slim copy of the lists (about 2.5 MB) is kept on your device so repeat checks within a few hours do not download them again.

Checks cover recalls from the last 12 months. A "no match" result means no matching recall from the last 12 months was found in the CPSC and openFDA lists checked — it does not show that a product is safe, and older recalls are not covered. Always confirm with the official notice linked in the results.

## Free

- Check one product at a time from the command palette, by name, model or UPC. Select the text in a note, or type the product in a dialog.
- See the recall number, the date, the reason and a link to the official record. Consumer product recalls also show the remedy, such as a refund. FDA records do not have one.
- One-click **Insert callout** puts the result into your note as a Markdown callout.
- A **Product Recall Check** sidebar view shows the result as a small table, with confirmed matches and possible matches shown separately.

## Pro: $12, one payment

> Buy Pro at https://buy.polar.sh/polar_cl_plBFTbsO85uwBj34BWSl37xtD5rTUtPBEvDSu12gtqp — $12 USD, one-time payment, no subscription. Polar is the merchant of record. All Free features stay free. 14-day refund, no reason needed; license and refund terms: https://signaldata-lab.pages.dev/terms

- **Check product table in current note (Pro)**: check a whole product table in one go. The table needs a column called name, brand, model or UPC. One table per note: when a note has more, the first one is checked and the answer says so.
- Get the answer below the table. The next check replaces it.
- See what is new since you last ran the check: new recalls are named in the note and marked `[NEW]` in the sidebar. An automatic check does not clear this. It stays until you run the check yourself.
- Repeat the check about once an hour while Obsidian is open (off by default; you turn it on in the settings and can turn it off again). A new recall brings a message that stays until you click it. A note that is open in a tab is not changed, and a renamed note keeps its history.

Try the free check in your own vault before you buy.

## What you should know first

- **Payment:** the Pro features need a license key, sold through Polar for $12 USD as a one-time payment (no subscription; Polar Software, Inc. is the merchant of record). Buy at https://buy.polar.sh/polar_cl_plBFTbsO85uwBj34BWSl37xtD5rTUtPBEvDSu12gtqp — the free check needs no payment.
- **Refund within 14 days, no reason needed.** Reply to your order confirmation email within 14 days of buying. You get the full amount back, including tax, on the card or account you paid with. The key then stops working, the free check stays, and the answers already in your notes stay. License and refund terms: https://signaldata-lab.pages.dev/terms
- **Account:** none. No API key either.
- **Network use:** the plugin downloads the recall lists from `www.saferproducts.gov` (CPSC) and `api.fda.gov` (FDA) and compares them on your device. **Your product names, UPCs and notes are not sent anywhere.** With Pro, your license key is sent to `api.polar.sh` when you press Verify, each time you run the Pro table check, and about once a day while automatic re-checking is on. Nothing is downloaded when the plugin loads.
- **Telemetry:** none.
- **Source code:** Closed source (compiled bundle only; proprietary license). Source review inquiries can be opened via GitHub Issues.
- **License:** proprietary, all rights reserved (SignalData Lab). See the LICENSE file.
- **Cache:** a slim copy of the downloaded lists (about 2.5 MB) is kept on this device, outside your vault and not synced: for up to 6 hours on desktop and 24 hours on mobile. You can clear it in the settings.
- **Pro prompts:** the settings tab, the sidebar, the result window and the locked Pro command show a static link to buy Pro (the link above). Nothing for it is loaded from the internet.

## How a check works

- The plugin downloads the official CPSC and FDA recall lists for the last 365 days and matches each product on your device by name, brand, model or UPC.
- Only the lists are downloaded; the search runs locally, so a product name never leaves your vault.
- The search is by text across the product name and description, brand, manufacturer, importer, distributor and FDA drug label names. A product found only in an importer, distributor or drug label name is shown as a **possible match**, not a confirmed match. If the brand you named is the brand or maker on a drug label, or in an importer or distributor name, it counts as a match.
- If a list cannot be read, the product is shown as **Not checked**, never as "no match". This includes the case where the CPSC search answers with an error record instead of recalls: the list is asked again and the record is never shown as a recall. An automatic check then leaves the last answer in your note and tries again about an hour later.
- Results only count recalls of the brand you named; recalls of other brands are left out and said so.
- When a recall writes a name another way ("bedrails" / "Bed Rails"), has the brand and the product written apart ("J. Crew" and "Sweaters"), or writes a company with another legal form or country, the result shows a note saying so: in the result window, the sidebar, the inserted callout and below the table in the note. For another legal form or country the note reads: "The same name with another legal form or country, so it can be another company."
- A company with two names ("Oakmere, Inc. d.b.a. Fernway Labs") is found by each name, and a legal form glued to the name ("Shandong Ling Xian Food CoLTD", "NorthStar RxLLC") is read. Before 0.1.8 such a company name was not found.
- Two names of one company ("dba", "d/b/a", "d.b.a." and "doing business as") are both read, with or without a product after them: "Goplus Corporation dba Costway" and "Oakmere Inc dba Fernway lamp" are found, and a product that the recall does not name is left out ("Oakmere Inc dba Fernway kettle" does not show Fernway lamps). The second name also counts in a brand column ("high chair" next to brand "Goplus Corporation dba Costway"). Before 0.1.9 "dba" without dots was taken as part of the first name, and a product put after "d.b.a." in one box was ignored.
- A product table row that has only a SKU and no name, brand, model or UPC is shown as **Not checked**, and the other rows are still checked. Before 0.1.10 such a row could stop the whole table check.
- FDA recalls that carry no recall number (the FDA data writes N/A) are treated as recalls without a number: two of them are not merged into one, a new one is reported as new, and it has no link. Before 0.1.6 one of two N/A recalls in a list could be dropped, a new one was not reported and its link was empty.
- A product name of seven words or more that finds no match is shown as **Not checked**, and its row is still remembered, so the first recall that later appears for it is reported as new. Before 0.1.7 such a row left no state and its first recall was not reported.
- The shared recall engine also reads FDA medical device recalls. With a device list, a barcode next to a recall that lists a very long string of serial numbers no longer ends the check with an error. This plugin's own checks use the CPSC and FDA food and drug lists.

## Limits

- "No match" does not show that a product is safe. It means that no recall with these words was found in the period and lists named in the answer.
- A match is by text. Compare brand, model, dates and lot codes with the official notice before you act.
- The lists are in English, so enter the English product name. A name in another alphabet is shown as "Not checked".
- Use short names. "Dresser" finds recalls that a full shop title misses.
- Brand and product may stand in one box: "J. Crew sweater" also finds a recall that says "J. Crew" and "Sweaters" in different places. This is always a **possible match**, never a confirmed match, and the result says so. The brand may also come last ("sweater J Crew", "sweater by J Crew", "sweater JCrew"); this is always a possible match too. For food this works only when the record marks the brand, for example on the label or as the name of the company, so put the brand first there: "cheese Great Value" is not found, while "Great Value cheese" is. A name with other words in it, such as a color or a size ("J. Crew blue wool sweater"), can still be missed.
- With a brand column, the brand may stand in the name again: "J. Crew sweater" next to the brand "J. Crew" gets the answer of "sweater". When the brand is taken out, a name of six words or fewer is still checked.
- The brand column may hold a company as an invoice prints it: "Oakmere Foods Inc" also finds "Oakmere Foods, Inc." When only the legal form or the country behind it differs, such as "Inc." and "LLC", the answer is a **possible match** and the result says to check that it is the same company. Of a company with two names ("Oakmere, Inc. d.b.a. Fernway Labs") each name is found. A shorter or longer company name is not taken as the same. The same works in one box, alone or with the product behind it, in the free single check too: "Oakmere Foods Inc", "Oakmere Foods Inc rice", "J Crew Group LLC", "Giant Bicycle Inc bicycle". There the legal form is needed, because only it shows that the name is a company, and the answer is always a **possible match**. Two names of one company work without it, with or without a product: "Oakmere dba Fernway", "Oakmere Inc dba Fernway lamp". When a recall gives only the first name, the plugin cannot always tell where the second one ends, and then it shows the recall whatever the product is.
- The company rule needs a legal form ("Inc.", "LLC", "Ltd."): a company name without one ("Oakmere Foods") cannot be told apart from a product name and is not searched as a company. A name with another word in the middle ("J. Crew blue wool sweater") can still be missed, and typing errors are not corrected. A legal form glued to the name ("CoLTD", "RxLLC") is read, and so is one written apart ("Rx LLC"). A legal form written throughout in capitals ("OAKMERE ZINC") is not split. A recall that names two companies joined by "dba" is not found by typing both names; type the second name alone. With a brand column that holds two names, the second name is not taken out of the product name again ("Costway high chair" next to brand "Goplus Corporation dba Costway"). A leading "The" is taken as part of the name ("The Coleman Company" and "Coleman Company" are not the same), and only 22 country names are known behind a legal form; cities and states are not.
- Dots, spaces and hyphens may differ: "bedrails" also finds "Bed Rails", and "JCrew" also finds "J. Crew". The result then shows how the recall writes the name. Typing errors are not corrected.
- With the brand last, two-letter brands ("dryer GE", "RH") and brands made only of everyday words ("lamp American Play") are not found. Put the brand first ("GE dryer") instead.
- Few consumer product recalls list a UPC (15 of 576 in the 12 months to December 2026), so search by name and brand too.
- Not covered: vehicle recalls (NHTSA), meat, poultry and egg products. Recalls older than 12 months are not checked.
- FDA lists are updated weekly. Do not use this plugin for emergency alerts or to track whether a recall has ended. It is not medical or legal advice.

Data provided by the U.S. Food and Drug Administration (https://open.fda.gov) and the U.S. Consumer Product Safety Commission. This is an independent plugin. It is not affiliated with or endorsed by these agencies or by Obsidian.

## License

Product Recall Check is proprietary software of SignalData Lab. See the LICENSE file.

## Help

Open an issue at https://github.com/woozi3747-ctrl/product-recall-check/issues.
