# How to upload APS T-CAM to GitHub and put it online with Vercel

You do not need to install anything on your computer. Everything happens in your web browser.
It takes about 15 minutes the first time.

---

## Part 1: Unzip the file

1. Download `aps-tcam-australia-v1.0.0.zip`.
2. Double-click it to unzip. You get a folder called `aps-tcam-australia`.
3. CHECK: open the folder. You should see `package.json`, `README.md` and folders called `src`, `docs`, `scripts`, `tests` and `public`.

## Part 2: Create the repository on GitHub

1. Go to https://github.com and sign in.
2. Click the **+** at the top right, then **New repository**.
3. Repository name: `aps-tcam-australia`
4. Choose **Private**.
5. Leave all the "Add ..." options unticked.
6. Click **Create repository**.
7. CHECK: you see a page called "Quick setup".

## Part 3: Upload the files

1. On the "Quick setup" page, click the link **uploading an existing file**.
2. Open the unzipped `aps-tcam-australia` folder on your computer.
3. Select **everything inside it** (on Mac: Command + A; on Windows: Ctrl + A) and drag it into the GitHub page.
   Drag the contents, not the folder itself.
4. Wait until every file has finished uploading.
5. In "Commit changes", type: `Version 1.0.0`
6. Click **Commit changes**.
7. CHECK: the repository page shows `package.json` and `README.md` at the top level, and the README text appears below the file list.

About the hidden file `.gitignore`: Mac and Windows hide files whose names start with a dot, so it may not upload by dragging. That is fine for now. If you want it: in GitHub click **Add file > Create new file**, name it `.gitignore`, paste the contents of the `.gitignore` file from the zip (open it with TextEdit or Notepad), and click **Commit changes**.

## Part 4: Put it online with Vercel (free plan)

1. Go to https://vercel.com and sign in with GitHub.
2. Click **Add New...**, then **Project**.
3. Find `aps-tcam-australia` in the list and click **Import**.
   If it is not listed, click **Adjust GitHub App Permissions** and give Vercel access to the repository.
4. Leave every setting as it is. Vercel recognises it as a Next.js app.
5. Click **Deploy** and wait about 1 to 2 minutes.
6. CHECK: you see "Congratulations" and a preview picture. Click **Continue to Dashboard**, then **Visit**.

## Part 5: Check the app (on your phone)

Open the Vercel web address on your phone.

1. CHECK the map: it shows Australia with a numbered circle over NSW. Tap it to zoom in until red dots appear. Tap a dot: a panel shows the road, source and last checked date.
2. CHECK the demo: tap **Live Journey**, then **Try a demo drive**. Within about 20 seconds the next camera counts down, a voice announces it, and then "Last passed" fills in.
3. CHECK live mode (as a passenger or when stopped): tap **Start live journey** and allow location. The top line should say "GPS good".
4. CHECK coverage: tap **Coverage**. It lists each state and the South Australian Safe-T-Cam sites.

To install it like an app on iPhone: open it in Safari, tap the Share button, then **Add to Home Screen**.

## Updating to a new version later

When you get a new zip:

1. Unzip it.
2. In your GitHub repository, click **Add file > Upload files**.
3. Drag in everything from inside the new folder. GitHub replaces files with the same name.
4. Commit with the version number, for example `Version 1.1.0`.
5. Vercel updates the website automatically within about 2 minutes.

If a new version removes a file, the release notes will tell you which file to delete in GitHub.

## If something goes wrong

- **Vercel shows "Build failed"**: open the failed deployment, click **Building**, copy the red error lines and send them to Claude.
- **The map is grey or blank**: check the phone has internet. The map tiles come from OpenFreeMap.
- **"Location permission was refused"**: on iPhone open Settings > Privacy & Security > Location Services > Safari Websites and choose "While Using the App", then reload the page.
