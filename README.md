# Brandon and Ashley's wedding site

Double-click `index.html` to see the site in your browser. It works before any of the setup below, but answers aren't saved until step 2 is done.

## 1. Add your photos

1. Save each photo as a JPG, 2400 x 1600 pixels and under 1 MB. Four to six photos is ideal.
2. Name them `us.jpg`, `photo2.jpg`, `photo3.jpg` and so on (all lower case), and put them in the `images` folder, replacing the ones there.
3. Open `photos.js`. Delete the line for any photo you don't have, or copy a line to add another.
4. Refresh the page.

If faces are cut off in a photo, change that photo's `focus` in `photos.js`. The first number moves the view across and the second moves it down. For example, `"50% 20%"` shows more of the top. The time each photo stays up is at the bottom of the same file.

## 2. Connect the Google Sheet

1. Make a new Google Sheet and name it something like "Wedding answers".
2. In the sheet, open **Extensions > Apps Script**.
3. Delete what's in the editor, paste in everything from `google-sheet/Code.gs`, and save.
4. Choose `setup` in the menu beside **Run**, then press **Run**. Google asks for permission. Because it's your own script, you may see "Google hasn't verified this app". Choose **Advanced**, then continue to your project.
5. Check the sheet. It should now have an **Answers** tab and a **Totals** tab.
6. Back in Apps Script, choose **Deploy > New deployment**, then pick **Web app** as the type.
7. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Press **Deploy**.
8. Copy the web app link. It ends in `/exec`.
9. Paste it between the quotes in `config.js` and save.
10. Open the site, send a test answer, and check that it shows up in the sheet. Then delete that row.

If you ever change `Code.gs`, go to **Deploy > Manage deployments**, press the pencil, and choose **New version**. That keeps the same link.

## 3. Put it online with GitHub

1. Open this folder in VS Code.
2. Open **Source Control** on the left and press **Publish to GitHub**. Choose a **public** repository, because free GitHub accounts can only host sites from public ones.
3. On github.com, open the repository, then **Settings > Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
5. After a minute or two, your link appears at the top of that page. It looks like `https://your-username.github.io/wedding-website/`.

To change the site later, edit the files, then commit and push from Source Control.

## Good to know

- Anyone with the link can open the site, and anyone can see the files on GitHub, including your photo. Answers go only to your Google Sheet, never to GitHub.
- The wording is all in `index.html`, except the short message after each button, which is at the top of `script.js`.
- Colours are at the top of `styles.css`. The swan painting is a picture, `images/swans.webp`, so changing the ivory there means its edges will no longer blend in.
- Someone who changes their answer on the same device and browser updates their own row. On a different device, it adds a new row.

Fonts: IM Fell Double Pica and EB Garamond, both under the SIL Open Font License.
