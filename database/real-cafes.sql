-- Cafe-in: researched initial catalog. Run once in Supabase SQL Editor.
-- Unverified coordinates remain NULL; unverified amenities are false (UI: 미확인).
begin;
alter table public.cafes alter column latitude drop not null, alter column longitude drop not null;
insert into public.cafes(name,address,category,description,quiet,wifi,outlets,"longStay",latitude,longitude)
select v.*,null::double precision,null::double precision from (values
('포푸리리프','경기도 수원시 영통구 월드컵로179번길 32-3, 1·2층','독서 및 개인 시간','식물과 소품으로 꾸민 두 층의 카페. 독서와 노트북 작업 방문 후기가 있다. 아메리카노 4,500원으로 소개됨.',true,false,false,false),
('조희탁커피','경기도 수원시 팔달구 아주로47번길 12, 1층','노트북 작업','넓은 테이블과 콘센트 좌석, 무선 인터넷이 소개된 디저트 카페. 아메리카노 5,500원, 탁 라떼 7,000원으로 안내됨.',true,true,true,false),
('카페꼬소','경기도 수원시 팔달구 아주로27번길 14, 1층','독서 및 개인 시간','소금빵과 과일 케이크를 판매하는 디저트 카페. 테라스가 소개되며 카공 시설은 추가 확인 필요.',false,false,false,false),
('유메야 아주대점','경기도 수원시 영통구 월드컵로193번길 72-6, 2층','노트북 작업','넓은 2층 공간과 콘센트가 언급된 카페. 카야토스트와 샌드위치 등도 판매한다.',true,false,true,false),
('카페 도해','경기도 수원시 팔달구 아주로39번길 8, 3층','독서 및 개인 시간','초원빌딩 3층에 있는 디저트 카페. 무선 인터넷 제공 정보가 있다.',false,true,false,false),
('레씨','경기도 수원시 팔달구 아주로47번길 6','미분류','제과·제빵 매장으로 등록되어 있다. 좌석, 층수 및 카공 시설 추가 확인 필요.',false,false,false,false),
('까페안녕','경기도 수원시 영통구 월드컵로193번길 36','혼자 공부','로스팅 커피와 차분한 분위기가 소개된 카페. 아메리카노 4,500원으로 안내됨.',true,false,false,false),
('카페 쿠츠','경기도 수원시 영통구 월드컵로193번길 25, 1층','미분류','아주대 인근 개인 카페. 카공 시설 및 이용 정책 추가 확인 필요.',false,false,false,false),
('아빠땡','경기도 수원시 영통구 월드컵로193번길 15, 2층','노트북 작업','통창과 여유 있는 테이블, 콘센트 및 무선 인터넷이 방문 후기에 소개된 베이커리 카페.',true,true,true,false)
) as v(name,address,category,description,quiet,wifi,outlets,"longStay")
where not exists(select 1 from public.cafes c where c.name=v.name);
-- Remove only original fictional seed records that have no user activity.
delete from public.cafes c where c.address='아주대 인근 (예시)' and c.name in ('온도 커피','모닝 브루','소소 라운지','그린룸','페이지 커피','오후의 잔') and not exists(select 1 from public.likes l where l.cafe_id=c.id) and not exists(select 1 from public.reviews r where r.cafe_id=c.id);
commit;
