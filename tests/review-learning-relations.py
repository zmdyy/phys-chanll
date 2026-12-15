import json,re,csv,itertools,collections
from pathlib import Path
root=Path(__file__).resolve().parent.parent
base=json.loads((root/'tests/fixtures/k1-baseline.json').read_text());qs=json.loads((root/'learning-question-review-snapshot.json').read_text());bank={q['id']:q for q in qs};groups=collections.defaultdict(list)
for q in qs:groups[q['path']['pointId']].append(q)
clean=lambda x:re.sub('<[^>]+>','',str(x))
edges={(e['from'],e['to']):dict(e) for e in base['relations']}
def link(a,b,k,why,errors=()):
 assert a in bank and b in bank and a!=b,(a,b)
 edges[a,b]=dict(from_=a,to=b,kind=k,step=why,errors=list(errors),transfer=k=='T5',reviewed=True)
 edges[a,b]['from']=edges[a,b].pop('from_')
def both(a,b,k,why):
 link(a,b,k,why);link(b,a,k,why)
# Reconsider the first batch against the shared-core and necessary-new-step test.
for a,b in [('n384','n385'),('n386','n387'),('n385','n134'),('n387','n388')]:
 link(a,b,'C','递进关联练习。目标题已直接给出视力类型，不能验证从原症状到成像或矫正的完整推理链')
for a,b in [('n143','n95'),('n95','n143')]:link(a,b,'T3','漂浮与浸没条件对照。分别依赖平衡条件与阿基米德原理，不能替代原考查点迁移检测')
for a,b in [('n95','n200')]:link(a,b,'T3','由定性比较转向比例计算，所求量未交换，归条件变化')
# Within-point cases whose requested reasoning steps differ are explicit.
for a,b in [('q139','q76'),('q139','n46'),('q76','n46'),('n149','n50'),('n149','n51'),('n50','n53'),('n50','n55'),('n149','n54')]:
 link(b,a,'T0','先确认角的定义或两角关系，再进行角度换算',['角','法线','镜面'])
for a,b in [('n50','n51'),('n53','n147'),('n55','n148'),('n55','n147'),('n147','n148')]:both(a,b,'T2','改变镜面朝向、角度标注或图面，保持角度换算关系，不授予迁移资格')
for a,b in [('n52','n150'),('n52','n151'),('n150','n151'),('n54','n152'),('n54','n153'),('n152','n153')]:both(a,b,'T1','同一角度关系的换数或特值训练，计算关系保持不变')
for a,b in [('n11','n177'),('n176','n177')]:link(a,b,'T4','根据等大实像反求二倍焦距物距');link(b,a,'T3','已知二倍焦距条件判断像大小')
for a,b in [('n2','n179'),('q185','n1'),('n1','n178'),('q185','n178')]:both(a,b,'C','改述同一实验条件或同一结论，只作为同类巩固')
for a,b in [('n134','q277'),('n388','q276'),('j-q276','q276')]:link(a,b,'T3','从单独选择矫正透镜扩展到同时选择成像位置，两个细分能力分别保留')
for a,b in [('q277','n134'),('q276','n388'),('q276','j-q276')]:link(a,b,'C','目标题只测透镜选择，不能独立证明成像位置已掌握')
for a,b in [('q14','j-q14'),('q97','e43'),('q89','q235'),('q188','j-q188'),('q63','n14'),('q63','n175'),('n6','n7')]:
 both(a,b,'C','关联知识可以联练，但所求知识或步骤不同，禁止视为等价检测或直接迁移')
# Named graph/word transformations are merely representational unless a new relation is needed.
for a,b in [('e02','n37'),('n38','j-n38'),('e04','n41'),('q264','n22'),('q265','n23'),('q270','n43'),('n80','n214'),('n96','n97'),('n96','n203'),('n97','n203'),('n100','n101'),('n102','n204'),('n104','n217'),('n105','n218'),('n106','n124'),('n107','n125')]:
 both(a,b,'T2','在文字、图示、器件位置或方向变化中识别同一关系，不自动授予迁移资格')
