import { focusCard } from './band-targets.js';
import { weeklyWithDailyLog } from '../daily/log.js';
import { adaptiveHome } from '../practice/adaptive.js';
import { shWeekly } from '../scholarships/hub.js';

function weeklyGuide() {
  return focusCard() + adaptiveHome() + shWeekly() + weeklyWithDailyLog();
}

export { weeklyGuide };
