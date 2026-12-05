import type {Cafe} from './types';
export const cafes:Cafe[] = [
[1,'온도 커피','아주대 인근 (예시)','혼자 공부',true,true,true,true,18,'넓은 테이블과 조용한 분위기'],
[2,'모닝 브루','아주대 인근 (예시)','노트북 작업',true,true,true,true,12,'노트북 작업에 어울리는 공간'],
[3,'소소 라운지','아주대 인근 (예시)','팀플 및 스터디',false,true,false,false,25,'팀플과 스터디에 적합한 공간'],
[4,'그린룸','아주대 인근 (예시)','독서 및 개인 시간',true,true,false,false,21,'편안한 좌석과 자연광'],
[5,'페이지 커피','아주대 인근 (예시)','혼자 공부',true,true,true,true,15,'독서와 집중에 적합한 공간'],
[6,'오후의 잔','아주대 인근 (예시)','팀플 및 스터디',false,true,true,false,9,'가볍게 들르기 좋은 공간']
].map(r=>({id:Number(r[0]),name:String(r[1]),address:String(r[2]),category:String(r[3]),quiet:Boolean(r[4]),wifi:Boolean(r[5]),outlets:Boolean(r[6]),longStay:Boolean(r[7]),likes:Number(r[8]),description:String(r[9])}));
