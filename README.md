## [alanbi.com](https://www.alanbi.com/)

Source code for my personal website, built using React. 


### Development

On the `develop` branch, use `npm start` to run the code locally.

To deploy changes to the actual website, use `npm run deploy`. 
This will create a production build that can be deployed by GitHub Pages 
(see [react-gh-pages](https://github.com/gitname/react-gh-pages) for more info).


### Adding photos

1. Upload the photos to their folder on Cloudinary.
2. Add their file names to `src/data/PhotoCollections.js`.
3. Commit the updated `src/data/photoSizes.json` along with it.

The grids need each photo's dimensions, which live in that last file. `npm start` and `npm run build` 
fill in any new photos automatically, or run `npm run photo-sizes` yourself. If you replace a photo 
but keep its file name, run `npm run photo-sizes -- --all`.


### Planning Instagram posts

Add `/instagram` to a collection's URL, such as `/photos/2026-10/spain/instagram`. It isn't linked from the site. 
Drafts stay in that browser. **Copy plan** produces the text that the `instagram` skill in the photography 
repository crops and posts from, and **Load a plan** opens a saved `plan.json` again.