for a,b in [('n94','n191'),('n95','n199'),('n127','n205'),('n128','n208'),('n47','j-n47'),('q194','j-q194'),('q191','j-q191'),('q243','j-q243'),('q232','j-q232'),('n211','j-n211')]:both(a,b,'T1','保留原解题步骤，改变数字或等价对象，作为熟练度训练')
for a,b in [('n78','n219'),('n79','n193'),('n79','n194'),('n87','n198'),('n90','n215'),('n135','n170'),('n136','n180'),('n136','n181'),('n144','n202')]:both(a,b,'T3','改变已知表达、场景或数值，原物理关系不变；限于巩固')
for a,b in [('q25','q33'),('n280','n293'),('n281','n294'),('n319','n343'),('n320','n341')]:both(a,b,'T3','更换已知物理量或使用公式形式，先分别核对适用条件，禁止同题号组自动判迁移')
# Add focused prerequisite links across the bank. They are directional.
prereq={
 'n40':['q71'],'e01':['n38','n39','e04'],'e02':['n38','n39','e04'],'n37':['n38'],
 'n44':['q4'],'n45':['q4'],'n20':['q4'],'n21':['q4'],'n22':['q264'],'n23':['q265'],
 'n25':['q264'],'j-q261':['q261'],'j-q262':['q262'],'e10':['q264'],'n35':['q273'],
 'q167':['q154'],'n139':['q60'],'n138':['q107'],'n212':['q107'],
 'n46':['q139','q76'],'n53':['n50','n52'],'n54':['n50','n52'],'n56':['q76'],
 'n58':['q76','n50'],'n59':['q72'],'n60':['q241'],'n61':['q241'],'n63':['q241'],
 'n136':['e14'],'n47':['e13'],'n15':['q301','n38','n39'],'n145':['q301','n38','n39'],
 'n64':['q301'],'n65':['n163'],'n66':['n164'],'n68':['n165'],'n69':['n166'],'n70':['n189'],
 'n8':['e16'],'n9':['e16'],'n146':['n168'],'n174':['n14','n173'],
 'n225':['q1'],'n226':['q2'],'n227':['q3'],'n109':['q1','n108'],'n110':['n108'],
 'n130':['q280'],'n141':['q280','q6'],'e48':['q281','q182'],'n48':['q281'],
 'n72':['q80'],'n75':['q80'],'n73':['n76'],'n74':['n76'],'n78':['q84'],
 'n140':['q150','q119'],'n195':['q150'],'n196':['q150'],'n81':['e21'],
 'n82':['n80'],'n83':['n80'],'n197':['n80'],'n87':['q150'],
 'q204':['q7'],'n233':['q7'],'n234':['q28'],'n235':['q27'],
 'n236':['q24'],'n237':['q29'],'n238':['q8'],'n95':['q236','q85'],'n88':['q236','q118'],
 'n90':['q236'],'n91':['q236'],'n92':['q236'],'n93':['q236'],'n94':['q236'],
 'q285':['q31','q9'],'q304':['q31','q9'],'n144':['q31','q9'],'q284':['q85','q6'],
 'q201':['q10','q11'],'n119':['q10'],'n122':['q6'],'n251':['q13','e27'],
 'n310':['q39'],'n319':['q41'],'n343':['q47'],'n341':['q47'],
 'n255':['q14'],'n256':['q14'],'n257':['j-q14'],'n258':['j-q14'],
 'j-q189':['q104'],'n129':['n126'],'n210':['n126'],'n137':['q158','q130'],
 'q296':['q66','q37'],'e38':['q66'],'n96':['q179'],'n97':['q179'],'n100':['q178'],
 'n101':['q178'],'n102':['q36'],'n103':['q35'],'n104':['e35'],'n105':['q179'],
 'n106':['q178'],'n107':['q179'],'n113':['q18','n112'],'n115':['n114'],
 'n117':['q19','n116'],'n118':['q34'],'n127':['n126','q20'],'n128':['n126'],
 'n131':['q92'],'n132':['q23'],'e42':['q89','q160'],'j-q234':['q234'],'q238':['q137'],
 'n378':['q98'],'n379':['q98']}
for a,targets in prereq.items():
 for b in targets:
  if (a,b) not in edges or edges[a,b]['kind']!='T5':link(a,b,'T0','先检测'+bank[b]['path']['point']+'，再处理'+bank[a]['path']['point'])
