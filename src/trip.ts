export type Status = 'confirmed' | 'pending' | 'urgent'
export type ItemType = 'flight' | 'train' | 'lodging' | 'wait' | 'sight' | 'meal'

export interface ScheduleItem {
  id: string
  day: number
  date: string
  title: string
  city: string
  type: ItemType
  status: Status
  startTime?: string
  endTime?: string
  detail?: string
  service?: string
  refCode?: string
  checkInCode?: string
  mapUrl?: string
  lat?: number
  lng?: number
  memo?: string
  voucher?: boolean
  order: number
  updatedAt: number
}

const cities = [
  '인천', '헬싱키 · 로마', '로마', '로마', '로마 · 피렌체', '피렌체',
  '피렌체', '피렌체 · 밀라노', '밀라노 · 헬싱키', '헬싱키 · 로바니에미',
  '로바니에미', '로바니에미', '로바니에미 · 헬싱키', '헬싱키', '인천',
]

const weekdays = ['일', '월', '화', '수', '목', '금', '토']

export const tripDays = cities.map((city, index) => {
  const day = index + 1
  const calendarDay = day + 8
  const weekday = weekdays[new Date(Date.UTC(2026, 11, calendarDay)).getUTCDay()]
  return { day, city, calendarDay, weekday, date: `2026-12-${String(calendarDay).padStart(2, '0')}` }
})

type SeedItem = Omit<ScheduleItem, 'date' | 'order' | 'updatedAt'>

