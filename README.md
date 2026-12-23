# Will your copier still scan to email in 2027?

From late January to mid-March 2027 Microsoft 365 switches off plain password sign-in for sending mail (SMTP AUTH Basic authentication), one organisation at a time. Copiers and printers that email scans with a password stop working, unless they can sign in with OAuth 2.0.

**Check yours: https://scan-to-email-check.pages.dev**

Type the model. You get whether the maker lists it for OAuth 2.0, which firmware it needs, and what to do if it can't switch. The model you type is not sent anywhere. The site counts opens and checks per day, without cookies.

## Dates, from Microsoft

- The switch-off starts toward the end of January 2027 and is planned to finish by mid-March: [post of 16 December 2026](https://techcommunity.microsoft.com/blog/exchange/reminder-smtp-auth-basic-authentication-will-be-disabled-by-default-soon/4583078), [message MC1603745, copy](https://mc.merill.net/message/MC1603745).
- An administrator can exempt up to 50 mailboxes until 31 March 2027 with [Microsoft's diagnostic](https://aka.ms/SMTPBasicAuthDiag).

## Where the answers come from

905 rows in `models.json`, read on 23 December 2026 from the makers' own pages:

- Brother: [European list](https://support.brother.com/g/b/oscontents.aspx?c=eu_ot&lang=en&ossid=42), [US list](https://support.brother.com/g/b/oscontents.aspx?c=us_ot&lang=en&ossid=42)
- Epson: [list](https://www.epson.eu/en_EU/faq/KA-02047)
- Konica Minolta: [notice (PDF)](https://www.konicaminolta.com/global-en/security/notices/pdf/OAuth2.0_support_notice_for_SMTP_authentication.pdf)
- Kyocera: [UK list](https://www.kyoceradocumentsolutions.co.uk/en/about-us/contact-us/press/kyocera-oauth2-authentication-support.html), [Australian list](https://kyoceradocumentsolutions.com.au/news/oauth2.0-authentication-support)
- Ricoh: [OAuth notice](https://www.ricoh.com/info/2025/0526_1), [encryption notice](https://www.ricoh.com/info/2025/1105_1)
- Xerox: [VersaLink A4](https://www.support.xerox.com/en-us/article/KB0431245), [VersaLink A3](https://www.support.xerox.com/en-us/article/KB0431243), [AltaLink](https://www.support.xerox.com/en-us/article/KB0431230), [B and C series](https://www.support.xerox.com/en-us/article/KB0431231)

HP and Canon publish a rule instead of a list. For Sharp, Lexmark, Toshiba and Fujifilm we found no list, so the answer is "unknown". Nothing here was tested on a real machine.

## Work on it

- `node test.js` runs the checks.
- `python -I build.py` writes `site/index.html`.

Wrong or missing model? [Open an issue](https://github.com/PurcarasPaul/scan-to-email-check/issues) with a link to the maker's page.

Not affiliated with Microsoft or any maker named here. The MIT licence covers the code. The model data are facts from the pages linked above.
