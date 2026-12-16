# Ascendance — Chapter 3: Midtown Desperation

**Story Draft 3 (Canonical Implemented Edition, 2026-12-16).**
37 scene nodes (`ch3_start` → `ch3_end_summary`) + Appendices A–F.

## Confirmed Design Decisions (2026-12-16)

1. **Walk-Out = Pure Observer Path (Node 9–10 → 28):** Choosing `ch3_warn_leave` in `ch3_lobby` routes to the sidewalk observer beat in `ch3_masks_on` (`ch3_walk_on` → `ch3_after_street`), skipping Nodes 11–26 with Undo/Save-Load unlocked.
2. **Media Continuity (WFFC Channel 6):** Chapter 2 (`ch2_cordon_press`, `ch2_hollis_eli`) and Chapter 3 (`ch3_news_night`) both use **WFFC Channel 6**, alongside the *Fairfield Chronicle* and **98.5 AM Street Wire**.
3. **Halloway & Fairweather (Node 29):** Detective Halloway cites Fairweather strictly from police incident logs and case files—no unconfirmed personal four-year acquaintance claim.
4. **Hot Bank-Stamped Cash (`ch3_cash_hot`):** Stamped Great Lakes Trust stacks (`GREAT LAKES TRUST — MIDTOWN — 11/06`) stay separate from spendable cash until laundered through Sal in Hub 2, and never solve any `prologue_need` seed in Chapter 3.
5. **Strict Appendix E & Mattias Rules:** Serrano stays unnamed and off-screen; Akagawa stays off-screen; Brighella cuts out mid-word at 11:50 with no explanation; zero ATLAS/AMS/Knightmare/Metanite appearances; deaths occur only in the `kill` lane; public reading of the player is strictly `unseen` or `helper`.

## Scene Map (37 Nodes)

| # | Scene ID | Heading | Lock State |
| --- | --- | --- | --- |
| 1 | `ch3_start` | Thursday, 6:58 a.m. | Unlocked (Checkpoint) |
| 2 | `ch3_ldi_desk` | 10:02 a.m., Level 14, LDI | Unlocked |
| 3 | `ch3_mattias_lift` | 10:21 a.m., the elevator | Unlocked |
| 4 | `ch3_need_pressure` | 1:10 p.m. | Unlocked |
| 5 | `ch3_family_ask` | 7:40 p.m. | Unlocked |
| 6 | `ch3_okafor_night` | 10:15 p.m. | Unlocked |
| 7 | `ch3_friday_morning` | Friday, 7:42 a.m. | Unlocked |
| 8 | `ch3_third_street` | 10:48 a.m., Midtown | Unlocked |
| 9 | `ch3_lobby` | 11:24 a.m., Great Lakes Trust & Bancorp | Unlocked |
| 10 | `ch3_masks_on` | 11:40 a.m. | Dynamic (Locked inside / Unlocked walk-out) |
| 11 | `ch3_floor` | 11:41 a.m. | Locked |
| 12 | `ch3_jory` | 11:43 a.m. | Locked |
| 13 | `ch3_cardigan` | 11:44 a.m. | Locked |
| 14 | `ch3_corridor` | 11:46 a.m., the vault corridor | Locked |
| 15 | `ch3_annex` | 11:47 a.m., behind the vault | Locked |
| 16 | `ch3_alarm` | 11:49 a.m. | Locked |
| 17 | `ch3_gale` | 11:50 a.m. | Locked |
| 18 | `ch3_fight` | 11:51 a.m. | Locked |
| 19 | `ch3_finish` | 11:55 a.m. | Locked |
| 20 | `ch3_staging` | 11:56 a.m. | Locked (Kill lane) |
| 21 | `ch3_gus` | 11:58 a.m., the alley | Locked (Kill lane) |
| 22 | `ch3_spoils` | 11:59 a.m. | Locked (Kill lane) |
| 23 | `ch3_stash` | 12:00 p.m. | Locked (Kill lane) |
| 24 | `ch3_exit` | 11:56 a.m. | Locked (Wait lane) |
| 25 | `ch3_alley` | 11:57 a.m., the alley | Locked (Wait lane) |
| 26 | `ch3_p1_enters` | 12:04 p.m. | Locked |
| 27 | `ch3_statement` | 12:40 p.m., the conference room, second floor | Unlocked (Auto-save) |
| 28 | `ch3_after_street` | 12:10 p.m., Third Street | Unlocked (Walk-out) |
| 29 | `ch3_halloway_street` | 3:25 p.m., Fourth Street | Unlocked |
| 30 | `ch3_money_evening` | 5:40 p.m., the kitchen table | Unlocked |
| 31 | `ch3_sal_pay` | 7:20 p.m., Half-Anchor Lounge | Unlocked |
| 32 | `ch3_news_night` | 7:45 p.m. | Unlocked |
| 33 | `ch3_saturday_hollis` | Saturday, 7:10 a.m., Route 9 | Unlocked |
| 34 | `ch3_rent_morning` | 8:05 a.m. | Unlocked |
| 35 | `ch3_gray_suit` | 10:20 a.m. | Unlocked |
| 36 | `ch3_checkpoint` | Saturday, 11:52 p.m. | Unlocked (Checkpoint) |
| 37 | `ch3_end_summary` | Act I · Chapter 3 Complete | Unlocked (Ending) |

## Source Modules

- `src/data/scenes/act1/chapter3/midtownEngine.ts` (State counters, Appendices B/C/D/F, 4 zero-drift social roleplay builders)
- `src/data/scenes/act1/chapter3/openingAndBank.ts` (Nodes 1–16)
- `src/data/scenes/act1/chapter3/annexAndClimax.ts` (Nodes 17–26)
- `src/data/scenes/act1/chapter3/aftermathAndEnding.ts` (Nodes 27–37)
- `src/data/scenes/act1/chapter3/index.ts` (`CHAPTER3_SCENES`)
