import type { SceneNode } from '../../../types/scene';
import { HUB_MAIN_SCENES } from './hubMain';
import { HUB_STREET_OPS_SCENES } from './streetOps';
import { HUB_CIVILIAN_TRAINING_SCENES } from './civilianAndTraining';
import { HUB_COMMERCE_SCENES } from './commerce';
import { HUB_SOCIAL_SCENES } from './social';
import { HUB_INVESTIGATION_SCENES } from './investigation';
import { HUB_EXTRA_ACTIVITY_SCENES } from './activities';
import { HUB_DATES_AND_CHATS_SCENES } from './datesAndChats';
import { HUB_DAYTIME_AND_MINIGAMES_SCENES } from './daytimeAndMinigames';
import { HUB_DREAM_AND_CASINO_SCENES } from './dreamWorldAndCasino';

export {
  HUB_MAIN_SCENES,
  HUB_STREET_OPS_SCENES,
  HUB_CIVILIAN_TRAINING_SCENES,
  HUB_COMMERCE_SCENES,
  HUB_SOCIAL_SCENES,
  HUB_INVESTIGATION_SCENES,
  HUB_EXTRA_ACTIVITY_SCENES,
  HUB_DATES_AND_CHATS_SCENES,
  HUB_DAYTIME_AND_MINIGAMES_SCENES,
  HUB_DREAM_AND_CASINO_SCENES,
};

export const HUB_SCENES: Record<string, SceneNode> = {
  ...HUB_MAIN_SCENES,
  ...HUB_STREET_OPS_SCENES,
  ...HUB_CIVILIAN_TRAINING_SCENES,
  ...HUB_COMMERCE_SCENES,
  ...HUB_SOCIAL_SCENES,
  ...HUB_INVESTIGATION_SCENES,
  ...HUB_EXTRA_ACTIVITY_SCENES,
  ...HUB_DATES_AND_CHATS_SCENES,
  ...HUB_DAYTIME_AND_MINIGAMES_SCENES,
  ...HUB_DREAM_AND_CASINO_SCENES,
};