# Verified added-step transfers. Comparison pairs with disjoint principles are withheld.
transfers=[
 ('q4','n20','从单程速度关系识别回声往返路程并折半'),
 ('q4','n45','先合并两段路程再用总时间求全程平均速度'),
 ('q71','n40','将累积测量方法用于多张纸，选取总量并除以数量'),
 ('n120','n121','从速度时间面积转为路程时间斜率，重建路程速度时间关系'),
 ('q264','e10','把频率与音调关系用于选择钢尺伸出长度的实验操作'),
 ('q273','j-q273','把三种控制途径分别对应到复合措施而非背诵术语'),
 ('q75','q127','在晶体恒温熔化条件下结合吸热判断内能变化'),
 ('q107','n138','把蒸发条件用于风扇场景，并引入蒸发吸热与室温的区分'),
 ('q76','n46','加入镜面与法线垂直的关系，先求入射角再求反射角'),
 ('n52','n54','引入两实际光线夹角等于两倍入射角的关系'),
 ('n108','n110','由单图斜率定义转为两条斜率的密度比'),
 ('n111','n110','将V-m斜率的密度倒数关系迁移到m-V图比较'),
 ('q80','n75','接触面变为竖直墙后排除将重力方向误随接触面旋转'),
 ('n80','n83','先比较物体和传送带速度，再确定相对滑动与摩擦方向'),
 ('n80','n82','从固定地面变为运动接触面，先判断相对滑动'),
 ('q150','n140','将静止平衡条件用于静摩擦，排除推力小于摩擦力误解'),
 ('q7','q204','先由站立平衡确定压力，再将双脚接触面积代入压强关系'),
 ('q31','q285','在漂浮平衡约束下结合阿基米德原理比较液体密度与排液体积'),
 ('q31','q304','将漂浮约束用于密度计，由浸入体积反向判断液体密度'),
 ('q9','q285','结合相同物体漂浮平衡，用相同浮力约束比较液体密度'),
 ('q9','q304','将排液体积关系与漂浮平衡结合来解释密度计读数'),
 ('q10','q201','先用重力和高度求功，再除以时间求爬楼功率'),
 ('q11','q201','先从重力和高度获得未直接给出的功，再计算功率'),
 ('q14','j-q189','在同质量同吸热量约束下反向比较比热容与温升'),
 ('q36','n216','先辨认图中干路电流，再减去已知支路电流'),
 ('q178','n106','用串联规则审核具体支路接线并辨认并接错误'),
 ('q179','n107','用并联规则审核具体接线并辨认串接错误'),
 ('q18','n113','从U-I图提取坐标值并取比值求电阻'),
 ('n112','n114','交换U-I与I-U坐标后重新推导斜率与电阻倒数关系'),
 ('q19','n117','把电压电流乘积映射到坐标矩形面积再计算功率'),
 ('q34','n118','从功率时间图识别面积并对应耗电量'),
 ('n127','n210','先由功率时间求电热，再考虑传热效率求水吸热'),
 ('n126','n128','通过能量守恒区分纯电阻和电动机输出机械功后的剩余电热'),
 ('q130','n137','结合升华导致灯丝变细、阻值变大与恒压功率变化解释变暗'),
 ('q160','e42','先由电流反向判断磁场反向，再推断小磁针N极新方向'),
 ('q137','q238','将电磁感应原理用于振膜带动线圈的动圈话筒')]
for a,b,reason in transfers:link(a,b,'T5',reason)
link('q80','n75','T2','墙面方向变化，重力仍竖直向下，仅作为图形干扰下的方向辨认')
link('q107','n138','T3','从蒸发条件关联到蒸发吸热，目标题不必使用任意温度均可蒸发这一原考查点，保留为条件关联')
# Match original symbolic directions whose point names differ from the generated family.
for a,b in [('q27','n235'),('q28','n234'),('q29','n237'),('q24','n236')]:
 link(a,b,'T3','将原公式所求量用于具体数值计算，保留原物理条件；不授予迁移资格')
 link(b,a,'T0','先核对对应所求量的公式与物理含义')
for a,b in [('n73','n74'),('n77','n78'),('n90','n91'),('n92','n93'),('q122','q133'),('q123','q11')]:
 both(a,b,'T3','改变方向、运动阶段或相关物理量，分别检测目标条件；不能相互替代掌握证据')
