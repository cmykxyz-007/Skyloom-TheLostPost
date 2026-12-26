# Skyloom Classic

This folder preserves the original short adventure and the tools used for the optional world. [Play the new independent game](https://cmykxyz-007.github.io/Skyloom-TheLostPost/) or [read its guide](../README.md). The editions have different layouts, controls and stories.

![Cover art: a winged courier in a red scarf carries a letter over floating islands](art/cover.png)

Three mail moths have fallen asleep, and one last letter is still waiting. Float across the clouds, find your way through a honey maze, weave a bridge out of ribbon, and see who the letter is for.

It is a small, gentle adventure about floating, exploring and building. There is no fighting, no timer and no way to lose: miss a jump and you land somewhere worth exploring. The same map makes two versions, a browser game and a Minecraft world.

| | |
| --- | --- |
| ![Floating across a gap toward Pip, a sleeping moth](docs/leap.jpg) | ![Following a golden trail through the hedges](docs/maze.jpg) |
| ![Crossing the finished ribbon bridge](docs/ribbon.jpg) | ![Coloring tiles in the workshop at the end](docs/workshop.jpg) |

## Play in a browser

To play Classic offline on a computer:

1. Open [Skyloom.html](Skyloom.html) and choose **Download raw file**.
2. Double-click the downloaded file. It opens in your web browser.

Move with the arrow keys, hop with Space, pause with Esc. On a phone, use the buttons on the screen. There is no account and nothing to install. Some phones only preview local HTML. Use the new game’s web link on a phone.

Classic does not save. Closing or reloading the page starts over.

## Play in Minecraft

[world/Skyloom.mcworld](../world/Skyloom.mcworld) is a world for Minecraft: Bedrock Edition, made for version 1.21. It needs no add-ons.

**It works in Mojang's own [Bedrock server](https://www.minecraft.net/en-us/download/server/bedrock), version 26.71.** A test player finished the whole story there on foot, and every block, sign and command worked. It has not been tried on a phone or console yet, so try it yourself before giving it to someone.

- **On a Windows PC:** choose **Play**, then **Import world**. [Minecraft's steps](https://help.minecraft.net/hc/en-us/articles/40362687157517-Importa-un-mundo-de-Minecraft-Bedrock-en-una-PC-con-Windows)
- **On an iPhone, iPad or Android device:** open the file and choose Minecraft. [Microsoft's steps](https://learn.microsoft.com/en-us/minecraft/creator/documents/gettingstarted)
- **On a console:** Minecraft moves worlds between devices through Realms, its subscription service. Upload the world from the PC, phone or tablet, then choose **Download World** on the console. Use the same Microsoft account on both. [Minecraft's steps](https://help.minecraft.net/hc/en-us/articles/4409165790605)

The puzzles run on command blocks, so the world has commands switched on.

[Pictures of the Minecraft map](docs/minecraft-map.jpg) are drawn from the world file, not taken in the game. They show the ending.

## Address it to someone

Run all of these commands from `classic/`, not from the repository root. The letter here is written to "You". To make a copy for someone, set up Python as shown below, then run:

```
.venv/bin/python build.py --for Robin --out ~/Desktop/Robin
```

Use a first name of 1 to 8 letters, A to Z. It goes on the cover, the title and the letter. A name of up to three letters also appears in the sky; with a longer one, the sky says YOU. The copy has to go outside the whole repository, so a real name is never committed by accident.

## Change it

The classic build updates `classic/Skyloom.html` and `../world/` only. The Minecraft map, its signs and its puzzles are in `src/isles.py`. The browser game is compiled from the finished world file, so both versions stay in step. It was built and tested on a Mac with Python 3.11.

```
python3.11 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python build.py
.venv/bin/python -m unittest discover -s qa -t .
```

The checks also cover a named copy and the cover art, which use fonts that come with macOS. One check is skipped until you add the second world reader, with Node.js and `npm install --no-save prismarine-chunk prismarine-registry prismarine-nbt`.

`node --test qa/*.test.cjs` checks the browser game's rules. `node qa/play.cjs` plays it from start to finish and needs [Playwright](https://playwright.dev).

## Notes

The story, map, artwork and sounds are original. The Minecraft world uses only blocks that come with the game.

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.

## License

Everything in this repository, including the map, artwork and sounds, is under the [MIT License](../LICENSE). You can use it, change it and share it, as long as you keep the license notice with it.

Building the Minecraft world uses Amulet's Python libraries, which are not included here and have their own license. Use only the pinned versions for non-commercial builds after reviewing their terms. Newer versions may require payment. You do not need them to play or share the game.