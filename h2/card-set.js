(function(root){
'use strict';
// Descriptions and executable conditions live together so the card text stays honest.
const E={};
function effect(id,name,text,when,from,to){E[id]={id,name,text,when,from,to}}
effect('groundHit','정타 보강','땅볼 아웃을 안타로 바꿔요.','always',['GB'],'1B');
effect('patient','공 지켜보기','유인구·승부구에 당한 삼진을 볼넷으로.','baitOrAce',['K'],'BB');
effect('slug','장타 강화','안타는 2루타, 2루타는 홈런으로.','always',['1B','2B'],'up');
effect('gap','빈틈 공략','전진 수비의 땅볼·병살을 안타로.','vsInfield',['GB','DP'],'1B');
effect('advance','진루 작전','2아웃 전 땅볼·뜬공 아웃에도 주자 한 루 진루.','productive',['GB','FO'],'advance');
effect('rush','전력 질주','안타·2루타 때 기존 주자 한 루 추가 진루.','runners',['1B','2B'],'rush');
effect('rbi','찬스 집중','득점권에서 땅볼·뜬공 아웃을 안타로.','risp',['GB','FO'],'1B');
effect('tag','태그업','2아웃 전 3루 주자의 뜬공을 희생플라이로.','taggable',['FO'],'SF');
effect('firstHit','초구 공략','0아웃에서 땅볼 아웃을 안타로.','zeroOut',['GB'],'1B');
effect('twoOutHit','투아웃 집중','2아웃에서 땅볼·뜬공 아웃을 안타로.','twoOut',['GB','FO'],'1B');
effect('emptyHit','리드오프','주자 없을 때 땅볼 아웃을 안타로.','empty',['GB'],'1B');
effect('leadHit','여유 타격','공격팀이 앞설 때 뜬공 아웃을 안타로.','attackAhead',['FO'],'1B');
effect('trailHit','추격 본능','공격팀이 뒤질 때 삼진을 안타로.','attackBehind',['K'],'1B');
effect('tieHit','균형 깨기','동점에서 땅볼 아웃을 안타로.','tie',['GB'],'1B');
effect('fullCount','끈질긴 승부','볼 고르기가 삼진에 막히면 볼넷으로.','patientBatter',['K'],'BB');
effect('fastPunish','직구 사냥','상대 주력이 직구면 안타를 2루타로.','vsFast',['1B'],'2B');
effect('curvePunish','변화구 포착','상대 주력이 변화구면 땅볼을 2루타로.','vsCurve',['GB'],'2B');
effect('baitRead','유인구 간파','유인구의 삼진·뜬공 아웃을 볼넷으로.','vsBait',['K','FO'],'BB');
effect('sacEscape','병살 회피','병살을 타자만 아웃인 땅볼로 바꿔요.','always',['DP'],'GB');
effect('buntSafe','기습 번트','희생번트 작전의 희생 아웃을 안타로.','bunting',['SAC'],'1B');
effect('stealSafe','스타트 승부','도루 실패를 도루 성공으로.','always',['CS'],'SB');
effect('thirdHit','홈이 보인다','3루 주자가 있으면 땅볼·뜬공 아웃을 안타로.','third',['GB','FO'],'1B');
effect('latePower','막판 장타','9회에 안타·2루타를 한 단계 강화.','late',['1B','2B'],'up');
effect('firstPower','선제 장타','8회에 안타를 2루타로.','firstInning',['1B'],'2B');
effect('runnerPower','주자 모으기','주자가 있으면 안타를 2루타로.','runners',['1B'],'2B');
effect('twoOutPower','마지막 한 방','2아웃에서 안타를 2루타로.','twoOut',['1B'],'2B');
effect('rbiDouble','싹쓸이 준비','득점권에서 안타를 2루타로.','risp',['1B'],'2B');
effect('fullPower','만루 대포','만루에서 2루타를 홈런으로.','loaded',['2B'],'HR');
effect('zone','존 공략','볼 고르기의 볼넷을 삼진으로.','patientBatter',['BB'],'K');
effect('drop','낙차 보강','풀스윙의 홈런·2루타를 삼진으로.','powerBatter',['HR','2B'],'K');
effect('stuff','구위 강화','안타를 땅볼 아웃으로.','always',['1B'],'GB');
effect('control','제구 보강','볼넷을 땅볼 아웃으로.','always',['BB'],'GB');
effect('double','병살 연결','2아웃 전 1루 주자가 있으면 땅볼을 병살로.','doubleReady',['GB'],'DP');
effect('hold','주자 견제','도루 실패로 바꾸고 추가 진루도 차단.','always',['SB'],'hold');
effect('deep','장타 경계','홈런은 2루타, 2루타는 안타로 줄여요.','always',['HR','2B'],'down');
effect('fly','외야 집중','2루타를 뜬공 아웃으로.','always',['2B'],'FO');
effect('firstStrike','초구 스트라이크','0아웃에서 볼넷을 삼진으로.','zeroOut',['BB'],'K');
effect('lastStrike','아웃 하나','2아웃에서 볼넷을 삼진으로.','twoOut',['BB'],'K');
effect('rbiGuard','실점 차단','득점권에서 안타를 땅볼로.','risp',['1B'],'GB');
effect('soloGuard','솔로 차단','주자 없을 때 홈런을 뜬공 아웃으로.','empty',['HR'],'FO');
effect('closer','마무리 모드','9회에 안타를 삼진으로.','late',['1B'],'K');
effect('leadGuard','리드 지키기','수비팀이 앞설 때 안타를 뜬공 아웃으로.','defenseAhead',['1B'],'FO');
effect('trailGuard','추격의 수비','수비팀이 뒤질 때 볼넷을 삼진으로.','defenseBehind',['BB'],'K');
effect('tieGuard','접전 수비','동점에서 2루타를 뜬공 아웃으로.','tie',['2B'],'FO');
effect('corner','몸쪽 승부','풀스윙의 홈런을 2루타로 줄여요.','powerBatter',['HR'],'2B');
effect('contactShift','컨택 시프트','컨택 계열의 안타를 땅볼로.','contactBatter',['1B'],'GB');
effect('pullShift','반대 코스 봉쇄','밀어치기 계열의 안타를 땅볼로.','pushBatter',['1B'],'GB');
effect('tagGuard','홈 송구','희생플라이를 주자 정지 뜬공 아웃으로.','always',['SF'],'FO');
effect('buntPress','번트 압박','희생번트를 주자 정지 땅볼 아웃으로.','always',['SAC'],'GB');
effect('runHold','도루 경계','도루 성공을 도루 실패로.','always',['SB'],'CS');
effect('relay','중계 플레이','2루타를 안타로 줄이고 추가 진루 차단.','always',['2B'],'relay');
effect('groundForce','낮게 승부','뜬공 아웃을 땅볼 아웃으로.','always',['FO'],'GB');
effect('powerJam','배트 누르기','홈런을 2루타로 줄여요.','always',['HR'],'2B');
effect('rispK','위기 탈출','득점권에서 볼넷을 삼진으로.','risp',['BB'],'K');
effect('rispWalk','찬스의 선구','득점권에서 삼진을 볼넷으로.','risp',['K'],'BB');
effect('lateWalk','막판 인내','9회에 삼진을 볼넷으로.','late',['K'],'BB');
effect('earlyWalk','선두의 선구','0아웃에서 삼진을 볼넷으로.','zeroOut',['K'],'BB');
effect('twoOutWalk','끝까지 선구','2아웃에서 삼진을 볼넷으로.','twoOut',['K'],'BB');
effect('tieWalk','동점 선구','동점에서 삼진을 볼넷으로.','tie',['K'],'BB');
effect('emptyPower','솔로 장타','주자 없을 때 뜬공 아웃을 2루타로.','empty',['FO'],'2B');
effect('curvePower','변화구 대포','변화구를 상대로 2루타를 홈런으로.','vsCurve',['2B'],'HR');
effect('firstSlug','초반 장타력','8회에 2루타를 홈런으로.','firstInning',['2B'],'HR');
effect('runnerSlug','주자 있는 대포','주자가 있으면 2루타를 홈런으로.','runners',['2B'],'HR');
effect('lastSlug','투아웃 대포','2아웃에서 2루타를 홈런으로.','twoOut',['2B'],'HR');
effect('buntEye','번트 선구','희생번트 작전의 삼진을 볼넷으로.','bunting',['K'],'BB');
effect('lateSteal','막판 스타트','9회에 도루 실패를 성공으로.','late',['CS'],'SB');
effect('tagRead','유인구 띄우기','유인구에 당한 삼진을 희생플라이로.','vsBait',['K'],'SF');
effect('aceTag','승부구 띄우기','승부구에 당한 삼진을 희생플라이로.','vsAce',['K'],'SF');
effect('sacDouble','외야 장타 노리기','희생플라이를 2루타로 바꿔요.','always',['SF'],'2B');
effect('sacHit','외야 안타 노리기','희생플라이를 안타로 바꿔요.','always',['SF'],'1B');
effect('lateTag','막판 희생','9회에 삼진을 희생플라이로.','late',['K'],'SF');
effect('chaseTag','추격의 희생','공격팀이 뒤질 때 삼진을 희생플라이로.','attackBehind',['K'],'SF');
effect('aceWalk','승부구 간파','승부구에 당한 삼진을 볼넷으로.','vsAce',['K'],'BB');
effect('curveDouble','바깥쪽 장타','변화구 상대 안타를 2루타로.','vsCurve',['1B'],'2B');
effect('shiftHomer','시프트 넘기기','전진 수비 상대 2루타를 홈런으로.','vsInfield',['2B'],'HR');
effect('oppoGuard','코스 봉쇄','밀어치기 계열 2루타를 뜬공 아웃으로.','pushBatter',['2B'],'FO');
const GROUPS={contact:'컨택',wait:'선구',power:'장타',push:'코스',bunt:'작전',steal:'주루',clutch:'찬스',sf:'희생'};
// id, family, attack name/cost/main effect, defense name/base/cost/main effect, attack link, defense link.
const rows=[
['first_pitch','contact','초구 공략',1,'firstHit','초구 직구','fast',1,'firstStrike','fastPunish','zone'],
['cut_foul','contact','끈질긴 커트',1,'baitRead','커터 승부','breaking',1,'contactShift','patient','groundForce'],
['two_strike','contact','투아웃 컨택',1,'twoOutHit','삼진 마침표','strikeout',2,'lastStrike','twoOutPower','lastStrike'],
['leadoff','contact','선두 타자',1,'emptyHit','선두 봉쇄','fast',1,'soloGuard','firstHit','firstStrike'],
['relaxed','contact','여유 스윙',1,'leadHit','리드 지키기','deep',1,'leadGuard','tieHit','leadGuard'],
['comeback','contact','추격 스윙',2,'trailHit','추격의 제구','breaking',1,'trailGuard','trailHit','control'],
['balance','contact','균형 깨기',1,'tieHit','접전 시프트','infield',1,'tieGuard','groundHit','tieGuard'],
['count_work','wait','카운트 싸움',1,'fullCount','존 넓히기','fast',1,'zone','fullCount','firstStrike'],
['eye_level','wait','눈높이 고정',1,'aceWalk','높낮이 승부','bait',1,'control','baitRead','drop'],
['calm_risp','wait','득점권 선구안',1,'rispWalk','위기 제구','breaking',1,'rispK','rbi','rispK'],
['late_eye','wait','막판 인내',1,'lateWalk','마무리 유인구','bait',1,'closer','patient','closer'],
['first_wait','wait','선두 출루',1,'earlyWalk','첫 타자 승부','fast',1,'firstStrike','emptyHit','zone'],
['twoout_wait','wait','끝까지 버티기',1,'twoOutWalk','마지막 스트라이크','strikeout',2,'lastStrike','twoOutHit','lastStrike'],
['tie_wait','wait','동점 출루',1,'tieWalk','승부처 제구','breaking',1,'tieGuard','fullCount','tieGuard'],
['fast_hunter','power','직구 사냥꾼',2,'emptyPower','몸쪽 강속구','fast',1,'corner','fastPunish','corner'],
['curve_hunter','power','변화구 사냥',2,'curvePower','낙차 승부구','bait',2,'groundForce','curvePunish','drop'],
['first_cannon','power','선제 대포',2,'firstSlug','초반 구위','strikeout',2,'firstStrike','firstPower','stuff'],
['late_cannon','power','막판 대포',2,'latePower','끝내기 저지','deep',2,'closer','latePower','closer'],
['rally_cannon','power','찬스의 장타',2,'runnerSlug','주자 있을 때 승부','strikeout',2,'rbiGuard','runnerPower','rbiGuard'],
['last_cannon','power','투아웃 장타',2,'lastSlug','투아웃 승부구','bait',2,'lastStrike','twoOutPower','lastStrike'],
['grand_cannon','power','만루 대포',2,'fullPower','만루 탈출','infield',2,'rispK','fullPower','double'],
['outside','push','바깥쪽 공략',1,'curveDouble','바깥쪽 변화구','breaking',1,'pullShift','gap','pullShift'],
['inside_out','push','인사이드아웃',1,'fastPunish','몸쪽 묶기','fast',1,'contactShift','fastPunish','contactShift'],
['gap_drive','push','좌중간 공략',2,'rbiDouble','외야 뜬공 처리','deep',1,'fly','rbiDouble','deep'],
['shift_break','push','시프트 돌파',2,'shiftHomer','시프트 전환','infield',1,'oppoGuard','gap','groundForce'],
['reverse','push','역방향 타격',1,'groundHit','역방향 봉쇄','breaking',1,'contactShift','groundHit','pullShift'],
['line_drive','push','라인드라이브',2,'runnerPower','라인 타구 수비','deep',1,'relay','slug','relay'],
['late_oppo','push','마지막 밀어치기',1,'twoOutHit','끝까지 코스 승부','breaking',1,'lastStrike','twoOutHit','control'],
['drag_bunt','bunt','기습 번트',2,'buntSafe','번트 압박','infield',1,'double','buntSafe','buntPress'],
['safe_bunt','bunt','안전 번트',1,'sacEscape','병살 전진수비','infield',1,'double','sacEscape','double'],
['advance_plan','bunt','주자 보내기',1,'buntEye','진루 차단','breaking',1,'buntPress','advance','tagGuard'],
['bunt_feint','bunt','번트 페이크',1,'baitRead','페이크 간파','hold',1,'buntPress','patient','runHold'],
['bunt_rally','bunt','번트 안타 노리기',2,'buntSafe','내야 압박','infield',1,'contactShift','gap','stuff'],
['bunt_pressure','bunt','병살 탈출 번트',1,'sacEscape','병살 완성','infield',1,'double','rush','double'],
['jump_start','steal','스타트 승부',2,'stealSafe','퀵모션','hold',1,'runHold','stealSafe','runHold'],
['read_pitcher','steal','투수 읽기',1,'stealSafe','투수 견제','fast',1,'hold','patient','hold'],
['slide','steal','슬라이딩 승부',1,'stealSafe','태그 플레이','hold',1,'runHold','sacEscape','tagGuard'],
['run_hit','steal','히트앤드런',1,'rush','런앤드히트 차단','breaking',1,'relay','rush','relay'],
['lead_step','steal','큰 리드',1,'runnerPower','리드 견제','hold',1,'hold','runnerPower','runHold'],
['late_run','steal','승부처 주루',1,'lateSteal','승부처 견제','hold',1,'closer','twoOutPower','hold'],
['rbi_line','clutch','적시 라인드라이브',2,'rbiDouble','득점권 수비','deep',1,'rbiGuard','rbiDouble','rbiGuard'],
['third_focus','clutch','3루 주자 집중',1,'thirdHit','홈 승부','infield',1,'tagGuard','thirdHit','tagGuard'],
['twoout_rbi','clutch','투아웃 적시타',1,'twoOutHit','투아웃 위기탈출','strikeout',2,'lastStrike','twoOutHit','rispK'],
['chase_rbi','clutch','추격 적시타',2,'trailHit','추격 저지','deep',1,'leadGuard','trailHit','leadGuard'],
['tie_rbi','clutch','균형을 깨는 안타',1,'tieHit','접전의 수비','infield',1,'tieGuard','tieHit','tieGuard'],
['last_rbi','clutch','마지막 찬스',2,'latePower','마지막 위기탈출','strikeout',2,'closer','latePower','closer'],
['tag_up','sf','태그업 승부',1,'tagRead','홈 송구','deep',1,'tagGuard','tag','tagGuard'],
['sac_safety','sf','안전한 희생타',1,'aceTag','낮은 변화구','breaking',1,'tagGuard','sacEscape','groundForce'],
['sky_gap','sf','외야의 빈틈',2,'sacDouble','외야 중계','deep',1,'relay','rbiDouble','relay'],
['third_home','sf','홈까지 한 걸음',1,'sacHit','홈 앞 승부','infield',1,'rbiGuard','thirdHit','rbiGuard'],
['late_tag','sf','마지막 태그업',1,'lateTag','마지막 외야수비','deep',1,'closer','advance','closer'],
['sac_pressure','sf','희생타 압박',1,'chaseTag','희생타 봉쇄','breaking',1,'tagGuard','tag','buntPress']
];
const extras=rows.map(r=>({id:r[0],family:r[1],off:{name:r[2],base:r[0]==='run_hit'?'push':r[0]==='lead_step'?'contact':r[1],cost:r[3],effect:r[4]},def:{name:r[5],base:r[6],cost:r[7],effect:r[8]},links:[r[9],r[10]]}));
const BASE_LINKS={contact:['groundHit','zone'],wait:['patient','drop'],power:['slug','stuff'],push:['gap','control'],bunt:['advance','double'],steal:['rush','hold'],clutch:['rbi','deep'],sf:['tag','fly']};
const API={E,GROUPS,extras,BASE_LINKS};if(typeof module!=='undefined')module.exports=API;else root.CardSet=API;
})(typeof window!=='undefined'?window:globalThis);
