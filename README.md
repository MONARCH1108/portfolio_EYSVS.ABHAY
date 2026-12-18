# MONARCH Portfolio

A responsive single-page portfolio for E.Y.S.V.S Abhay, AI & Full-Stack Engineer. The Work, Stack, About, Experience, Certificates, Events, and Contact views load their content from JSON.

## Run locally

JSON is fetched by the browser, so open the page through HTTP instead of double-clicking `index.html`:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000` from this folder.

## Project structure

```text
index.html
styles.css
js/app.js
data/
  profile.json
  projects.json
  skills.json
  experience.json
  certificates.json
  events.json
  contact.json
images/
```

## Update content

Edit the matching JSON file in `data/`. Project entries can include a description, one primary image, technology tags, features, engineering notes, and up to five links. Use a path like `images/project.png` for an image stored in `images/`. When no screenshot is available, the project view creates a title-led illustration using the Monarch crown.

Navigation labels and fixed page layout live in `index.html`; visual styling and responsive behavior live in `styles.css`; JSON rendering and interactions live in `js/app.js`.
