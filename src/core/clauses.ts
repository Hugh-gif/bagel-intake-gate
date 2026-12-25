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
      title: '排课、改期与迟到规则',
      content:
        '约课确认后如需取消或改期，须至少提前 6 小时告知；距开课不足 6 小时临时取消（突发急性疾病凭当日医疗凭证除外）按正常消课处理。单自然月内迟到超过 30 分钟享有最多 2 次包容豁免（课程结束时间按原排课顺延或压缩），当月超出 2 次后教练有权视排课档期占用情况酌情按消课处理；若因教练个人原因临时爽约，除顺延补课外按对等原则给予课时补偿。',
      modeScope: 'offline_1v1',
    },
    {
      id: 'c2',
      title: '课程有效期与停课冻结',
      content:
        '兼顾不同学员每周可排课频次差异，常规课包按每 12 节课 90 天核算有效期（自首节课起算）。有效期内如遇长途出差、伤病或特殊生理周期，可提前沟通申请阶段性停课冻结；未提前报备的长期无故断训，逾期后将按周期规则核销。',
      modeScope: 'offline_1v1',
    },
  ],
  online_monthly: [
    {
      id: 'c1',
      title: '线上沟通与反馈时效',
      content:
        '线上指导采取周期跟进机制（含训练计划动态迭代、动作视频纠错与日常营养调控）；教练通常在约定工作时段内集中批复数据与视频，非紧急医疗情况不设凌晨即时陪聊；学员需按约定频率上传核心训练视频与复盘反馈，以确保远程调控的准确性。',
      modeScope: 'online_monthly',
    },
    {
      id: 'c2',
      title: '服务周期与冻结边界',
      content:
        '线上定制服务自正式启动日起按自然月（30 天/期）连续计算；服务期内如遇突发伤病或不可抗力无法执行计划超过 7 天，须提前向教练报备申请暂停顺延，未提前沟通的自行断更周期按正常服务期计算。',
      modeScope: 'online_monthly',
    },
  ],
};

const COMMON_CLAUSES: readonly [ServiceClause, ServiceClause, ServiceClause] = [
  {
    id: 'c3',
    title: '贝果 FitLab 记录配合义务',
    content:
      '科学调控依赖客观日常数据，本人同意在合作期间使用教练指定的「贝果 FitLab」系统如实记录日常饮食、体重体征与睡眠恢复情况。本人知悉教练不承诺违背生理规律的“极速暴瘦”；若因拒绝记录日常数据、长期隐瞒饮食或出勤/执行率不足导致进度偏离预期，不视为教学交付违约。',
    modeScope: 'common',
  },
  {
    id: 'c4',
    title: '无折扣定价与责任导向退费原则',
    content:
      '课程与指导服务均执行统一透明固定定价（无虚标原价与诱导折扣）。合作期间如中止服务，按责任归属实事求是结算：① 因教练严重失职导致无法履约的，全额退还未消耗费用并依约承担学员合理关联损失；② 因学员个人规划变动单方申请退课的，扣除未消耗部分 10%–15% 的方案定制与档期预留成本后退还余款；③ 经双方坦诚沟通，一致认为终止合作更为合适时，仅按实结算并退还未消耗部分费用，互不收取任何额外违约或补偿费用。',
    modeScope: 'common',
  },
  {
    id: 'c5',
    title: '健康如实告知与非医疗声明',
    content:
      '本人确认上方填写的 PAR-Q+ 筛查及既往伤病信息真实完整，无隐瞒心血管、内分泌及急性骨骼关节病史；本人明确知悉私人教练提供的训练与营养建议属于商业健身指导范畴，不替代临床医疗诊断、药物治疗或医院康复处方，训练期间出现任何身体异常须第一时间如实告知教练。',
    modeScope: 'common',
  },
];

/**
 * Returns the 5 structured service boundary clauses for the selected service mode.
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
 * Enforces Mistake-Proofing Item #02: clauses must never be pre-checked.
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
