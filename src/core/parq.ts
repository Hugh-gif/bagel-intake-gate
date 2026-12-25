import type {
  ParqEvaluationResult,
  ParqQuestion,
  ParqQuestionId,
} from './types';

export const PARQ_QUESTIONS: readonly ParqQuestion[] = [
  {
    id: 'q1',
    order: 1,
    category: '心脏与医嘱',
    text: '医生有没有说过你的心脏有问题，或者叮嘱过你只能做医生允许的运动？',
  },
  {
    id: 'q2',
    order: 2,
    category: '运动时胸口不适',
    text: '平时运动的时候，胸口会不会觉得疼或发闷？',
  },
  {
    id: 'q3',
    order: 3,
    category: '没运动时胸口疼',
    text: '最近一个月里，没运动坐着不动的时候，有没有出现过胸口疼？',
  },
  {
    id: 'q4',
    order: 4,
    category: '头晕或眼前发黑',
    text: '有没有因为头晕站不稳摔倒过，或者突然眼前发黑失去意识？',
  },
  {
    id: 'q5',
    order: 5,
    category: '骨头或关节伤病',
    text: '身上有没有一动就会更疼的骨头或关节伤病？',
  },
  {
    id: 'q6',
    order: 6,
    category: '血压或心脏用药',
    text: '目前有没有因为高血压或心脏问题在吃医生开的药？',
  },
  {
    id: 'q7',
    order: 7,
    category: '其他不适合运动的情况',
    text: '还有没有其他你自己知道不适合运动的情况？',
  },
] as const;

export const PARQ_MEDICAL_HOLD_MESSAGE =
  '为了你的安全着想，只要上面有一项选了「是」，建议先去医院让医生确认一下目前适不适合做力量或有氧训练。等医生确认没问题了我们再排课，现在暂时没法生成确认图哦。';

export const PARQ_INCOMPLETE_MESSAGE =
  '请先把上面 7 个身体健康问题都选完「是」或「否」，再继续确认上课约定。';

export const PARQ_CLEARED_MESSAGE =
  '这 7 项运动前健康核对都选了「否」，目前没有需要暂停训练的安全提醒，可以继续确认下面的上课约定。';

/**
 * Evaluates the 7 standard screening answers with single-item safety hold logic.
 * - Any answer === true immediately triggers 'medical_hold' and locks protocol generation.
 * - Any missing/unanswered item (when no true flags exist) triggers 'incomplete'.
 * - Only when all 7 questions are explicitly answered false returns 'cleared'.
 */
export function evaluateParq(
  answers: Record<string, boolean | undefined>,
): ParqEvaluationResult {
  const flaggedIds: ParqQuestionId[] = [];
  const unansweredIds: ParqQuestionId[] = [];

  for (const question of PARQ_QUESTIONS) {
    const answer = answers[question.id];
    if (answer === true) {
      flaggedIds.push(question.id);
    } else if (answer !== false) {
      unansweredIds.push(question.id);
    }
  }

  if (flaggedIds.length > 0) {
    return {
      status: 'medical_hold',
      unansweredIds,
      flaggedIds,
      canGenerateProtocol: false,
      advisoryMessage: PARQ_MEDICAL_HOLD_MESSAGE,
    };
  }

  if (unansweredIds.length > 0) {
    return {
      status: 'incomplete',
      unansweredIds,
      flaggedIds: [],
      canGenerateProtocol: false,
      advisoryMessage: PARQ_INCOMPLETE_MESSAGE,
    };
  }

  return {
    status: 'cleared',
    unansweredIds: [],
    flaggedIds: [],
    canGenerateProtocol: true,
    advisoryMessage: PARQ_CLEARED_MESSAGE,
  };
}
