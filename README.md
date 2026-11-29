# cinder-clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ray5367/cinder-clash/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ray5367/cinder-clash/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Cinder Clash — a complete two-player fighting game for the desktop browser. Pyra the ember fox duels Brine the tide heron on a floating volcanic isle at dusk: best of three rounds, 60 seconds a round, jabs, kicks, blocks, jumps and a meter-powered special projectile each. Two players, one keyboard, one screen.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## Controls

| | Pyra (player 1) | Brine (player 2) |
| --- | --- | --- |
| Move | A / D | ◀ / ▶ |
| Jump | W | ▲ |
| Block (hold) | S | ▼ |
| Jab | F | K |
| Kick | G | L |
| Special (50 meter) | H — fireball | ; — tidal wave |

Enter starts the game and rematches. P pauses, M mutes.

## How it plays

- First to 2 round wins takes the match. A round runs 60 seconds; on timeout the healthier fighter wins it, and a drawn round scores nobody. Three level rounds lead to sudden death: the first damaging hit wins.
- The jab is fast and short; the kick reaches further, hits harder and knocks back; pressed in the air it becomes a diving kick. The special costs 50 meter and fires a projectile — two opposing projectiles cancel each other in a burst.
- Meter grows when you land a hit, a little when you take one, and a trickle on a blocked hit. Blocking works on the ground against attacks from the front and turns a hit into 1 chip damage.
- Clean hits freeze the action for a few frames, shake the screen, flash the victim white and throw off sparks and a floating damage number.

Everything is drawn on canvas and every sound is synthesised with the Web Audio API — no image, audio or font files, no network requests. Screenshots are real renders of the game itself, staged deterministically (`?shot=start|play|specials|end&seed=7`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
