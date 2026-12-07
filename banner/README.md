# Banner

The typed-text banner on the kirranator.com home page (and the Unity store promo files in `public/unity/`) are generated from **`products.txt`**.

## Add, remove or reorder a product

1. On GitHub, open `banner/products.txt` and click the pencil (Edit).
2. One product per line, in the order they should type out. Keep them lowercase to match the wordmark.
3. Commit the change to `main`.

That's it. The **Rebuild banner** action (Actions tab) builds the new GIF, video and stills in about a minute and commits them, and Vercel redeploys the site. Long names shrink to fit the pill.

New files land in `public/unity/` too: `kirranator-unity-banner.gif`, `.mp4`, `.zip`, and a `-static-<product>.png` for each product. They're the ones to upload to the Unity Asset Store.

## Run it locally

```
pip install pillow   # plus ffmpeg for the mp4
python3 banner/make.py
```