const items: SeedItem[] = [
  { id: 'flight-out', day: 1, city: '인천', type: 'flight', status: 'confirmed', startTime: '23:00', title: '인천 → 헬싱키', detail: '인천공항 T1 출발 · 다음 날 05:40 도착', service: 'AY0042', voucher: true },
  { id: 'arrival-hel', day: 2, city: '헬싱키', type: 'flight', status: 'confirmed', startTime: '05:40', title: '헬싱키 도착', detail: '로마행 항공편으로 환승', service: 'AY0042' },
  { id: 'flight-rome', day: 2, city: '헬싱키 · 로마', type: 'flight', status: 'confirmed', startTime: '07:25', endTime: '09:55', title: '헬싱키 → 로마', detail: '로마 피우미치노 공항 T3 도착', service: 'AY1761', voucher: true },
  { id: 'rome-in', day: 2, city: '로마', type: 'lodging', status: 'confirmed', title: '로마헬로 체크인', detail: '12/10 14:00 – 12/13 11:00 · 3박 · Via Torino 45 · 4베드 혼성 도미토리 1인 · 조식 포함', voucher: true },
  { id: 'rome-pincio', day: 2, city: '로마', type: 'sight', status: 'confirmed', title: 'Terrazza del Pincio', detail: '핀초 언덕 일몰 전망 · Piazzale Napoleone I' },
  { id: 'rome-trevi', day: 2, city: '로마', type: 'sight', status: 'confirmed', title: '트레비 분수', detail: 'Fontana di Trevi' },
  { id: 'rome-pantheon', day: 2, city: '로마', type: 'sight', status: 'confirmed', title: '판테온', detail: 'Piazza della Rotonda · 외부 관람' },
  { id: 'rome-navona', day: 2, city: '로마', type: 'sight', status: 'confirmed', title: '나보나 광장', detail: 'Piazza Navona · 크리스마스 마켓' },
  { id: 'rome-roscioli-dinner', day: 2, city: '로마', type: 'meal', status: 'confirmed', title: '로시올리 살루메리아 콘 쿠치나', detail: 'Via dei Giubbonari 21 · 카치오 에 페페·카르보나라·블랙 트러플 부라타 (총 €65 현금, 동행 반반 €32.50)', service: 'Roscioli Salumeria con Cucina', mapUrl: 'https://maps.google.com/?cid=2742538736156126537' },
  { id: 'rome-fatamorgana', day: 2, city: '로마', type: 'meal', status: 'confirmed', title: 'Fatamorgana Chiavari (젤라또)', detail: 'Via dei Chiavari, 37A · 총 €7 현금, 동행 반반 €3.50' },
  { id: 'rome-colosseo', day: 2, city: '로마', type: 'sight', status: 'confirmed', title: '콜로세움', detail: '야경 관람 · Piazza del Colosseo' },
  { id: 'rome-pantheon-inside', day: 3, city: '로마', type: 'sight', status: 'confirmed', title: '판테온 (내부 관람)', detail: 'Piazza della Rotonda · 아침 방문 · 입장 €7 현금' },
  { id: 'rome-mcdonalds', day: 3, city: '로마', type: 'meal', status: 'confirmed', title: '맥도날드', detail: '간단 점심 · €3.40 카드' },
  { id: 'rome-piccolo-buco', day: 3, city: '로마', type: 'meal', status: 'confirmed', title: '피콜로 부코 (Piccolo Buco)', detail: 'Via del Lavatore 91 · 예약 불가 현장 웨이팅 · Burrata Margherita €15 (총 €21 현금)', service: 'Piccolo Buco', mapUrl: 'https://maps.google.com/?cid=9374032940627699452' },
  { id: 'rome-giolitti', day: 3, city: '로마', type: 'meal', status: 'confirmed', title: '지올리띠 젤라또 (Giolitti)', detail: 'Via degli Uffici del Vicario 40 · 라이스 젤라또 · €3.80 현금' },
  { id: 'rome-gianicolo', day: 3, city: '로마', type: 'sight', status: 'confirmed', title: '자니콜로 산책로 (Passeggiata del Gianicolo)', detail: 'Passeggiata del Gianicolo · 성 베드로 광장과 도심 파노라마 · 저녁 전 산책', lat: 41.8933, lng: 12.4611 },
  { id: 'rome-ponte-santangelo', day: 3, city: '로마', type: 'sight', status: 'confirmed', title: '성 천사의 다리 · 성천사성 야경 (Ponte Sant\'Angelo)', detail: 'Ponte Sant\'Angelo → Castel Sant\'Angelo 야경 · 저녁 전 · Mr.Clood까지 도보 약 15분', lat: 41.9017, lng: 12.4663 },
  { id: 'rome-mrclood', day: 3, city: '로마', type: 'meal', status: 'confirmed', startTime: '19:00', title: 'Mr.Clood Bistrot', detail: 'Via Luciano Manara 13 · 트라스테베레 · 평점 4.8 · 금요일 19:00~23:30 · €27.50 카드 결제 (가계부 반영)', service: 'Mr.Clood Bistrot', mapUrl: 'https://maps.google.com/?cid=14720934249307210857' },
  { id: 'rome-pompi-trevi', day: 3, city: '로마', type: 'meal', status: 'confirmed', title: '폼피 트레비 (Pompi Trevi)', detail: 'Via della Panetteria 41 · 티라미수 €3.60 현금 · 저녁 식사 후', mapUrl: 'https://maps.google.com/?cid=10681766794163763510' },
  { id: 'vatican-tour', day: 4, city: '로마', type: 'sight', status: 'confirmed', startTime: '07:30', endTime: '13:10', title: '바티칸 패스트트랙 투어', detail: '치프로(Cipro)역 지상 07:30 집결 · 개찰구 통과 후 왼쪽 계단 위 · 숙소에서 도보 5분 Repubblica역 07:06 A선 Battistini 방향 → Cipro 07:17 (BIT 1회권 1장) · 현장 입장료·수신기 €45 현금 결제 · 3.5mm 이어폰 필수', service: '마이리얼트립 · 유로자전거나라', voucher: true },
  { id: 'rome-forno-lunch', day: 4, city: '로마', type: 'meal', status: 'confirmed', startTime: '14:10', title: '안티코 포르노 로시올리 (Antico Forno Roscioli)', detail: 'Piazza del Teatro di Pompeo 3 · 피자 비앙카·피자 로싸 100g씩 + 수플리 클래식 · €7.30 현금', service: 'Antico Forno Roscioli', mapUrl: 'https://maps.google.com/?cid=1049898500656248313' },
  { id: 'rome-carrefour-biscione', day: 4, city: '로마', type: 'meal', status: 'confirmed', startTime: '15:00', title: 'Carrefour Express (음료)', detail: 'Via del Biscione 79 · 레몬소다 €0.60 현금' },
  { id: 'rome-pincio-sunset', day: 4, city: '로마', type: 'sight', status: 'confirmed', startTime: '16:39', title: '핀초 오벨리스크 일몰', detail: 'Piazzale Napoleone I · 12/12 일몰 16:39 · 광장 야경 촬영' },
  { id: 'rome-stpeters', day: 4, city: '로마', type: 'sight', status: 'confirmed', startTime: '17:40', endTime: '19:00', title: '성 베드로 대성당', detail: 'Piazza San Pietro · 돔 없이 본당만 · 피에타·발다키노·알렉산데르 7세 기념비 관람 · 19:00 마감' },
  { id: 'rome-buca-ripetta', day: 4, city: '로마', type: 'meal', status: 'confirmed', startTime: '19:30', title: '라 부카 디 리펫타 (La Buca di Ripetta)', detail: 'Via di Ripetta 36 · 아마트리치아나 · 현장 합류 2인 · 평점 4.3 · 19:00~23:00', service: 'La Buca di Ripetta', mapUrl: 'https://maps.google.com/?cid=14728128993553562292' },
  { id: 'rome-out', day: 5, city: '로마', type: 'lodging', status: 'confirmed', title: '로마헬로 체크아웃', detail: '11:00 체크아웃 · 이른 아침 토스카나 투어 합류' },
  // 12/13 로마→피렌체 토스카나 샌딩 투어는 한 덩어리로 두지 않고 실제 코스대로 나눈다.
  // 상품 안내에 확정된 시각(06:30 출발 · 약 19:00 하차)만 시간 칸에 넣고, 중간 방문지는 구간 이동 시간으로 잡은
  // 예상 시각이라 detail에 '약'으로 적는다(당일 교통·날씨에 따라 순서와 시각이 바뀔 수 있음).
  { id: 'tuscany-depart', day: 5, city: '로마', type: 'train', status: 'confirmed', startTime: '06:30', title: '토스카나 투어 버스 출발 (Hotel Galles)', detail: 'Viale Castro Pretorio 66 · 테르미니역 도보 5~10분, Castro Pretorio역 인근 · 06:15까지 도슨트에게 바우처 확인 후 탑승, 06:30 정시 출발 · 현금 준비: 치비타 입장 €5 + 왕복 미니버스 €3 + 와이너리 €15 + 수신기 €3 = €26을 가이드에게 현금 지급 (점심·와인 별도)', service: '마이리얼트립 · 도슨트트래블', voucher: true, mapUrl: 'https://www.google.com/maps/search/?api=1&query=Hotel+Galles+Viale+Castro+Pretorio+66+Roma' },
  { id: 'tuscany-civita', day: 5, city: '치비타 디 반뇨레조', type: 'sight', status: 'confirmed', title: '치비타 디 반뇨레조 (Civita di Bagnoregio)', detail: '약 08:10 도착 · 절벽 위 중세 마을, 긴 보행교를 건너 입장 · 입장료 €5 + 왕복 미니버스 €3은 가이드에게 낸 현장 비용 €26에 포함 · \'죽어가는 도시\' · 약 1시간 30분 관람', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Civita+di+Bagnoregio' },
  { id: 'tuscany-cypress', day: 5, city: '발도르차', type: 'sight', status: 'confirmed', title: '사이프러스 길 (포토 스팟)', detail: '약 10:20 · 발도르차로 가는 사이프러스 가로수길에서 사진 촬영 · 당일 안내에 따라 구간과 위치가 달라질 수 있음' },
  { id: 'tuscany-valdorcia', day: 5, city: '발도르차', type: 'sight', status: 'confirmed', title: "발도르차 평원 (Val d'Orcia · 막시무스의 집)", detail: '약 10:45 · 유네스코 세계유산 초원·구릉 · 포지오 코빌리 농가(Poggio Covili) 일대 포토 스팟' },
  { id: 'tuscany-pienza', day: 5, city: '피엔차', type: 'sight', status: 'confirmed', title: '피엔차 산책 (Pienza)', detail: '약 12:00 도착 · 르네상스 소도시 자유 시간 · 피오 코르시냐노 광장·두오모와 발도르차 전망 · 이 시간에 점심과 카페', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Pienza+SI+Italia' },
  { id: 'pienza-buca-delle-fate', day: 5, city: '피엔차', type: 'meal', status: 'confirmed', title: '트라토리아 라 부카 델레 파테 (Trattoria La Buca delle Fate)', detail: 'Corso il Rossellino 38/A, 53026 Pienza SI · 토스카나 투어 중 점심 식사 · €22 현금', service: 'Trattoria La Buca delle Fate', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Trattoria+La+Buca+delle+Fate+Pienza+SI' },
  { id: 'pienza-cafe-tea', day: 5, city: '피엔차', type: 'meal', status: 'confirmed', title: '피엔차 카페 (홍차)', detail: '라 부카 델레 파테 인근 카페 · 홍차 €3.50 현금' },
  { id: 'tuscany-montepulciano', day: 5, city: '몬테풀치아노', type: 'sight', status: 'confirmed', title: '몬테풀치아노 와이너리 (Vino Nobile)', detail: '약 15:00 · 지하 와인 숙성고 투어 + 와인 4종 시음 · 입장 €15는 가이드에게 낸 현장 비용 €26에 포함 · 와인 구매 €90 현금 · 약 1시간 30분', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Montepulciano+SI+Italia' },
  { id: 'tuscany-arrive-florence', day: 5, city: '피렌체', type: 'train', status: 'confirmed', startTime: '19:00', title: '피렌체 중앙역 하차 (투어 종료)', detail: '피렌체 중앙역 인근 더몰(The Mall) 버스 정류장 하차 · 여기서 투어 종료 · 리사 하우스까지 도보 약 10분', service: '마이리얼트립 · 도슨트트래블', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Firenze+Santa+Maria+Novella' },
  { id: 'florence-in', day: 5, city: '피렌체', type: 'lodging', status: 'confirmed', title: '리사 하우스 체크인', detail: '12/13 15:00 – 12/16 10:00 · 3박 · Viale Fratelli Rosselli 53 · 남성 전용 5인 도미토리 · 한식 조식 08:00~', voucher: true },
  { id: 'florence-il-paiolo', day: 5, city: '피렌체', type: 'meal', status: 'confirmed', title: '일 파이올로 저녁 (Il Paiolo)', detail: 'Ristorante il Paiolo · Via del Corso 42/R, 50122 Firenze · 두오모 인근 · 총 €109 현금 €100 + 카드 €9 분할 결제', service: 'Ristorante il Paiolo', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ristorante+il+Paiolo+Via+del+Corso+42+R+Firenze' },
  // 12/13 저녁 식사 후 두오모 쪽으로 산책하다 들른 젤라또집. 다른 사람이 사줘서 지출은 없다(가계부에 넣지 않음).
  { id: 'bella-italia', day: 5, city: '피렌체', type: 'meal', status: 'confirmed', title: '벨라 이탈리아 아이스크림 (Bella Italia Ice Cream)', detail: 'Via Dante Alighieri 28r, 50122 Firenze FI · 두오모 인근 · 일 파이올로 저녁 후 산책하다 들름 · 5점 리뷰 남김 (지출 없음 — 다른 사람이 사줌)', service: 'Bella Italia Ice Cream', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Bella+Italia+Ice+Cream+Via+Dante+Alighieri+28r+Firenze' },
  // 12/13 저녁 젤라또를 들고 두오모 쪽으로 산책한 자리. 본당 관람·돔 오르기는 아직 예약·방문이 확정되지 않아 status는 pending,
  // 시간 칸은 비워 둔다(돔은 시간 지정 예약이라 확정되면 그 시각을 넣는다).
  { id: 'florence-duomo', day: 5, city: '피렌체', type: 'sight', status: 'pending', title: '피렌체 대성당 (Cattedrale di Santa Maria del Fiore · 두오모)', detail: 'Piazza del Duomo · 12/13 저녁 두오모 광장 산책(젤라또집 다음) · 성당 입장 무료, 보안 검색 줄이 길어 아침 일찍이 유리 · 돔(쿠폴라) 오르기는 브루넬레스키 패스 사전 예약 필요(시간 지정) · 조토의 종탑·산 조반니 세례당 별도 · 본당 관람·돔 오르기는 아직 미정', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Cattedrale+di+Santa+Maria+del+Fiore+Firenze' },
  { id: 'florence-out', day: 8, city: '피렌체', type: 'lodging', status: 'confirmed', title: '리사 하우스 체크아웃', detail: '10:00 체크아웃 · 짐 보관 상시 가능' },
  { id: 'train-milan', day: 8, city: '피렌체 · 밀라노', type: 'train', status: 'confirmed', startTime: '13:25', endTime: '15:21', title: '피렌체 → 밀라노', detail: 'Firenze S.M.N. → Milano Centrale · Prima Business 2호차 54번', service: 'Italo 9928', voucher: true },
  { id: 'milan-in', day: 8, city: '밀라노', type: 'lodging', status: 'confirmed', title: 'B&B Antico Cortile 체크인', detail: '12/16 13:00 – 12/17 10:30 · 1박 · Viale Monza 26 (중앙역 인근) · 디럭스 더블룸 · 조식 포함', voucher: true },
  { id: 'milan-rinascente', day: 8, city: '밀라노', type: 'sight', status: 'pending', startTime: '16:30', title: '라리나센테 밀라노 루프탑 (La Rinascente)', detail: 'Piazza Duomo · 9층 본점 · 루프탑 푸드홀에서 두오모 조명 보기 · 매장 21:00, 루프탑 더 늦게 · 로마 라리나센테 대신 여기', service: 'La Rinascente Milano', mapUrl: 'https://maps.google.com/?q=La+Rinascente+Milano+Piazza+Duomo' },
  { id: 'milan-out', day: 9, city: '밀라노', type: 'lodging', status: 'confirmed', title: 'B&B Antico Cortile 체크아웃', detail: '10:30 체크아웃 · 짐은 첸트랄레역 KiPoint에 맡기고 관광' },
  { id: 'flight-hel', day: 9, city: '밀라노 · 헬싱키', type: 'flight', status: 'confirmed', startTime: '19:00', endTime: '23:05', title: '밀라노 → 헬싱키', detail: '밀라노 말펜사 공항 T1 출발', service: 'AY1756', voucher: true },
  { id: 'airport-wait', day: 9, city: '헬싱키', type: 'wait', status: 'pending', startTime: '23:05', title: '헬싱키 공항 심야 대기', detail: '다음 날 04:52 기차까지 · 5시간 47분' },
  { id: 'airport-wait-next', day: 10, city: '헬싱키', type: 'wait', status: 'pending', startTime: '00:00', endTime: '04:52', title: '헬싱키 공항 심야 대기', detail: '전날 23:05부터 이어지는 일정' },
  { id: 'train-rov', day: 10, city: '헬싱키 · 로바니에미', type: 'train', status: 'confirmed', startTime: '04:52', endTime: '14:41', title: '헬싱키 공항 → 로바니에미', detail: 'VR 기차', voucher: true },
  { id: 'rov-in-first', day: 10, city: '로바니에미', type: 'lodging', status: 'confirmed', title: 'Hostel Café Koti 체크인', detail: '12/18–19 · 1박', voucher: true },
  { id: 'aurora-lapland', day: 10, city: '로바니에미', type: 'sight', status: 'confirmed', startTime: '18:30', endTime: '00:30', title: '오로라 헌트 버스 투어 (Lapland Explorers)', detail: 'Guaranteed Aurora Hunt Group Tour · Pub Uitto 앞 미팅(Korkalonkatu 23) 18:30 출발 ~ 다음 날 00:30 · 실제 출발 시각은 당일 메일로 확정', service: 'Lapland Explorers', voucher: true },
  { id: 'rov-out-first', day: 11, city: '로바니에미', type: 'lodging', status: 'confirmed', title: 'Hostel Café Koti 체크아웃' },
  { id: 'rov-gap', day: 11, city: '로바니에미', type: 'lodging', status: 'confirmed', startTime: '16:00', title: 'Dorm Hilli3 체크인 (Aakenus)', detail: '12/19 16:00 – 12/20 11:00 · 1박 · Koskikatu 47 (본관 리셉션에서 체크인) · Best Available Rate Room Only · €75 결제 완료 · 환불·변경 불가 · 침구류 €15 현장 별도', voucher: true },
  { id: 'rov-in-second', day: 12, city: '로바니에미', type: 'lodging', status: 'confirmed', title: 'Hostel Café Koti 체크인', detail: '12/20–21 · 1박', voucher: true },
  { id: 'rov-out-second', day: 13, city: '로바니에미', type: 'lodging', status: 'confirmed', title: 'Hostel Café Koti 체크아웃' },
  { id: 'train-hel', day: 13, city: '로바니에미 · 헬싱키', type: 'train', status: 'confirmed', startTime: '13:02', endTime: '21:39', title: '로바니에미 → 헬싱키', detail: 'VR 기차', voucher: true },
  { id: 'hel-in', day: 13, city: '헬싱키', type: 'lodging', status: 'confirmed', title: 'Hostel Diana Park 체크인', detail: '12/21 21:39 도착 후 · Uudenmaankatu 9 (중앙역 인근) · 6베드 혼성 도미토리 1침대', voucher: true },
  { id: 'hel-out', day: 14, city: '헬싱키', type: 'lodging', status: 'confirmed', title: 'Hostel Diana Park 체크아웃', detail: '오전 · 17:35 헬싱키 출발' },
  { id: 'flight-home', day: 14, city: '헬싱키', type: 'flight', status: 'confirmed', startTime: '17:35', title: '헬싱키 → 인천', detail: '다음 날 12:25 도착', service: 'AY0041', voucher: true },
  { id: 'arrival-icn', day: 15, city: '인천', type: 'flight', status: 'confirmed', startTime: '12:25', title: '인천 도착', service: 'AY0041' },
]

export const scheduleSeed: ScheduleItem[] = items.map((item, order) => ({
  ...item,
  date: tripDays[item.day - 1].date,
  order,
  updatedAt: 0,
}))
