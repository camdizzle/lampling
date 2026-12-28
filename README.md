# Lampling

An original side-on 3D platformer for the browser, made with three.js. You are a small walking paper lantern who wakes lamp-flowers and brings the colour back, over three worlds. Keyboard, gamepad or touch.

Play: https://lampling.camwow.tv

## Work on it

- `npm install`, then `npm run dev` to play
- `npm test` checks the rules and replays the levels (about ten minutes)
- `npm run build:site` makes the website in `site/`
- `npm run build` makes a single-file version, `dist/index.html`

## Release

`site/` is the website and is kept in Git on purpose: the server only copies files and needs no Node.js.

1. Change the source, run `npm run build:site`, and commit the source and `site/` together.
2. Push to `main`. Plesk is told by a webhook and copies the repository to the server. **A push to `main` is a release.**

To undo a release, `git revert` it and push.

## Plesk, once

1. Websites & Domains > lampling.camwow.tv > Git > Add Repository. Choose remote hosting and give `https://github.com/camdizzle/lampling.git` (a private repository needs the SSH address, `git@github.com:camdizzle/lampling.git`, and Plesk's public key under the repository's Settings > Deploy keys).
2. Branch `main`, automatic deployment, into the subdomain's own folder. That folder should hold nothing else. Leave the additional deploy actions off.
3. Hosting Settings of the subdomain: set the document root to that folder **plus `/site`**. Without this, visitors get the source and a blank page.
4. Turn on an SSL certificate (Let's Encrypt) and the redirect from HTTP to HTTPS before anybody plays: saved progress belongs to one exact address, and http and https count as two.
5. Git > Repository Settings: copy the webhook URL. On GitHub, Settings > Webhooks > Add webhook: paste it and choose just the push event. If GitHub reports a certificate error, Plesk itself needs a valid certificate.
