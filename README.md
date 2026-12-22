# Anna's Vintage Birthday Website

## Run it
1. Unzip the folder.
2. Open it in VS Code.
3. Recommended: use the VS Code extension **Live Server** and choose "Open with Live Server".
4. You can also open `index.html` directly, but microphone access generally requires HTTPS or localhost.

## Add your own assets
- Put the first photograph at `assets/images/anna-01.jpg`.
- Put the second photograph at `assets/images/anna-02.jpg`.
- Put a legally obtained audio file you are allowed to use at `assets/audio/background-music.mp3`.
  The page does not include the copyrighted song itself.

## Personalise the captions
Open `js/script.js` and edit the two placeholder captions in the `pages` array.

## Personalise the letter
Edit the paragraphs in `index.html` inside `.letter-paper`.

## Important
- The music starts only after the visitor presses Play because browsers restrict autoplay.
- Microphone blowing requires permission and a secure context (HTTPS or localhost). The button fallback always works.
- The current cake is drawn with CSS, so it loads without an external image.
- The page-turn effect is a lightweight animation, not a full 3D page-flip library.