both('n95','n199','T3','完全浸没条件保持，比较液体由水和盐水改为水和油，不包含已知与所求交换')
# Explicit reverse/algebra families, kept out of T5 automatically.
families={}
for point,group in groups.items():
 if ' · 求' in point:
  f=point.split(' · 求')[0];families.setdefault(f,[]).extend(x['id'] for x in group)
for f,ids in families.items():
 ids.extend(q['id'] for q in groups.get(f,[]))
for name,ids in {
 '速度三量':['q4','q5','n44','n223','n224'], '密度三量':['q1','q2','q3','n49','n225','n226','n227'],
 '欧姆定律三量':['q16','q17','q18','n228','n229','n230']}.items():families[name]=ids
for family,ids in families.items():
 for a,b in itertools.permutations(dict.fromkeys(ids),2):
  if (a,b) in edges:continue
  pa,pb=bank[a]['path']['point'],bank[b]['path']['point']
  k='C' if pa==pb else 'T4'
  link(a,b,k,'共享'+family.split('/')[-1]+'物理关系；由“'+pa+'”切换到“'+pb+'”，仅作公式应用或逆向巩固')
# Adjudicate all original 762 candidates, with evidence and reason attached.
review=[]
for c in base['consolidationCandidates']:
 a,b=c['from'],c['to'];qa,qb=bank[a],bank[b]
 if (a,b) not in edges:
  # This fallback never asserts equivalence or transfer. It permits a paired
  # classroom review of the two authored items within the documented point.
  link(a,b,'C','同考查点关联巩固；分别回答“'+clean(qa['prompt'])+'”和“'+clean(qb['prompt'])+'”；未发现必须新增推理步骤的证据，不作迁移认定')
 e=edges[a,b]
 review.append({**e,'sourcePoint':qa['path']['pointId'],'targetPoint':qb['path']['pointId'],
 'sourcePrompt':clean(qa['prompt']),'targetPrompt':clean(qb['prompt']),
 'sourceAnswer':qa['answer'],'targetAnswer':qb['answer'],'equivalentAssessment':False,
 'sourceCaseCount':len(qa['cases']),'targetCaseCount':len(qb['cases']),
 'decision':'准许迁移验证' if e['transfer'] else '只作前置检测' if e['kind']=='T0' else '允许关联巩固，禁止直接推断迁移',
 'evidenceBoundary':'按具体题干与所求量审核；同点归类本身不证明等价。参数或图面变化须继续保留原适用条件。'})
assert len(review)==762 and len({(r['from'],r['to']) for r in review})==762
# Record the outcome of the previous batch separately, so reclassifications remain visible.
changes=[]
for before in base['relations']:
 after=edges[before['from'],before['to']]
 if before['kind']!=after['kind']:changes.append({'from':before['from'],'to':before['to'],'before':before['kind'],'after':after['kind'],'reason':after['step']})
root.joinpath('learning-candidate-review.json').write_text(json.dumps({'version':2,'baselineCandidates':762,'reviewedCount':len(review),'review':review,'previousBatchChanges':changes},ensure_ascii=False,indent=2))
# Preserve the authored decisions as compact runtime links. No prompts are injected into executable source.
arrays=[[e['from'],e['to'],e['kind'],e['step'],e.get('errors',[])] for e in edges.values()]
s=root.joinpath('index.html').read_text();start=s.index('    const reviewedLearningLinks=[');end=s.index('    reviewedLearningLinks.forEach',start)
s=s[:start]+'    const reviewedLearningLinks='+json.dumps(arrays,ensure_ascii=False,separators=(',',':'))+';\n'+s[end:]
s=s.replace('const learningRelationVersion=1;','const learningRelationVersion=2;')
root.joinpath('index.html').write_text(s)
root.joinpath('learning-question-review-snapshot.json').write_text(json.dumps(qs,ensure_ascii=False,indent=2))
root.joinpath('learning-formula-families.json').write_text(json.dumps(families,ensure_ascii=False,indent=2))
cols=['from','to','kind','transfer','decision','sourcePoint','targetPoint','sourcePrompt','sourceAnswer','targetPrompt','targetAnswer','step']
with root.joinpath('题目关联逐项审核.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=cols,extrasaction='ignore');w.writeheader();w.writerows(review)
print('candidate review',collections.Counter(e['kind'] for e in review))
print('all active',len(edges),collections.Counter(e['kind'] for e in edges.values()))
print('previous changes',changes)
