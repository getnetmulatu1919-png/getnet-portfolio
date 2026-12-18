# Getnet portfolio: how to publish and share

This folder is a static website (no server needed). `index.html` must stay at the top level.

## Publish on GitHub Pages (free link)
Do this on a computer. Phone browsers cannot upload folders to GitHub.
1. Unzip the file. You should see `index.html`, `zemen.html` and the folders `css`, `js`, `images`.
2. Sign in at github.com (account: getnetmulatu1919-png). Click **New repository**.
3. Name it `getnet-portfolio`, choose **Public**, click **Create repository**.
4. Click **uploading an existing file**. Drag in everything that is *inside* the unzipped folder (not the folder itself). Wait for the upload, then click **Commit changes**.
5. Open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
6. Wait 1 to 3 minutes and refresh. Your link will be:
   `https://getnetmulatu1919-png.github.io/getnet-portfolio/`

Shorter link: name the repository `getnetmulatu1919-png.github.io` instead. The link becomes `https://getnetmulatu1919-png.github.io/`.

## Update your existing Netlify site (same link)
- **Quick way:** Netlify > your site `getnet19-portfolio` > **Deploys**. Drag the unzipped folder onto the deploy box.
- **Automatic way:** Site configuration > Build and deploy > **Link repository**, pick your GitHub repo, leave build command empty and publish directory as `.` . Every future GitHub upload updates the site.

## Make the contact form deliver to Gmail
- **On Netlify:** it works automatically. Open the site's **Forms** tab, then **Form notifications**, and add an email notification to getnetmulatu1919@gmail.com.
- **On GitHub Pages:** create a free form at formspree.io, copy its address (like `https://formspree.io/f/abcdwxyz`) and paste it into `formEndpoint` in `js/config.js`. Without it, the button opens the visitor's email app instead.

## Change things later
- Links, email, ID and section: `js/config.js`
- Project text: top of `js/main.js`
- Texts in both languages: `js/i18n.js`
- Photos: replace files in `images/` and keep the same names.
