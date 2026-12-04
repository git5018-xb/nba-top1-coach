/* 资料馆：只收录核实过的基础事实；详细版本信息以出版社/官方出处为准。
 * kind: book | person | system | skill | rule ; level: 入门/进阶/带队实战 ; scene: 进攻/防守/转换/特殊情况/综合 */
const wc = q => 'https://search.worldcat.org/search?q=' + encodeURIComponent(q);
window.LIBRARY = [
  // ---------- 书目 ----------
  { id: 'b1', kind: 'book', title: 'Practical Modern Basketball', author: 'John Wooden（约翰·伍登）', edition: '首版 1966；后续有第3版（1999）', level: '带队实战', scene: '综合', topic: '执教体系', who: '准备独立带队的教练', lessons: ['L1', 'L7'], read: [{ t: 'WorldCat 馆藏检索', u: wc('Practical Modern Basketball Wooden') }], guide: '伍登把教练工作拆成训练组织、基本功和攻防原则。读的时候重点看他如何把一节训练课安排到分钟级，并对照本应用第7课“30秒说清一件事”。', license: '受版权保护，仅提供书目与原创导读' },
  { id: 'b2', kind: 'book', title: 'Basketball: Multiple Offense and Defense', author: 'Dean Smith（迪恩·史密斯）', edition: 'Prentice-Hall，1981', level: '带队实战', scene: '综合', topic: '攻防体系', who: '有比赛经验的球员、教练', lessons: ['L4', 'L6'], read: [{ t: 'WorldCat 馆藏检索', u: wc('Basketball Multiple Offense and Defense Dean Smith') }], guide: '史密斯的体系强调多种防守轮换使用（包括陷阱与紧逼）。建议配合第4课破紧逼与第6课联防阅读，体会“防守变化”如何服务比赛节奏。', license: '受版权保护，仅提供书目与原创导读' },
  { id: 'b3', kind: 'book', title: 'The Triple-Post Offense', author: 'Fred "Tex" Winter（泰克斯·温特）', edition: 'Prentice-Hall，1962', level: '进阶', scene: '进攻', topic: '三角进攻', who: '研究进攻体系的教练', lessons: ['L1'], read: [{ t: 'WorldCat 馆藏检索', u: wc('The Triple-Post Offense Tex Winter') }], guide: '三角进攻的原点。核心是空间（约15~18英尺间距）和“读防守做选择”，与第1课的“谁来协防就传给谁的人”是同一种思维。', license: '受版权保护，仅提供书目与原创导读' },
  { id: 'b4', kind: 'book', title: 'Eleven Rings: The Soul of Success', author: 'Phil Jackson、Hugh Delehanty', edition: 'Penguin Press，2013', level: '带队实战', scene: '综合', topic: '团队管理', who: '带队教练', lessons: ['L7'], read: [{ t: 'WorldCat 馆藏检索', u: wc('Eleven Rings Phil Jackson') }], guide: '杰克逊回顾执教生涯，涉及三角进攻落地与更衣室管理。阅读重点：如何在暂停与训练中给明星球员“可执行”的角色。', license: '受版权保护，仅提供书目与原创导读' },
  { id: 'b5', kind: 'book', title: 'Basketball on Paper', author: 'Dean Oliver', edition: 'Potomac Books，2004', level: '进阶', scene: '综合', topic: '数据分析', who: '想用数据评估比赛的教练与研究者', lessons: ['L8'], read: [{ t: 'WorldCat 馆藏检索', u: wc('Basketball on Paper Dean Oliver') }], guide: '提出“四要素”（投篮效率、失误、篮板、罚球）。带队复盘时可用它检查：破紧逼课里的“活球失误”就是四要素中的失误项。', license: '受版权保护，仅提供书目与原创导读' },
  { id: 'b6', kind: 'book', title: 'SprawlBall', author: 'Kirk Goldsberry', edition: 'Houghton Mifflin Harcourt，2019', level: '入门', scene: '进攻', topic: '投篮空间', who: '篮球爱好者', lessons: ['L1'], read: [{ t: 'WorldCat 馆藏检索', u: wc('SprawlBall Goldsberry') }], guide: '用投篮分布图解释现代NBA的空间变化。适合入门用户理解“为什么底角三分重要”。', license: '受版权保护，仅提供书目与原创导读' },
  { id: 'b7', kind: 'book', title: '篮球的13条原始规则（James Naismith, 1891）', author: 'James Naismith（詹姆斯·奈史密斯）', edition: '1892年1月发表于斯普林菲尔德学院校刊 The Triangle', level: '入门', scene: '综合', topic: '规则历史', who: '所有人', lessons: [], read: [{ t: '下方全文（公版）', u: '#lib/b7' }], guide: '篮球诞生时只有13条规则。对照今天的FIBA/NBA规则，可以看到“不可持球跑动”“不得推人”等原则至今未变。', license: '1891年文本，已属公版，下方内嵌中文译文（本项目翻译）',
    fulltext: ['1. 球可以用单手或双手向任何方向扔。', '2. 球可以用单手或双手向任何方向拍击（但不得用拳头）。', '3. 队员不得持球跑动，必须在接球的位置把球扔出；高速奔跑中接球者若试图停下，可予以宽容。', '4. 球必须用手持握，不得用手臂或身体夹球。', '5. 不得以任何方式用肩撞、抓、推、绊或打击对手。第一次违反记犯规，第二次则取消资格直到下一个球进；若明显有意伤人，则全场取消资格且不得换人。', '6. 用拳击球、违反第3、4条及第5条所述行为，均为犯规。', '7. 任何一方连续三次犯规，判对方得一球（连续指期间对方未犯规）。', '8. 球被从地面扔进或拍进篮子并留在其中即为进球，防守方不得触碰或干扰篮子；若球停在篮边而对方移动了篮子，算进球。', '9. 球出界时，由第一个触球者掷回场内；有争议时由裁判直接掷入场内。掷球者限时5秒，超时则球归对方。任何一方故意拖延，裁判判其犯规。', '10. 副裁判（umpire）判定犯规，并在一方连续三次犯规时通知主裁判，有权按第5条取消资格。', '11. 主裁判（referee）判定球的归属、何时出界、归哪方，并计时、判进球、记录进球数。', '12. 比赛分两个15分钟的半场，中间休息5分钟。', '13. 进球多者获胜；平局时经双方队长同意，可继续比赛直到再进一球。'] },
  { id: 'b8', kind: 'book', title: 'Toughness: Developing True Strength On and Off the Court', author: 'Jay Bilas', edition: 'New American Library，2013', level: '入门', scene: '综合', topic: '球员素养', who: '球员', lessons: ['L2'], read: [{ t: 'WorldCat 馆藏检索', u: wc('Toughness Jay Bilas') }], guide: '把“强硬”拆成具体行为：退防冲刺、喊话、掩护到位。可作为第2课退防要求的阅读材料。', license: '受版权保护，仅提供书目与原创导读' },

  // ---------- 球员与教练 ----------
  { id: 'p1', kind: 'person', title: '菲尔·杰克逊 Phil Jackson', role: '教练', level: '带队实战', scene: '进攻', topic: '三角进攻', lessons: ['L7'], facts: '作为主教练率公牛（6次）与湖人（5次）共获11次NBA总冠军。以三角进攻和人员管理著称。', source: 'https://www.nba.com/' },
  { id: 'p2', kind: 'person', title: '格雷格·波波维奇 Gregg Popovich', role: '教练', level: '带队实战', scene: '进攻', topic: '传导球体系', lessons: ['L1'], facts: '执教圣安东尼奥马刺，获5次NBA总冠军（1999、2003、2005、2007、2014）。2014年马刺以极高频率的传导球著称（“好球胜过好投”）。', source: 'https://www.nba.com/spurs/' },
  { id: 'p3', kind: 'person', title: '约翰·伍登 John Wooden', role: '教练', level: '带队实战', scene: '综合', topic: '执教体系', lessons: ['L7'], facts: '率UCLA在12年内获10次NCAA冠军（1964—1975），以训练计划精细化著称。', source: 'https://uclabruins.com/' },
  { id: 'p4', kind: 'person', title: '斯蒂芬·库里 Stephen Curry', role: '球员', level: '入门', scene: '进攻', topic: '无球跑动与投射', lessons: ['L1', 'L3'], facts: '金州勇士后卫，2次常规赛MVP（2015、2016，其中2016年为全票），4次NBA总冠军。其无球掩护与远距离投射改变了防守站位。', source: 'https://www.nba.com/player/201939/stephen-curry' },
  { id: 'p5', kind: 'person', title: '尼古拉·约基奇 Nikola Jokić', role: '球员', level: '进阶', scene: '进攻', topic: '高位策应', lessons: ['L6'], facts: '丹佛掘金中锋，3次常规赛MVP（2021、2022、2024），2023年获总冠军与总决赛MVP。高位/肘区策应是攻联防与挡拆的样板。', source: 'https://www.nba.com/player/203999/nikola-jokic' },
  { id: 'p6', kind: 'person', title: '史蒂夫·纳什 Steve Nash', role: '球员', level: '进阶', scene: '转换', topic: '快攻与挡拆', lessons: ['L2', 'L5'], facts: '连续两年常规赛MVP（2005、2006），太阳队“7秒或更少”快节奏体系的核心控卫。', source: 'https://www.nba.com/' },

  // ---------- 球队战术体系 ----------
  { id: 's1', kind: 'system', title: '三角进攻 Triangle Offense', level: '进阶', scene: '进攻', topic: '三角进攻', lessons: ['L1'], facts: '源自泰克斯·温特的三柱进攻（Triple-Post），由菲尔·杰克逊在公牛与湖人发扬。强侧三人构成三角（低位、侧翼、底角），弱侧两人形成“两人游戏”，强调间距与读防守。', source: wc('The Triple-Post Offense') },
  { id: 's2', kind: 'system', title: '“7秒或更少”快节奏 (Seven Seconds or Less)', level: '进阶', scene: '转换', topic: '快攻', lessons: ['L2', 'L3'], facts: '迈克·丹东尼执教太阳（2003—2008）时期的快节奏理念：争取在进攻时间前7秒内出手，大量快攻、二次快攻与挡拆。', source: wc('Seven Seconds or Less Jack McCallum') },
  { id: 's3', kind: 'system', title: '2-3 联防 / 1-3-1 联防', level: '进阶', scene: '防守', topic: '联防', lessons: ['L6'], facts: '区域防守按区域而非对位分工。2-3保护篮下与底线、弱点在高位与侧翼；1-3-1适合夹击与压迫、弱点在底角与底线。', source: '#lesson/L6' },
  { id: 's4', kind: 'system', title: '挡拆防守：沉退 / 换防 / 上提 / Ice', level: '进阶', scene: '防守', topic: '挡拆', lessons: ['L5'], facts: '沉退（drop）放中投保篮下；换防（switch）消灭掩护但产生错位；上提（hedge/show）短暂阻持球人后回位；Ice（也称 down/blue）阻止边线挡拆进入中路。', source: '#lesson/L5' },
  { id: 's5', kind: 'system', title: '全场紧逼：1-2-1-1 / 2-2-1', level: '带队实战', scene: '防守', topic: '全场紧逼', lessons: ['L4'], facts: '1-2-1-1 以发球人前一人干扰、两人在边线夹击、一人封中路、一人看门；2-2-1 更保守，两线逼慢推进。破紧逼的通用原则：边线接应、中路闪切、发球后进场做回传点、不在夹击中运球。', source: '#lesson/L4' },

  // ---------- 个人技术 ----------
  { id: 'k1', kind: 'skill', title: '三威胁姿势', level: '入门', scene: '进攻', topic: '持球基本功', lessons: ['L1', 'L3'], facts: '接球后球在胸腹与髋之间，膝屈、面向篮筐，同时具备投、突、传三种威胁。教学口令：“接球——面框——看人”。', source: '#lesson/L1' },
  { id: 'k2', kind: 'skill', title: '被夹击时的持球', level: '入门', scene: '进攻', topic: '破紧逼', lessons: ['L4'], facts: '停球后用轴心脚转身，球举过头或摆在远离防守人的一侧，用头球（过顶传球）或击地传球越过夹击。关键是“抬头”——在夹击合拢前看到空位。', source: '#lesson/L4' },
  { id: 'k3', kind: 'skill', title: '退防冲刺与喊话', level: '入门', scene: '转换', topic: '退防', lessons: ['L2'], facts: '丢球瞬间先冲刺到球的前面再回头找人；第一人保护篮筐，第二人拦球；喊出“球！”“我有！”“换！”。', source: '#lesson/L2' },
  { id: 'k4', kind: 'skill', title: '掩护与借掩护', level: '进阶', scene: '进攻', topic: '挡拆', lessons: ['L5', 'L8'], facts: '掩护人双脚与肩同宽站定，掩护角度对着防守人；借掩护人先反向带一步，贴着掩护人髋部走（“擦肩”），出来后立即抬头。', source: '#lesson/L5' },

  // ---------- 竞赛规则（FIBA 与 NBA 分开标注） ----------
  { id: 'r1', kind: 'rule', org: 'FIBA', title: 'FIBA：8秒规则', version: 'FIBA Official Basketball Rules 2024', article: '第28条 8秒', level: '入门', scene: '特殊情况', topic: '全场紧逼', lessons: ['L4'], facts: '一队在后场控制活球时，须在8秒内使球进入前场。破紧逼时的计时压力即来自此条。', source: 'https://www.fiba.basketball/en/rules', scope: 'FIBA主办及采用FIBA规则的国际/国内比赛（含CBA等多数国内赛事，以各赛事竞赛规程为准）' },
  { id: 'r2', kind: 'rule', org: 'FIBA', title: 'FIBA：24秒（进攻计时）', version: 'FIBA Official Basketball Rules 2024', article: '第29条 24秒', level: '入门', scene: '综合', topic: '进攻计时', lessons: ['L8'], facts: '控制活球的队须在24秒内投篮出手；前场重新获得控制等情形按规则复位为14秒。', source: 'https://www.fiba.basketball/en/rules', scope: '同上' },
  { id: 'r3', kind: 'rule', org: 'FIBA', title: 'FIBA：暂停', version: 'FIBA Official Basketball Rules 2024', article: '第18条 暂停', level: '带队实战', scene: '特殊情况', topic: '暂停与换人', lessons: ['L7'], facts: '每队上半场2次、下半场3次暂停，且第四节最后2分钟内最多使用2次；每次暂停1分钟。', source: 'https://www.fiba.basketball/en/rules', scope: '同上' },
  { id: 'r4', kind: 'rule', org: 'FIBA', title: 'FIBA：最后两分钟暂停后前场掷界外球', version: 'FIBA Official Basketball Rules 2024', article: '第17条 掷界外球', level: '带队实战', scene: '特殊情况', topic: '最后一攻', lessons: ['L8', 'L7'], facts: '第四节及决胜期最后2分钟，后场获得掷界外球权的队请求暂停后，可选择在前场掷界外球线处掷界外球。', source: 'https://www.fiba.basketball/en/rules', scope: '同上' },
  { id: 'r5', kind: 'rule', org: 'FIBA', title: 'FIBA：球回后场', version: 'FIBA Official Basketball Rules 2024', article: '第30条 球回后场', level: '入门', scene: '特殊情况', topic: '全场紧逼', lessons: ['L4'], facts: '在前场控制活球的队不得使球回到后场。破紧逼过半场后，靠近中线接球要注意脚的位置。', source: 'https://www.fiba.basketball/en/rules', scope: '同上' },
  { id: 'r6', kind: 'rule', org: 'NBA', title: 'NBA：24秒进攻计时', version: 'NBA Official Rules（当季版，官网发布）', article: 'Rule No. 7 — 24-Second Clock（节号以官方当季版本为准）', level: '入门', scene: '综合', topic: '进攻计时', lessons: ['L8'], facts: '控球队须在24秒内投篮出手并触及篮圈；部分情形重置为14秒。', source: 'https://official.nba.com/rulebook/', scope: 'NBA常规赛与季后赛' },
  { id: 'r7', kind: 'rule', org: 'NBA', title: 'NBA：8秒推进与球回后场', version: 'NBA Official Rules（当季版，官网发布）', article: 'Rule No. 10 — Violations and Penalties（节号以官方当季版本为准）', level: '入门', scene: '特殊情况', topic: '全场紧逼', lessons: ['L4'], facts: 'NBA同样要求8秒内将球推进至前场，并禁止球回后场；违例归入第10条“违例与罚则”。', source: 'https://official.nba.com/rulebook/', scope: 'NBA常规赛与季后赛' },
  { id: 'r8', kind: 'rule', org: 'NBA', title: 'NBA：暂停与最后时刻推进', version: 'NBA Official Rules（当季版，官网发布）', article: 'Rule No. 5 — Scoring and Timing（暂停相关节，节号以官方当季版本为准）', level: '带队实战', scene: '特殊情况', topic: '最后一攻', lessons: ['L8', 'L7'], facts: 'NBA第四节及加时最后2分钟内暂停后，球队可选择在前场掷界外球线发球。暂停次数与限制以当季规则为准。', source: 'https://official.nba.com/rulebook/', scope: 'NBA常规赛与季后赛' }
];
window.LIB_KINDS = { book: '书目', person: '球员与教练', system: '战术体系', skill: '个人技术', rule: '竞赛规则' };

