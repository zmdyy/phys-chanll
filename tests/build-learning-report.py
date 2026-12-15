import json,csv,collections,re
from pathlib import Path
p=Path(__file__).resolve().parent.parent;r=json.loads((p/'learning-relations.json').read_text());qs=json.loads((p/'learning-question-review-snapshot.json').read_text());bank={q['id']:q for q in qs};byFrom=collections.defaultdict(list)
for e in r['relations']:byFrom[e['from']].append(e)
facts=['苹果质量','鸡蛋质量','人体质量','课桌高度估测','步行速度估测','声强级单位','地磁偏角','发现电磁感应','听觉范围','超声波频率','次声波范围','电功率估测','标准大气压','水的密度','体温估测','真空中波速','惯性定律','轮轴原理','核裂变']
# A drafting brief describes the missing step, never an already-authored question.
scenarios={
'速度':'给出两段路程和各段时间，先确定总路程与总时间，比较全程速度与两段速度平均值。数字优先整除。',
'长度测量':'给出非零起点、分度值和单端估读图，先判断读数位数，再用两端读数差求长度。不要两端都估读。',
'时间测量':'给出分针与秒针组合读数，先确认经过的分钟数，再选择秒针所处半周，比较两次时刻差。',
'参照物':'同一辆车相对地面与车内座椅分别判断运动状态，再由状态反求所选参照物。',
'平均速度':'给出不等时长的两段运动，先合并全程再比较平均速度；避免直接平均两段速度。',
'声音产生':'同时给出发声体与附近物体振动，先定位声源，再选择可证明振动发声的操作。',
'声音传播':'比较真空罩与水中声呐，先判断介质是否存在，再解释声音变化；测距另识别往返。',
'音调':'给出不同横轴时间尺度的波形，先按单位时间计算振动次数，再比较音调。',
'响度与音色':'同音高的两种乐器给出波形，分别控制频率与振幅，避免把响度差当音色差。',
'声的利用':'对声呐测距与超声碎石作功能对照，再判断兼有检测与治疗的复合操作使用哪种功能。',
'噪声控制':'给出声源仍工作的场景与三种改造措施，先判断措施所在位置，再匹配降噪途径。',
'噪声辨析':'同一段音乐分别用于演出与考试期间，依据是否干扰正常活动判断噪声，不按是否悦耳判断。',
'隔音实验':'两种隔音材料同时改变厚度与距离，先找出不能比较的原因，再补全公平对照。',
'温度测量':'给出正负温度、不同分度值及浸入方式，先确认测量是否合法，再进行温度差计算。',
'晶体熔化':'结合恒温段图像与供热条件，分别判断物态、温度和是否吸热；非晶体对照不共用恒温假设。',
'汽化':'比较室温蒸发与沸腾，结合风速或气压变化判断温度和吸热，明确不是空气被风扇制冷。',
'液化':'将水蒸气遇冷与压缩体积对照，先判物态再选择液化条件，区别白气和水蒸气。',
'升华与凝华':'给出霜、雾及干冰三个场景，先识别变化前后状态，再判断吸放热。',
'直线传播':'比较小孔成像、影子与水中筷子，先识别成因，再预测孔距改变时的图像变化。',
'反射定律':'已知两实际光线夹角，求反射光线与镜面夹角，明确先平分再取余角，两步均需使用。',
'反射作图':'转动镜面并固定入射光，先重新作法线，再比较反射方向。单题只加入一个改变条件。',
'平面镜成像':'物体沿斜向接近镜面，先作对称像再判断物像距离，区分像大小与观察视角。',
'折射现象':'从观察位置反推水中物体真实位置，结合反向延长线区分实际光路与看到的虚像。',
'折射作图':'把已有入水光路反向使用，先交换入射与出射介质，再根据光路可逆确定方向。',
'色散与物色':'给出有色光照射有色纸与透明片，先判断入射光中有哪些颜色，再分析反射或透射。',
'透镜对光的作用':'给出本来会聚的入射光束，比较经过凹透镜后的会聚程度，区分发散作用与出射光实际发散。',
'凸透镜特殊光线':'逆向给出一条出射平行光，要求判断原入射光从何处通过，并据光心光线排除错误图。',
'凹透镜特殊光线':'给出出射平行光，反推入射光指向的焦点，明确是实际入射线的延长线。',
'生活中的透镜':'要求调大清晰相机或投影实像，先确定物距所在区域，再选择同时满足成像大小与清晰度的操作。',
'成像性质':'从像为倒立放大反推物距范围，再移动至二倍焦距处预测变化，避免直接重述成像表。',
'动态变化':'已知像变小且更靠近透镜，反推物体移动方向，并说明实像条件。',
'实验操作':'屏上像偏离中心，指定只能移动一个器件，依据倒立关系选调整方向。',
'实验现象分析':'同时提供部分遮挡与移动光屏两种现象，区分亮度变化与是否能成清晰像。',
'眼睛和眼镜':'保留“看远清楚看近模糊”或相反症状，不给近远视名称，连续推断像的位置及矫正透镜；分别记录两步。',
'质量':'在形状、地点或状态变化时保留物质总量条件，再与物体重力变化作对照。',
'天平':'给出砝码总质量和实尺游码图，先选择正确读数边，再相加求质量；调平与称量分别命制。',
'密度':'将均匀物块切分后给出某部分质量体积，先确认密度不变，再反求其余部分物理量。',
'测体积与密度':'比较两种液体密度实验顺序，先追踪残留影响的是哪一个测量量，再判断密度偏差方向。',
'力的作用':'给出两个物体相互挤压，先分别确定研究对象，再判断各自受到的力与形变。',
'重力':'矿石在地球与月球间转移，先判质量不变，再比较重力与可用测量工具，明确月面存在重力。',
'弹簧测力计':'给出倾斜拉动或量程更换的图，先识别使用条件，再读数并与物体重力区分。',
'惯性与运动':'车辆刹车与转弯采用不同运动方向，先判断乘客原运动状态，再分析相对车体的表现。',
'平衡力':'先指定研究对象，再从多个力中选平衡力与相互作用力，方向与作用物体都需核对。',
'滑动摩擦':'物块与传送带同向但速度不同，先求相对滑动方向，再判断摩擦方向；给临界等速作对照。',
'静摩擦':'改变外推力但物体仍静止，先列平衡关系，再比较静摩擦力大小，不套固定摩擦值。',
'摩擦力':'给出动静两种状态，先识别摩擦类型，再由平衡或相对滑动判断方向与大小。',
'固体压强':'物体倒放或被竖直提拉但未离地，先求压力与有效接触面积，再判断压强。',
'压力与重力':'水平地面、斜面、竖直墙面对照，先判施受力对象与法向，再用平衡条件判断压力大小。',
'液体压强':'容器倾斜后给出液面与测点位置，先确定竖直深度，再比较压强；避免用斜长代深度。',
'大气压':'吸管或覆纸杯中改变是否密封的条件，先判断内外压差，再预测能否维持原现象。',
'流体压强':'用喷雾器图改变气流方向，先比较流速再判断压强差及液体上升方向。',
'浮力测量':'同一物体从空气吊入液体，先识别测力计读的是拉力，再结合平衡求浮力，区别压力差法。',
'阿基米德原理':'同一块体依次部分浸入、浸没、露出，先判排液体积变化，再比较浮力，液体密度保持不变。',
'浮沉条件':'同一物体比较漂浮、悬浮与被外力按住浸没，先判平衡条件是否包含外力，再决定能否用浮力等于重力。',
'密度计':'同一密度计在两液体中漂浮，先确定浮力相同，再由排液体积反推液体密度。',
'做功':'给出不同力方向和物体移动方向，先判断该力是否做功，再选择与该力同向的距离。',
'功率':'给出不同质量学生爬同层楼的时间，先比较各自做功，再比较功率，避免只比用时。',
'动能':'质量、速度分别改变时判断可否比较，若使用实验图则先控制无关变量，不超纲使用动能公式。',
'杠杆':'给斜向拉力和转轴图，先作力臂，再计算平衡；力臂不能直接当杠杆长度。',
'滑轮':'改变绳端固定位置，先根据装置数承重绳段，再求拉力或绳端距离，限制一次只反求一个量。',
'机械效率':'在同一滑轮组中改变提升物重，先明确有用功和额外功，再判断效率变化；逆求物重保留不限时条件。',
'比热容':'给出质量不同的两物体吸热图，先控制或换算单位质量，再比较比热容，温升用温度差。',
'内能变化':'将恒温熔化与降温放热对照，分别判断温度、内能和热量，避免把热量当储存量。',
'分子动理论':'对比分子扩散与粉尘宏观运动，先判观察对象尺度，再判断哪项能提供微观运动证据。',
'热值与效率':'燃料燃烧加热水，先由燃料热值求放热，再区分水吸热与散失热，逆求时控制两步以内。',
'热机':'给出气门与活塞方向图，先判冲程，再判断能量转化或进气内容。',
'能量守恒':'给出同时有转化和转移的场景，先划定研究系统，再分别跟踪能量去向。',
'电荷':'给出接触与不接触的两个过程，先判断电子是否跨物体转移，再区分摩擦起电和感应重新分布。',
'电流和电路':'图面重排但节点不变，先识别通路、断路或短路，再追踪规定电流方向。',
'电流表':'先追踪电流表所在支路，再用串联规则与正负接线柱检查接法，最后用正确量程读数。',
'电流规律':'给出含三个电表的并联图，先识别干路与支路，再从两表差求第三表示数。',
'电压测量':'先用导线等势关系确定电压表两端节点，再判断测量对象与极性。',
'电压规律':'给出电压表跨接一段导线或两个串联器件的图，先找节点，再运用电压和或相等关系。',
'电阻':'导线拉长体积保持不变，先识别长度和横截面积同时变化，再定性判断电阻变化。',
'变阻器':'给出滑片移动方向与接线柱，先追踪有效电阻丝段，再预测电路电流变化。',
'电流影响因素':'探究电流与电阻时换入更大电阻，先分析分压变化，再选择调节变阻器保持被测电压。',
'欧姆定律':'由U-I图或电路测量获得已知量，先识别定值条件，再选择公式正反求，换坐标后重新解释斜率。',
'串并联应用':'图面重排后先识别串并联关系，再求等效电阻；增加支路时结合干路电流解释总阻值变化。',
'伏安法':'分别给出定值电阻与小灯泡数据，先判断能否取电阻平均值，再依据温度影响解释差异。',
'电功率':'同一用电器正常与非正常工作对照，先确定实际电压电流，再区分实际功率和额定功率。',
'电能':'由电能表脉冲与通电时间求平均功率，先将脉冲折算为电能，再除以时间，数字整除。',
'焦耳定律':'同电流与同电压两个条件对照，先确认控制量，再判断电阻增大时产热如何变化。',
'电功与电热':'把纯电阻产热、电动机输出机械功和水吸热分开，先画能量去向，再算目标热量。',
'安全用电':'给出高低压不同场景，判断安全距离或接触风险，避免把关闭开关理解为一定不带电。',
'家庭电路':'结合开关接线位置与保险丝材料，先定位火线和保护元件，再辨认哪种故障下仍有触电或过流风险。',
'磁场':'先区分磁场方向与磁感线模型，再将小磁针N极指向映射到具体位置。',
'电生磁':'电流反向后先判断磁场变化，再推断小磁针新方向，和磁生电作对照。',
'电磁铁':'同时变化匝数与电流时先判能否单独比较，再设计只改变一个因素的对照。',
'电动机':'磁场与电流分别反向，先分别判断受力方向，再讨论二者同时反向的结果。',
'换向器':'给出线圈转过半周的图，先判受力方向会否改变，再说明为何需同步反向电流。',
'电磁感应':'给导体运动方向图，先判是否切割磁感线与电路是否闭合，再预测能否产生感应电流。',
'电磁波':'在通信场景中区分声波与电磁波，先确认传播介质条件，再用波速波长频率关系计算。',
'能源分类':'同一能源分别按加工来源和可再生性分类，先明确分类维度，再判断选项，避免混用标准。',
'核能':'将裂变和聚变过程图对照，先判原子核数目与大小变化，再匹配应用。'}
pointRows=[]
for row in r['points']:
 ids=row['questions'];q0=bank[ids[0]];path=q0['path'];es=[e for qid in ids for e in byFrom[qid]];ts=[e for e in es if e['transfer']];pr=[e for e in es if e['kind']=='T0'];co=[e for e in es if e['kind'] not in ('T0','T5')];
 fact=any(row['point']==term for term in facts)
 formula=' · 求' in row['point']
 policy='事实记忆，迁移在上级知识中验证' if fact else '公式方向，按公式族验证应用迁移' if formula else '需要考查点级迁移方向'
 if ts:action='复用现有迁移题'
 elif fact:action='复用巩固，不强制单独补迁移题'
 elif formula and co:action='复用正反求，补公式族情境或图形应用'
 elif row['candidates']>1:action='扩展现有模板的条件、图形或新增推理步骤'
 elif co:action='先联练已审核关联题，再补本考查点独立检测'
 else:action='需补充独立变式或合适迁移题'
 core=path['core'];brief=next((text for key,text in sorted(scenarios.items(),key=lambda t:-len(t[0])) if key in core),None)
 if not brief:brief='围绕“'+core+'”先明确“'+row['point']+'”的适用条件，再设计条件不满足的对照情境；不得仅改题号或人物。'
 if fact:brief='该点以事实识记或单步定义为主。保留不同表达的检测，在“'+core+'”的应用题中验证调用能力，不为该事实单独增加多步骤迁移题。'
 pointRows.append({'pointId':row['pointId'],'book':path['book'],'chapter':path['chapterTitle'],'section':path['sectionTitle'],'core':core,'point':row['point'],'questions':ids,'candidateForms':row['candidates'],'templates':row['templates'],
 'assessmentPolicy':policy,'reuse':[dict(from_=e['from'],to=e['to'],type=e['kind'],reason=e['step']) for e in co],
 'prerequisites':[e['from']+'→'+e['to'] for e in pr], 'transfers':[e['from']+'→'+e['to']+' '+e['step'] for e in ts],
 'errorTagBaseQuestions':sum(bool(bank[id].get('misconceptions')) for id in ids),
 'nextAction':action,'draftingBrief':brief,'priority':'高' if path['book']=='八下' and not ts else '中' if not fact and not ts else '常规',
 'completionBoundary':'命题方向建议，尚未生成或审核新题' if not ts and not fact else '现有题可用；不代表全部方向均已掌握'})
