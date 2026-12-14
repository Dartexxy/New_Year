# Náš rok 2026

Static React experience for Terezka. Recipient-facing copy is Slovak; technical documentation is English.

## Run locally

```powershell
npm.cmd install
npm.cmd run dev
```

## Build and deploy

```powershell
npm.cmd run build
npm.cmd run preview
```

Deploy `dist/` to a static host. For a subpath, set `BASE_URL` before building:

```powershell
$env:BASE_URL="/new-year/"; npm.cmd run build
```

## Edit content

Provisional recipient copy and awards are in `src/App.tsx`. Confirm real statistics, wording, memories, nominees, awards, images, and the final personal message before release.

## Audio

Place the authorised MP3 supplied by the owner at `public/audio/soundtrack.mp3`. Do not add, generate, or substitute another track.

Do not commit private audio or photos to a public repository. The app remains navigable if the MP3 is missing. Static hosting does not provide secrecy.

## Optional photos

Place owner-approved images in `public/photos/` and reference them from `src/App.tsx`. Missing photos must not affect navigation.

## Release checklist

- Add the owner-authorised MP3
- Confirm real numbers and date labels
- Review Slovak wording and diacritics
- Review the draft personal message
- Confirm hosting access and no unwanted private assets in public builds

## Verification

```powershell
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

Real-device and real-MP3 playback checks are manual and should only be reported after they are performed.