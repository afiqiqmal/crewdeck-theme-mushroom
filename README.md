# Mushroom

A Crew theme for [Crewdeck](https://github.com/syahmi-the-dev/Crewdeck): mushrooms in place of the robots.

- **Main agents** are a red mushroom with a loose hat; the rim of the hat has the colour of the status.
- **Subagents** are small mushrooms with a higher hat in the colour of the kind of subagent.
- 59 animations, four to eight for each status. It holds up a sign or knocks on the glass when it needs you, hits its own thumb with
  a hammer, rummages in its hat, offers you a flower when it is done, disappears under its hat when something fails, and does not
  notice the snail that crawls over it when it hangs.
- Its own short sounds, for people who turn sounds on.

![The mushroom and its helper in six statuses](preview.png)

## Install

In Crewdeck: the robot button in the top bar → Add another one, paste the address of this repository, Install. Then choose Mushroom for
main agents, subagents, or both.

## Change it

```
npm install
npm run build
```

`source/mushroom.mjs` has the shape and the things it holds, `source/moves.mjs` the moves and which status they go with, and
`source/build.mjs` writes `captain.glb`, `helper.glb`, `theme.json` and the sounds. Commit those: Crewdeck reads nothing else.

Check it from a copy of Crewdeck: `node scripts/crew-theme.mjs <this folder>`.

## Licence

MIT, see [LICENSE](LICENSE).
