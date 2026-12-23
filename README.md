<div align="center">

<a href="https://divelsixten.github.io/Windillion/"><img src="assets/windillion.gif" width="100%" alt="Windillion animated flight banner"></a>

# 1 in a Windillion

**Think beyond the obvious. Fly beyond the ordinary.**

![Version](https://img.shields.io/badge/version-0.4.59-27465e?style=flat-square) ![Modes](https://img.shields.io/badge/play-solo%20%7C%20local%20%7C%20online-287e83?style=flat-square) ![Languages](https://img.shields.io/badge/languages-EN%20%2F%20DE-27465e?style=flat-square)

[**START FLYING**](https://divelsixten.github.io/Windillion/) · [Solo](https://divelsixten.github.io/Windillion/solo.html?mode=solo) · [Local multiplayer](https://divelsixten.github.io/Windillion/solo.html?mode=local)

</div>

Windillion is a trivia game with a different objective: give a correct answer that few other people would think of. Every successful answer lifts your aircraft higher. The more unusual the answer, the greater the climb.

| Answer time | Landscapes | Altitude ceiling | Maximum answer score |
| :---: | :---: | :---: | :---: |
| 10–30 seconds | 10 | 32,000 m | 100 |

## Your first flight

> **Name an object with a hinge.**

Think of one answer before opening the explanation.

<details><summary><b>Reveal the idea behind Windillion</b></summary>

A door is a natural first thought. But a piano lid, a folding spectacle arm or a locket may also qualify. The goal is to find an answer that is both correct and less obvious. These examples illustrate the mechanic; they are not fixed rarity scores.

</details>

| 01 · Think | 02 · Answer | 03 · Climb |
| :--- | :--- | :--- |
| Read a question with many possible answers. | Submit one answer before the timer expires. | Correct answers gain altitude according to their rarity. |

## Pantanal, Tokyo and clouds 0.4.59

Start the [Pantanal viewer](solo.html?viewer=1&object=biome-pantanal) at 0 m and normal speed. Watch for macaws around four seconds and a flock of seven toco toucans around ten seconds. Reeds mark the shallow water. Wind bends the grass on the floodplain. Moving above the trees reveals the river network in both seasons.

[Tokyo](solo.html?viewer=1&object=biome-urban) uses the standard glider. Account liveries and the golden reward still work. In the [evergreen forest](solo.html?viewer=1&object=biome-enf), choose a thunderstorm and climb from 0 m to 17,600 m to see the cloud base, interior and tops. The sky shares one lighting model across ten landscapes, including [Antarctica](solo.html?viewer=1&object=biome-snow). The Sahara keeps blowing dust. See ANLEITUNG.txt for installation and tests.

## Pantanal and Sahara 0.4.46

Pantanal replaces Sigiriya. Fly low over giant water lilies and watch the hyacinth macaws take off. In the Sahara, look for the camel caravan, blowing sand and the glider’s wake. Both encounters begin about four seconds into low flight.

Open the [Pantanal viewer](solo.html?viewer=1&object=biome-pantanal) to compare the wet and dry seasons at 200 m. Automatic mode uses a simplified November–April high-water season. Try a crosswind in the [Sahara viewer](solo.html?viewer=1&object=biome-sahara). See ANLEITUNG.txt for installation.

## Landscape revision 0.4.45

Sigiriya and the Sahara have new terrain profiles, canopy and dune shading, water gardens and wind-driven dust. See ANLEITUNG.txt for installation.

## Landscape revision 0.4.44

Layered tropical crowns and palm fronds, weathered rock, wind-shaped dune ridges, a sand wake and moving dust fronts.

## Sahara and Sigiriya 0.4.43

New dune and canopy flights, shaded pixel clouds, wind-driven rain and desert dust. See ANLEITUNG.txt for viewer links.

## Low flight and terrain 0.4.42

Apply the patch on 0.4.41. The forest flight keeps the glider centred as the camera pulls back. Light ripples replace the dark ellipse over the river. Steppe foothills and savanna vegetation use mixed ground colours. Canyon outcrops require visible supporting terrain and birds fade before reaching the edge.

## Distant scenery 0.4.41

Apply the update over 0.4.40, or use the complete archive. Keep the project folder structure and refresh both entry pages. The worker and relay are unchanged.

WindWorld.detail in world036.js adds terrain-specific groups to six land renderers. Each depth strip caches world-space anchors. The shared pixel atlas scales them to the lens and tests their visibility against nearer pixels. Reefs and palm canopies on the Maldives use the water projection. Groups merge into regional terrain colours at long range.

A moving average of frame intervals adjusts secondary density after sustained load. Pausing the viewer freezes this adjustment. Test the same time, weather, altitude and viewport for comparisons. Run npm test for stationary anchors, recovery, occlusion and version checks.

## Evergreen valley 0.4.40

In the [forest flight](solo.html?viewer=1&object=enf-flight), the glider follows a highland river. Watch the water arc off the rim into the lake while two locomotives cross the steel bridge. The impact, spray and ripples follow the same trajectory. Reflections use the depth of objects on the shore.

To try a flight without a timer, open the [forest viewer](solo.html?viewer=1&object=biome-enf) at zero metres and press **Answer Lift**. One cliff is placed on the first climb. Returning to zero in the viewer starts another flight.

## Steppe, Kilimanjaro and Tokyo 0.4.39

Fly low over the [steppe](solo.html?viewer=1&object=biome-grass) to see a larger herd, grazing horses, hoof dust, grass movement, ripples and reflected wings. The slight camera motion fades with altitude and respects reduced motion.

Climb past 400 m in [Kilimanjaro](solo.html?viewer=1&object=biome-sav) to see the savanna and distant terrain in a single perspective. In [Tokyo](solo.html?viewer=1&object=biome-urban), the disconnected bridge at Odaiba has been removed. City river crossings remain.

To update a 0.4.38 installation, copy the contents of the patch’s GitHub folder into your project. Merge local edits to shared files first. No worker or relay update is required.

## Mongolian steppe 0.4.38

Fly beside a herd of horses over tall grass and shallow pools. The grass bends behind the glider and the horses. Only open water reflects the aircraft. Climb over the camps, river and mountain passes to see the lakes beyond.

Open [the live terrain viewer](solo.html?viewer=1&object=biome-grass) to choose an altitude or [watch the climb](solo.html?viewer=1&object=steppe-flight). The existing `grass` selection now loads `steppe-horses.js` and `steppe.js` through both game entry points. Run `npm test` to check the software renderer and game logic offline.

## Evergreen valley 0.4.37

Fly over the upper river until the first climb reveals the falls. Follow the freight train past the lake and over the steel bridge to the tunnel. Open `solo.html?viewer=1&object=enf-flight` for the automated tour or use `biome-enf` for manual control. The Grand Canyon now shows wooded rims and dry plateaus from high altitude.

## World update 0.4.36

The Maldives, Tokyo, Grand Canyon, Kilimanjaro and Provence share the same distance haze. These landscapes are stylised in pixel art. The coast beyond Fuji and the view across the savanna compress real geography to fit the side camera.

Open `solo.html?viewer=1&object=biome-sav` to inspect the climb. The same viewer accepts `biome-water`, `biome-urban`, `biome-barren` and `biome-crop`. Try 4,400, 12,000 and 32,000 metres. Run `npm test` to check the score curve, altitude ceiling and script integration.

## The altitude system

<img src="assets/readme-altitude.svg" width="100%" alt="Altitude gain chart showing the nonlinear reward from 5 to 100 points">

| Rarity | Points | Altitude gain |
| :--- | ---: | ---: |
| Obvious | 5–20 | 50–225 m |
| Familiar | 25–40 | 295–575 m |
| Unusual | 45–60 | 680–1,100 m |
| Rare | 65–80 | 1,260–1,925 m |
| Very rare | 85–95 | 2,200–2,830 m |
| **1 in a Windillion** | **100** | **3,200 m** |

Two 50-point answers gain 1,600 m. A single 100-point answer gains 3,200 m. Ten perfect answers reach the ceiling of 32,000 m. Longer games use the same ceiling.

## A world beneath your wings

<table>
<tr><td width="50%"><img src="assets/rainforest.png" alt="Rainforest artwork"><br><b>Tropical rainforest</b></td><td width="50%"><img src="assets/autumn-sunset.png" alt="Autumn sunset artwork"><br><b>Autumn forest</b></td></tr>
<tr><td><img src="assets/mixed-forest.png" alt="Mixed forest artwork"><br><b>Mixed woodland</b></td><td><img src="assets/night.png" alt="Night flight artwork"><br><b>After dark</b></td></tr>
</table>

*Archive of early concept art. For the current landscapes, open the linked map viewer.*

**New in 0.4.8: Tokyo – Sumida.** The urban landscape features pixel-art city scenery and a low-altitude flight sequence with a dynamic climb.

Explore forests, savannas, wetlands, farmland, water, snow and ice, and more. Light, clouds and weather change along the flight path.

## Choose how to play

| Solo | Local multiplayer | Online multiplayer |
| :--- | :--- | :--- |
| Challenge your own knowledge. | Share a device with other pilots. | Join a room and compete on separate devices. |

Choose topics, round settings and answer time. Play in English or German. Review your answers and altitude profile after the flight.

## How answers are evaluated

The game uses AI to assess factual validity and estimate rarity. The goal is to reward unusual but valid answers rather than obscure questions with only one solution. Equivalent names and spelling variants can be considered during evaluation.

The rarity estimate is not a measured worldwide survey. AI can make mistakes, and unusual answers may require additional verification.

<details><summary><b>Technical architecture</b></summary>

```mermaid
flowchart TD
    A[GitHub Pages] --> B[Browser game]
    B --> C[Canvas flight renderer]
    B --> D[Cloudflare game API]
    D --> E[Question pool and AI evaluation]
    D -. optional evidence .-> F[Wikidata / Wikimedia]
    B <--> G[Online room / relay]
```

- Frontend: HTML, CSS, JavaScript and Canvas.
- Game API: Cloudflare Worker; the included worker source defines NVIDIA Nemotron and additional provider routes.
- Online play: room networking and WebSocket relay code.
- Experimental DeepSeek integration is present in the client; it is not advertised as the default production evaluator.

The deployed backend configuration can differ from the worker source included in this repository.

</details>

## Development log

| Build | Changes |
| :--- | :--- |
| 0.4.59 | Standard Tokyo glider, Pantanal flocks and shore vegetation, cloud volumes and terrain occlusion. |
| 0.4.42 | Forest camera and water, dry terrain and canyon visibility. |
| 0.4.41 | Adaptive distant scenery for seven maps. |
| 0.4.40 | Evergreen forest, free-falling river, lake reflections and freight railway. |
| 0.4.39 | Steppe herd and water improvements, continuous savanna terrain and Odaiba bridge fix. |
| 0.4.38 | Mongolian steppe, galloping herds, grass wakes and water reflections. |
| 0.4.37 | Evergreen valley, freight railway and canyon colours. |
| 0.4.36 | Shared climb curve, 32,000 m ceiling, distance haze, atolls, Tokyo Bay, canyon relief and Kilimanjaro terrain. |
| 0.4.8 | Tokyo – Sumida scenery and flight sequence. |
| 0.4.8 · Traffic update 1 | Removed paragliders, high-altitude balloons, research rockets, meteors, X-15 and suborbital capsules from ambient traffic. |

### Planned improvements

- Hangar and cosmetic aircraft liveries unlocked with earned altitude kilometres.
- Consistent player aircraft across landscapes.
- Further refinement of ambient aircraft, parachutists and balloon movement.
- Refined special-event appearance rules.

These are planned features, not promises of current availability.

---

<div align="center">

**How high can an unexpected answer take you?**

[**Take off ↗**](https://divelsixten.github.io/Windillion/)

<sub>Rarity mechanic inspired by Pointless and 1 in a Krillion.</sub>

</div>
