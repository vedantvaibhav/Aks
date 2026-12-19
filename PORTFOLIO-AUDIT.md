# Portfolio experience audit

Review checklist for Vedant. Tick the suggestions worth implementing and discuss any trade-offs in this PR. This is a review document only.

**Scope.** I tested the [live portfolio](https://www.imaginedbyakshaan.com/) in Chrome at 1512 × 900, 390 × 664 and 360 × 640. I used the homepage navigation, Selected work, the Films filters, the IIM scrapbook and selected case studies. The phone checks used browser viewport emulation. This was a walkthrough rather than an exhaustive media or performance test.

## Homepage and navigation

- [ ] **1. Rebalance the mobile hero and enlarge the Macintosh.** The Mac measured about 123px wide at 390px and disappeared at 360px. Move the greeting slightly down, reduce the large gap between it and the Mac or headline, then keep the headline and buttons grouped. Try a 160–180px Mac at 390px and retain a smaller version at 360px. Keep the Selected work CTA accessible on the first screen.
- [ ] **2. Bring the laptop hero headline forward.** At 1512 × 900, the main headline started around 628px down. Bring the headline and Mac up as a group so both are visible earlier in the reading order.
- [ ] **3. Route Selected work to featured projects.** On laptop the CTA lands at the brand-and-reel section with case studies about 1,373px farther down. On phone the destination changed while Overview remained selected. Aim for featured projects at the destination and a matching active Work tab on mobile.
- [ ] **4. Move the ShopOS video up on mobile.** The first large media preview began about 860px below the ShopOS section start on the 390px walkthrough. Put it directly after the opening line about leading the creative practice, then continue with the supporting copy and stats.
- [ ] **5. Unify the homepage voice controls.** The sound toggle showed a pressed state while a separate pill invited me to turn on the voice. Use one control with a clear on/off state so it takes less room in the first viewport.
- [ ] **6. Make the circular film dial easier to operate on a phone.** Keep the circular visual. Add discreet previous/next controls and an item count such as 01 / 08 so people can browse without guessing the gesture.

## Case studies

- [ ] **7. Review the existing Kookaburra update.** The public page still had Instagram links and tap-to-load embeds during the audit, with The Sound of Cricket farther down. [PR #25](https://github.com/vedantvaibhav/Aks/pull/25) already covers the lead film, native autoplay reels and mobile reel layout. Review that PR separately.
- [ ] **8. Explain the pre-generative-AI craft beside the footage.** Use a short note on the BMW, Metabloqs and GAIL case studies. For BMW, describe the Blender lighting, camera matching and compositing. For Metabloqs, describe real-time world-building in Unreal Engine. For GAIL, describe the scripted VR interactions and safety procedures that learners practised in the simulation.

**Suggested first pass:** 1, 3 and 4. Recheck the named laptop and phone sizes when implementing any approved item.
