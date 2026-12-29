# Lampling

An original side-on 3D platformer for the browser, made with three.js. You are a small walking paper lantern who wakes lamp-flowers and brings the colour back, over seven worlds. Keyboard, gamepad or touch.

Play: https://lampling.camwow.tv

## Work on it

- `npm install`, then `npm run dev` to play
- `npm test` checks the rules and replays the levels (about ten minutes)
- `npm run build:site` makes the website in `site/`
- `npm run build` makes a single-file version, `dist/index.html`

## Release

`site/` is the website and is kept in Git on purpose: the server only copies files and needs no Node.js.

1. Change the source on a branch, run `npm run build:site`, and commit the source and `site/` together. Raise `version` in `package.json` and `package-lock.json` first: the title screen shows it, which is how a release is recognised on the live site. Open a pull request.
2. When the owner has approved it, merge it into `main`. That alone does not change the website.
3. Call the Plesk webhook URL of the repository. Plesk then pulls `main` and copies it to the server. The URL is kept out of this repository, because whoever has it can start a deploy.
4. Check that https://lampling.camwow.tv shows the new version.

To undo a release, `git revert` it, merge that, and call the webhook again.

## Plesk, once

1. Websites & Domains > lampling.camwow.tv > Git > Add Repository. Choose remote hosting and give `https://github.com/camdizzle/lampling.git` (a private repository needs the SSH address, `git@github.com:camdizzle/lampling.git`, and Plesk's public key under the repository's Settings > Deploy keys).
2. Branch `main`, automatic deployment, into the subdomain's own folder. That folder should hold nothing else. Leave the additional deploy actions off.
3. Hosting Settings of the subdomain: set the document root to that folder **plus `/site`**. Without this, visitors get the source and a blank page.
4. Turn on an SSL certificate (Let's Encrypt) and the redirect from HTTP to HTTPS before anybody plays: saved progress belongs to one exact address, and http and https count as two.
5. The webhook URL is under Git > Repository Settings. It is called by hand for each release and is not added to GitHub, so that nothing goes live by a push alone.
