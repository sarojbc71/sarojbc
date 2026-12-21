# Contact form → Google Sheet

Every enquiry from the contact form is emailed to info@sarojbc.com (as before)
and also added as a row in a Google Sheet.

How it flows: contact form → `contact.php` on Hostinger → Google Apps Script web
app → new row in the **Leads** tab.

## Files

- `sarojbc-leads-template.xlsx`: the sheet template, with the Leads, Lists and
  How it works tabs, status dropdowns and colours.
- `Code.gs`: the Apps Script that receives enquiries and writes the rows.
- `sheets-config.example.php`: the server settings file to copy onto Hostinger.

## Setup (about 10 minutes, once)

1. **Make the sheet.** In Google Drive: New → File upload →
   `sarojbc-leads-template.xlsx`. Open it, then File → Save as Google Sheets.
   Use that Google Sheets copy from now on.
2. **Add the script.** In the sheet: Extensions → Apps Script. Delete what is
   there, paste all of `Code.gs` and save.
3. **Run setup.** Pick `setup` in the function menu and press Run. Allow the
   permissions Google asks for. Back in the sheet, type a long random secret
   (at least 16 characters) when asked, and keep it for step 5.
4. **Deploy.** In Apps Script: Deploy → New deployment → type Web app.
   Execute as **Me**, Who has access **Anyone**. Copy the web app URL (it ends in
   `/exec`). Opening that URL in a browser should show
   `{"ok":true,"service":"sarojbc leads"}`.
5. **Connect the website.** In Hostinger's File Manager, create
   `sheets-config.php` in the folder **above** `public_html`, not inside it. Use
   the contents of `sheets-config.example.php`, with your URL and secret filled
   in.
6. **Test.** Send the contact form on sarojbc.com. A new row should appear in
   Leads with the Status set to New.

## Notes

- If the sheet is down or not set up, the email still goes out and the visitor
  still sees the success screen.
- If you change `Code.gs`, deploy a new version (Deploy → Manage deployments →
  Edit → New version) so the same URL keeps working.
- Don't rename the Leads tab or reorder columns A–I: the script writes by
  position. You can add your own columns after K.
