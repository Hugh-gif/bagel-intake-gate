import type {
  ClauseAcceptanceMap,
  ClauseId,
  ServiceClause,
  ServiceMode,
} from './types';

export const REQUIRED_CLAUSE_IDS: readonly ClauseId[] = [
  'c1',
  'c2',
  'c3',
  'c4',
  'c5',
] as const;

const MODE_SPECIFIC_CLAUSES: Record<
  ServiceMode,
  readonly [ServiceClause, ServiceClause]
> = {
  offline_1v1: [
    {
      id: 'c1',
      title: '约课、改时间与迟到',
      content:
        '约好课后如果要改时间或取消，请至少提前 6 小时说一声；离上课不到 6 小时临时取消（突发急病有当天医院凭证的除外），这节课就会按正常上过算掉。每个月如果迟到超过 30 分钟，前 2 次可以理解包容（下课时间按原定安排顺延或缩短），当月超过 2 次后教练会根据档期占用情况酌情算作消课；反过来如果教练临时爽约，除了补课还会按对等原则多补你课时。',
      modeScope: 'offline_1v1',
    },
    {
      id: 'c2',
      title: '课程有效期与请假暂停',
      content:
        '考虑到每个人每周能腾出来练的次数不一样，每 12 节课的有效期统一给足 90 天（从第一节课算起）。这期间如果遇到长途出差、受伤或特殊生理期，提前说一声就能帮你暂停顺延；如果没提前打招呼自己长期断练，超过有效期后剩余课时就会按过期处理。',
      modeScope: 'offline_1v1',
    },
  ],
  online_monthly: [
    {
      id: 'c1',
      title: '平时沟通与回复时间',
      content:
        '线上指导会按周期帮你调整训练计划、看动作视频、盯日常饮食。教练会在约定的工作时间集中看你的数据和视频并详细回复，除身体突发不适外，半夜不提供即时陪聊；请按约定的频率拍训练视频和反馈感受，这样远程也能调得准。',
      modeScope: 'online_monthly',
    },
    {
      id: 'c2',
      title: '服务时长与暂停顺延',
      content:
        '线上指导从正式开始那天算起，按每期 30 天连续计算。中途如果遇到生病受伤或特殊情况连续超过 7 天没法练，提前跟教练说一声就能暂停往后顺延；没提前沟通自己断更的时间会按正常服务期往下算。',
      modeScope: 'online_monthly',
    },
  ],
};

const COMMON_CLAUSES: readonly [ServiceClause, ServiceClause, ServiceClause] = [
  {
    id: 'c3',
    title: '配合用贝果 FitLab 做日常记录',
    content:
      '帮你调饮食和训练不能靠猜，合作期间需要你用教练的「贝果 FitLab」如实记一下每天吃的东西、体重变化和睡眠情况。教练不承诺违背身体规律的“十天半个月暴瘦”；如果因为完全不肯记录、长期瞒着偷吃，或者出勤/执行次数太少导致效果慢，不能算作教练没教好。',
    modeScope: 'common',
  },
  {
    id: 'c4',
    title: '透明一口价与退费规矩',
    content:
      '所有课程都是透明固定价格，没有虚标原价再打折的套路。中途如果没法继续练了，按实际情况实在结算：① 如果是教练严重失职导致没法继续，没上完的钱全退，并承担你合理的关联损失；② 如果是你个人安排变化不想练了，退还剩余费用的同时，会扣除未上部分 10%～15% 作为前期定制方案和预留档期的成本；③ 如果咱们坦诚沟通后，双方都觉得停下来更合适，那就只退还没消耗的费用，谁也不用额外赔谁违约金。',
    modeScope: 'common',
  },
  {
    id: 'c5',
    title: '健康实话实说与安全提醒',
    content:
      '我确认上面填的身体情况和伤病信息都是实话，没有隐瞒心脏、血压或急性骨关节问题。我也明白教练给的训练和饮食建议属于日常健身指导，不能代替医院看病、吃药或医疗康复；训练时只要身体有任何不对劲，一定马上告诉教练。',
    modeScope: 'common',
  },
];

/**
 * Returns the 5 structured service clauses for the selected service mode.
 */
export function getClausesByMode(mode: ServiceMode): ServiceClause[] {
  const [c1, c2] = MODE_SPECIFIC_CLAUSES[mode];
  const [c3, c4, c5] = COMMON_CLAUSES;
  return [
    { ...c1 },
    { ...c2 },
    { ...c3 },
    { ...c4 },
    { ...c5 },
  ];
}

/**
 * Creates a fresh all-unchecked acceptance map.
 * Clauses must never be pre-checked.
 */
export function createInitialClauseAcceptance(): ClauseAcceptanceMap {
  return {
    c1: false,
    c2: false,
    c3: false,
    c4: false,
    c5: false,
  };
}

/**
 * Returns true if and only if all 5 clauses for the given service mode are explicitly accepted (=== true).
 */
export function areAllClausesAccepted(
  mode: ServiceMode,
  acceptedMap: Record<string, boolean>,
): boolean {
  const clauses = getClausesByMode(mode);
  return clauses.every((clause) => acceptedMap[clause.id] === true);
}