/* 联网搜索：中文 → 英文术语扩展 */
window.TERM_MAP = {
  '全场紧逼': '"full-court press" basketball', '破紧逼': '"press break" basketball', '转换防守': '"transition defense" basketball',
  '退防': '"transition defense" basketball', '快攻': '"fast break" basketball', '挡拆': '"pick and roll" basketball',
  '联防': '"zone defense" basketball', '区域防守': '"zone defense" basketball', '人盯人': '"man-to-man defense" basketball',
  '暂停': '"timeout" basketball performance', '换人': '"substitution" basketball', '最后一攻': '"end of game" basketball decision',
  '空间': '"spacing" basketball offense', '传球': '"passing network" basketball', '篮板': '"rebounding" basketball',
  '夹击': '"double team" basketball', '投篮': '"shooting" basketball', '教练': 'basketball coaching', '战术': 'basketball tactics',
  '二次快攻': '"secondary break" basketball', '防守': 'basketball defense', '进攻': 'basketball offense'
};

/* 视频（本项目原创战术动画，由 tools/record.html 从战术板录制） */
window.VIDEOS = [
  { id: 'v1', title: '末节破全场紧逼：两种防守变化', src: 'video/v1-press.webm', vtt: 'video/v1-press.vtt', lesson: 'L4', segs: [{ play: 'press-a' }, { play: 'press-b' }], source: '本项目原创战术动画（由战术板数据渲染）',
    chapters: [] },
  { id: 'v2', title: '丢失球权后如何退防落位', src: 'video/v2-transition.webm', vtt: 'video/v2-transition.vtt', lesson: 'L2', segs: [{ play: 'transition-d' }], source: '本项目原创战术动画（由战术板数据渲染）',
    chapters: [] }
];
