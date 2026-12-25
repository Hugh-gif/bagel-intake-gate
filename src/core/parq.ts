import type {
  ParqEvaluationResult,
  ParqQuestion,
  ParqQuestionId,
} from './types';

export const PARQ_QUESTIONS: readonly ParqQuestion[] = [
  {
    id: 'q1',
    order: 1,
    category: '心血管医嘱限制',
    text: '医生是否曾告知您患有心脏或心血管疾病，且仅能进行经医生许可的身体活动？',
  },
  {
    id: 'q2',
    order: 2,
    category: '运动胸痛',
    text: '您在进行身体活动或运动过程中，是否曾感到胸部疼痛或压迫感？',
  },
  {
    id: 'q3',
    order: 3,
    category: '近一月静息胸痛',
    text: '在过去一个月内，您是否在未进行身体活动（静息状态）时出现过胸痛？',
  },
  {
    id: 'q4',
    order: 4,
    category: '头晕或失去意识',
    text: '您是否曾因头晕而失去平衡，或在过去 12 个月内出现过晕厥/失去意识？',
  },
  {
    id: 'q5',
    order: 5,
    category: '运动加重型急性骨骼关节病变',
    text: '您是否存在会因身体活动加重病情的急性骨骼、关节或脊柱损伤/病变？',
  },
  {
    id: 'q6',
    order: 6,
    category: '高血压/心脏药物处方',
    text: '您目前是否因高血压或心脏疾病正在遵医嘱服用处方药物？',
  },
  {
    id: 'q7',
    order: 7,
    category: '其他已知运动医学禁忌',
    text: '您是否知晓自身存在任何其他不宜参与常规力量或有氧训练的医学禁忌？',
  },
] as const;

export const PARQ_MEDICAL_HOLD_MESSAGE =
  '您已在 PAR-Q+ 临床运动安全红线筛查中触发至少一项阳性（“是”）提示。基于运动安全底线，当前已锁定协议确认与方案生成资格；请先前往正规医院心内科/运动医学科完成专业临床评估，取得医生书面运动许可后再重启私教评估流程。';

export const PARQ_INCOMPLETE_MESSAGE =
  '请先如实完成全部 7 项 PAR-Q+ 运动安全筛查问答，方可进入协议确认与核验环节。';

export const PARQ_CLEARED_MESSAGE =
  '全部 7 项 PAR-Q+ 核心安全筛查均无阳性红线提示，可继续完成服务边界条款确认。';

/**
 * Evaluates the 7 standard PAR-Q+ clinical screening answers with single-item veto logic.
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
