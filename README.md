# My portfolio, V9

Plain files with no build: HTML, CSS and JavaScript.

This branch has only V9, and it opens at `index.html`. The `main` branch has every version together, with V9 in `public/v9`.

See it live: https://manavpatel123445.github.io/v9/

## Run it on your computer

V9 needs no install. You need [Git](https://git-scm.com) and [Python 3](https://www.python.org/downloads/). Open a terminal and run these lines one by one:

```bash
git clone --branch v9 https://github.com/manavpatel123445/portfolio.git
cd portfolio
python3 -m http.server 3000
```

On Windows, the last line is `py -m http.server 3000`. Then open http://localhost:3000 in your browser. To stop it, press `Ctrl + C` in the terminal.

No Git? Open the [v9 branch](https://github.com/manavpatel123445/portfolio/tree/v9), press **Code**, then **Download ZIP**. Unzip it, open a terminal in that folder, and start at the last line.

| What you see | What to do |
|---|---|
| `python3: command not found` | Install Python 3, then open a new terminal. |
| `Address already in use` | Use another number, for example `python3 -m http.server 3001`, and open http://localhost:3001. |
| A list of files, not the website | You are in the wrong folder, or on another branch. Run `cd portfolio`, then `git switch v9`. |

The project pictures are in `assets/v2`. The page's own address for search engines is still https://manavpatel123445.github.io/v9/, where V9 is online.