assert len(pointRows)==len(r["points"])==len({x["pointId"] for x in pointRows}) and len(bank)==r["questionCount"]
p.joinpath('learning-point-analysis.json').write_text(json.dumps(pointRows,ensure_ascii=False,indent=2))
cols={'pointId':'考查点编号','book':'册别','chapter':'章节','section':'小节','core':'核心知识点','point':'具体考查点','questions':'现有题号','candidateForms':'现有题面数','templates':'现有模板数','assessmentPolicy':'迁移评价层级','reuse':'可复用巩固关系','prerequisites':'前置检测关系','transfers':'已审核迁移方向','errorTagBaseQuestions':'原始题面具备错误线索的题数','nextAction':'后续处理','draftingBrief':'命题方向建议','priority':'优先级','completionBoundary':'完成边界'}
with p.joinpath('全库考查点分析与补题清单.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(cols.values())
 for row in pointRows:
  vals=[]
  for k in cols:
   v=row[k]
   if k=='reuse':v=' | '.join(e['from_']+'→'+e['to']+' '+e['type'] for e in v)
   elif isinstance(v,list):v=' | '.join(v)
   vals.append(v)
  w.writerow(vals)
# Include every authored active link, keeping derived formula directions distinguishable.
with p.joinpath('全库可用训练关系.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['原题','目标题','类型','可作迁移验证','推理变化或使用边界'])
 for e in r['relations']:w.writerow([e['from'],e['to'],e['kind'],e['transfer'],e['step']])
chapterStats=[]
for chapter,rows in collections.OrderedDict((x['chapter'],[]) for x in pointRows).items():
 rows=[x for x in pointRows if x['chapter']==chapter]
 chapterStats.append((chapter,len(rows),sum(bool(x['transfers']) for x in rows),sum(x['candidateForms']==1 for x in rows),sum(x['templates']==1 and x['candidateForms']>1 for x in rows)))
stats={'initialCandidateDecisions':r['originalCandidateReview'],'activeRelations':len(r['relations']),'transferEdges':sum(e['transfer'] for e in r['relations']),'transferSourcePoints':sum(bool(x['transfers']) for x in pointRows),'pointPolicies':dict(collections.Counter(x['assessmentPolicy'] for x in pointRows)),'actions':dict(collections.Counter(x['nextAction'] for x in pointRows)), 'chapters':chapterStats}
p.joinpath('learning-analysis-summary.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2))
print(json.dumps(stats,ensure_ascii=False,indent=2))
