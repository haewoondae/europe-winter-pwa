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
  // 12/14(월) 피렌체에서 실제로 다닌 동선. 사용자가 순서대로 불러준 곳이라 시각은 지어내지 않고 넣지 않는다.
  // 목록 순서와 order가 그날의 이동 순서이고, detail 끝에 '실제 동선 n번째'로 남긴다.
  { id: 'florence-piazza-repubblica', day: 6, city: '피렌체', type: 'sight', status: 'confirmed', title: '레푸블리카 광장 (Piazza della Repubblica)', detail: '12/14 실제 동선 1번째 · 아치가 남아 있는 시내 중심 광장 · 라리나센테 피렌체(Piazza della Repubblica 4) 맞은편 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Piazza+della+Repubblica+Firenze' },
  // 12/13 저녁 젤라또를 들고 지나간 두오모 광장을 12/14에 다시 본 자리. pending으로 두었던 항목을 실제 방문일로 옮긴다.
  { id: 'florence-duomo', day: 6, city: '피렌체', type: 'sight', status: 'confirmed', title: '피렌체 대성당 (Cattedrale di Santa Maria del Fiore · 두오모)', detail: '12/14 실제 동선 2번째 · Piazza del Duomo · 레푸블리카 광장에서 도보 3~4분 · 성당 입장은 무료(돔 오르기·종탑·세례당은 별도 유료) · 12/13 저녁 젤라또를 들고 지나간 자리이기도 함 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Cattedrale+di+Santa+Maria+del+Fiore+Firenze' },
  { id: 'florence-caffe-verone', day: 6, city: '피렌체', type: 'meal', status: 'confirmed', title: '카페 델 베로네 (Caffè del Verone)', detail: '12/14 실제 동선 3번째 · Piazza della Santissima Annunziata 13 · 이노첸티 박물관(Istituto degli Innocenti) 건물 옥상 로지아의 카페, 박물관 입장권 없이도 오를 수 있음 · 두오모 쿠폴라가 보이는 테라스 · 현금 €14 결제, 동행 몫 €7은 정산 완료(본인 부담 €7)', service: 'Caffè del Verone', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Caffe+del+Verone+Piazza+della+Santissima+Annunziata+Firenze' },
  { id: 'florence-vini-vecchi-sapori', day: 6, city: '피렌체', type: 'meal', status: 'confirmed', title: '점심 · 비니 에 베키 사포리 (Vini e Vecchi Sapori)', detail: '12/14 실제 동선 4번째 · Via dei Magazzini 3/r, 시뇨리아 광장 옆 골목 · 테이블 몇 개 없는 작은 오스테리아라 예약이 안전 · 파파르델레·펩소 같은 토스카나 가정식 · 현금 €60 결제, 동행 몫 €30은 정산 완료(본인 부담 €30)', service: 'Vini e Vecchi Sapori', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Osteria+Vini+e+Vecchi+Sapori+Via+dei+Magazzini+Firenze' },
  { id: 'florence-palazzo-vecchio', day: 6, city: '피렌체', type: 'sight', status: 'confirmed', title: '베키오 궁전 (Palazzo Vecchio)', detail: '12/14 실제 동선 5번째 · Piazza della Signoria · 입장료 없이 무료로 봄 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Palazzo+Vecchio+Firenze' },
  { id: 'florence-ponte-vecchio', day: 6, city: '피렌체', type: 'sight', status: 'confirmed', title: '폰테 베키오 다리 (Ponte Vecchio)', detail: '12/14 실제 동선 6번째 · 아르노 강 위에 금세공 상점이 늘어선 다리 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ponte+Vecchio+Firenze' },
  { id: 'florence-ponte-grazie', day: 6, city: '피렌체', type: 'sight', status: 'confirmed', title: '폰테 알레 그라치에 (Ponte alle Grazie)', detail: '12/14 실제 동선 7번째 · 폰테 베키오에서 동쪽으로 이어지는 다리 · 여기서 강을 건너 산 니콜로 쪽으로 넘어가 미켈란젤로 광장으로 올라감 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ponte+alle+Grazie+Firenze' },
  { id: 'florence-piazzale-michelangelo', day: 6, city: '피렌체', type: 'sight', status: 'confirmed', title: '미켈란젤로 광장 (Piazzale Michelangelo) — 일몰', detail: '12/14 실제 동선 8번째 · 일몰 보러 올라간 자리 · 12/14 피렌체 일몰 16:38 무렵 · 두오모와 아르노 강이 내려다보이는 전망 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Piazzale+Michelangelo+Firenze' },
  { id: 'florence-torretta', day: 6, city: '피렌체', type: 'meal', status: 'confirmed', title: '토레타 (Torretta) — 펍', detail: '12/14 실제 동선 9번째 · 미켈란젤로 광장에서 내려와 일몰 후 들른 펍 · 지출은 아직 가계부에 없음' },
  { id: 'florence-santa-croce-market', day: 6, city: '피렌체', type: 'sight', status: 'confirmed', title: '산타 크로체 광장 (Piazza Santa Croce) — 크리스마스 마켓', detail: '12/14 실제 동선 10번째 · 산타 크로체 성당 앞 광장에 선 크리스마스 마켓 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Piazza+Santa+Croce+Firenze' },
  { id: 'florence-odeon', day: 6, city: '피렌체', type: 'sight', status: 'confirmed', title: '시네마 오데온 (Giunti Odeon · 서점·영화관)', detail: '12/14 실제 동선 11번째 · Piazza degli Strozzi 2 / Via degli Anselmi 3 · 1922년 문을 연 오데온 극장을 2023년 지운티가 서점·영화관으로 다시 연 곳, 객석 자리에 서가가 들어서 있음 · 지출 없음', service: 'Giunti Odeon', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Giunti+Odeon+Piazza+degli+Strozzi+Firenze' },
  { id: 'florence-osteria-caffe-italiano', day: 6, city: '피렌체', type: 'meal', status: 'confirmed', title: '저녁 · 오스테리아 카페 이탈리아노 (Osteria Caffè Italiano)', detail: '12/14 실제 동선 12번째 · Via dell\'Isola delle Stinche 11/13r, 산타 크로체 광장에서 도보 1분 · 카드 €48 결제, 동행 몫 €24는 정산 완료(본인 부담 €24)', service: 'Osteria Caffè Italiano', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Osteria+Caffe+Italiano+Via+dell+Isola+delle+Stinche+Firenze' },
  // 12/15 피렌체에서 베네치아 당일치기. 사용자가 FlixBus 왕복(09:35 Villa Costanza → 13:40 Tronchetto /
  // 18:50 Tronchetto → 23:00 Piazzale Montelungo)을 직접 예매해, 확정된 시간표 그대로 넣는다.
  // 예약번호는 공개 저장소에 남기지 않고 로컬 백업 JSON·예약 메일로만 확인한다.
  // 트램·피플무버 요금은 탑승할 때 태그·현금으로 내는 현장 비용이라 가계부에는 넣지 않는다.
  { id: 'venice-tram-out', day: 7, city: '피렌체', type: 'train', status: 'confirmed', startTime: '08:40', endTime: '09:15', title: '숙소 출발 · 트램 T1 → Villa Costanza', detail: '리사 하우스(Viale Fratelli Rosselli 53) 08:40 출발 · Rosselli 정류장은 T2 전용이라 T1이 서지 않으니 도보 7~8분 거리 Porta al Prato - Leopolda 정류장에서 탑승 · 08:52 T1 Villa Costanza행(평일 4~5분 간격 · 약 17~20분) 09:10 전후 종점 도착 · 버스 출발 15분 전인 09:20까지 정류장 도착 목표 · 트램 안 검은색 Tip Tap 단말기에 카드·폰 태그 €2.00(90분 유효 · 하차 태그 없음)', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Porta+al+Prato+Leopolda+Firenze' },
  { id: 'venice-flixbus-out', day: 7, city: '피렌체', type: 'train', status: 'confirmed', startTime: '09:35', endTime: '13:40', title: 'FlixBus 피렌체(Villa Costanza) → 베네치아(Tronchetto)', detail: 'Villa Costanza 정류장(Parcheggio Villa Costanza, uscita Villa Costanza, autostrada A1, 50018 Scandicci) 09:35 출발 · Route 541 리예카 방면 · 13:40 베네치아 Tronchetto(Isola Nova del Tronchetto, 30135 Venezia) 도착 · 좌석 4A · 15분 전 탑승 완료 권장 · 위탁 20kg(80×50×30) 1개 + 기내 7kg 1개 · 탑승은 Gmail Flix 예약 확인 메일 PDF의 QR로', service: 'FlixBus', voucher: true, mapUrl: 'https://www.google.com/maps/search/?api=1&query=Villa+Costanza+Firenze+bus+station' },
  { id: 'venice-peoplemover-in', day: 7, city: '베네치아', type: 'train', status: 'confirmed', startTime: '13:45', endTime: '13:55', title: '피플무버 Tronchetto → Piazzale Roma (€1.50)', detail: 'Tronchetto 버스 정류장에서 피플무버 탑승(10분 간격 · 4분) → Piazzale Roma 하차 · 승차권 €1.50 · 여기서부터 본섬 도보', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Piazzale+Roma+Venezia' },
  { id: 'venice-santa-lucia', day: 7, city: '베네치아', type: 'sight', status: 'confirmed', startTime: '14:00', endTime: '14:10', title: '산타 루치아 역 앞 대운하', detail: 'Venezia Santa Lucia 역 광장에서 대운하 뷰 · 본섬 도보 코스 시작점 · 짐은 피렌체 숙소에 두고 온 당일치기', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Venezia+Santa+Lucia' },
  { id: 'venice-lunch-bacaro', day: 7, city: '베네치아', type: 'meal', status: 'confirmed', startTime: '14:10', endTime: '14:40', title: '본섬 첫 끼 · 치케티 (Bacareto da Lele 등)', detail: '도착 직후 가볍게 먹는 로컬 바카로 · Bacareto da Lele(Campo dei Tolentini · 화 06:00~20:00 · 현금만 · 파니니·와인 초가성비) 1순위, 리알토 시장 뒤 All\'Arco(화 14:30 마감 · 현금만)와 리알토 건너 Rosticceria Gislon(화 09:00~21:30)이 대안 · 관광지 바가지 식당은 피함', service: 'Bacareto da Lele', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Bacareto+da+Lele+Venezia' },
  { id: 'venice-rialto', day: 7, city: '베네치아', type: 'sight', status: 'confirmed', startTime: '15:00', endTime: '15:30', title: '리알토 다리 (Ponte di Rialto)', detail: '대운하 뷰 · 리알토 시장 골목을 지나 산 마르코 쪽으로 도보 이동', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ponte+di+Rialto+Venezia' },
  { id: 'venice-san-marco', day: 7, city: '베네치아', type: 'sight', status: 'confirmed', startTime: '15:40', endTime: '16:00', title: '산 마르코 광장 (Piazza San Marco)', detail: '산 마르코 대성당·종탑 외관 · 광장과 몰로 산책', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Piazza+San+Marco+Venezia' },
  { id: 'venice-sighs', day: 7, city: '베네치아', type: 'sight', status: 'confirmed', startTime: '16:00', endTime: '16:10', title: '탄식의 다리 · 리바 델리 스키아보니', detail: 'Ponte dei Sospiri · 총독궁 옆 해변 산책로 리바 델리 스키아보니', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ponte+dei+Sospiri+Venezia' },
  { id: 'venice-accademia-sunset', day: 7, city: '베네치아', type: 'sight', status: 'confirmed', startTime: '16:10', endTime: '16:45', title: '아카데미아 다리 일몰 (16:28)', detail: 'Ponte dell\'Accademia 위에서 살루테 성당 너머 일몰(12/15 16:28) · 16:00~17:00 노을·블루아워', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ponte+dell+Accademia+Venezia' },
  { id: 'venice-bacaro-schiavi', day: 7, city: '베네치아', type: 'meal', status: 'confirmed', startTime: '16:45', endTime: '17:20', title: '칸티노네 자 스키아비 (Cantinone già Schiavi)', detail: 'Dorsoduro 992 · 아카데미아 다리 바로 옆 · 화 16:00~20:30 · 치케티 + 와인 한 잔 · 현금 준비 권장', service: 'Cantinone già Schiavi', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Cantinone+gia+Schiavi+Venezia' },
  { id: 'venice-return-walk', day: 7, city: '베네치아', type: 'sight', status: 'confirmed', startTime: '17:20', endTime: '18:10', title: '트론케토(버스 타는 쪽) 방향으로 산책', detail: '저녁 식사 후 따로 관광 코스 돌지 않고 플릭스버스 타는 쪽으로 천천히 걸음 · 18:15 피플무버', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Dorsoduro+Venezia' },
  { id: 'venice-peoplemover-out', day: 7, city: '베네치아', type: 'train', status: 'confirmed', startTime: '18:15', endTime: '18:25', title: '피플무버 Piazzale Roma → Tronchetto (€1.50)', detail: '10분 간격 · 4분 · 18:50 버스 탑승을 위해 18:25까지 Tronchetto 도착', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Tronchetto+Venezia' },
  { id: 'venice-flixbus-back', day: 7, city: '베네치아 · 피렌체', type: 'train', status: 'confirmed', startTime: '18:50', endTime: '23:00', title: 'FlixBus 베네치아(Tronchetto) → 피렌체(Piazzale Montelungo)', detail: '18:50 Tronchetto Vaporetti 출발 · Route 536 · 23:00 피렌체 Piazzale Montelungo(50123 Firenze) 도착 · 좌석 15C · 도착 후 리사 하우스까지 도보 약 4분(300m) · 왕복 카드 €26.87', service: 'FlixBus', voucher: true, mapUrl: 'https://www.google.com/maps/search/?api=1&query=Piazzale+Montelungo+Firenze' },
  { id: 'uffizi-gallery', day: 8, city: '피렌체', type: 'sight', status: 'confirmed', startTime: '09:15', endTime: '10:30', title: '우피치 미술관 09:15 입장 (Galleria degli Uffizi)', detail: '당일권 €25.00 · 예약코드 3Q4K73CZ · print@home PDF 지참 또는 휴대폰 제시 · 신분증 이름(Changmin Lee) 일치 확인 · 마지막 입장 17:30 · 10:30까지 관람', service: 'Galleria degli Uffizi', refCode: '3Q4K73CZ', voucher: true, mapUrl: 'https://www.google.com/maps/search/?api=1&query=Galleria+degli+Uffizi+Firenze' },
  { id: 'florence-out', day: 8, city: '피렌체', type: 'lodging', status: 'confirmed', title: '리사 하우스 체크아웃', detail: '10:00 체크아웃 · 짐 보관 상시 가능' },
  // 12/16 체크아웃 뒤 시내를 걷다가 들른 피자집 점심. 금액은 가계부에 현금 €18로 넣었다.
  { id: 'florence-ciro-lunch', day: 8, city: '피렌체', type: 'meal', status: 'confirmed', startTime: '12:00', endTime: '13:00', title: '치로 앤 선즈 점심 (Ciro and Sons)', detail: 'Via del Giglio 28/r, 50122 Firenze · 체크아웃 후 시내 산책하며 점심 · 현금 €18', service: 'Ciro and Sons', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ciro+and+Sons+Via+del+Giglio+28+R+Firenze' },
  { id: 'train-milan', day: 8, city: '피렌체 · 밀라노', type: 'train', status: 'confirmed', startTime: '13:25', endTime: '15:21', title: '피렌체 → 밀라노', detail: 'Firenze S.M.N. → Milano Centrale · Prima Business 2호차 54번 · 실제 13:35 출발 → 15:30 도착(10분 지연 운행)', service: 'Italo 9928', voucher: true },
  { id: 'milan-in', day: 8, city: '밀라노', type: 'lodging', status: 'confirmed', startTime: '16:28', title: 'B&B Antico Cortile 체크인', detail: '12/16 13:00 – 12/17 10:30 · 1박 · Viale Monza 26 (중앙역 인근) · 디럭스 더블룸 · 조식 포함 · 실제 16:28 체크인', voucher: true },
  // 12/16 저녁: 두오모 광장에서 스타벅스 리저브를 들른 뒤 갈레리아 → 브레라 거리로 이어지는 야경 코스.
  // 예정에 있던 라리나센테 루프탑은 실제로 가지 않아 지웠다.
  { id: 'milan-starbucks-roastery', day: 8, city: '밀라노', type: 'meal', status: 'confirmed', startTime: '17:45', endTime: '17:55', title: '스타벅스 리저브 로스터리 밀라노 (올레아토 아포가토)', detail: '코르두시오 광장(Via Cordusio 3) · 두오모 광장에서 도보 3분 · 올레아토 아포가토 €12 현금 · 체크인 후 잠깐 들름', service: 'Starbucks Reserve Roastery Milano', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Starbucks+Reserve+Roastery+Milano+Via+Cordusio' },
  { id: 'milan-duomo-brera-night', day: 8, city: '밀라노', type: 'sight', status: 'confirmed', startTime: '19:05', endTime: '19:50', title: '밀라노 두오모 · 갈레리아 야경 · 브레라 거리', detail: 'Piazza del Duomo 두오모 광장 → 갈레리아 비토리오 에마누엘레 2세 → 도보 13분 브레라 거리(Via Brera) · 비아 피오리 키아리 골목 불빛 · 원래 예정이던 라리나센테 루프탑 대신 실제로 걸은 야경 코스 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Via+Brera+Milano' },
  { id: 'milan-pam-mart', day: 8, city: '밀라노', type: 'meal', status: 'confirmed', startTime: '20:30', endTime: '20:55', title: 'Pam local 마트 · 숙소 복귀', detail: 'Pam local 장보기 — 파스타 소스·생수 등 카드 €5.50(가계부 반영) · 지하철 시내 이동 €2.20 카드 + 귀가 €2.00 현금(가계부 반영) · 숙소에서 라면', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Pam+local+Milano+Viale+Monza' },
  { id: 'milan-out', day: 9, city: '밀라노', type: 'lodging', status: 'confirmed', title: 'B&B Antico Cortile 체크아웃', detail: '10:30 체크아웃 · 숙박세(도시세) €9.50 현금 납부 · 짐은 숙소(B&B Antico Cortile)에 맡기고 관광 후 돌아와 찾음' },
  // 12/17 점심: TheFork 50% 할인 예약. 확정 시각을 시간 칸에 넣지 않고 안내에만 적는다.
  { id: 'milan-officina-riso-lunch', day: 9, city: '밀라노', type: 'meal', status: 'confirmed', title: 'Officina del Riso Navigli (밀라노 점심)', detail: 'Alzaia Naviglio Grande 62 · TheFork 예약 13:00~14:30 (1명) · 50% 할인은 예약 시각 도착 시 적용(음식·커버차지 한정, 음료·프리셋 제외) · 현금 €13.75 결제(가계부 반영)', service: 'Officina del Riso Navigli', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Officina+del+Riso+Navigli+Alzaia+Naviglio+Grande+62+Milano' },
  // 12/17 점심 후 실제 동선: 두오모 구경 → 라 리나센테 백화점 → 숙소에서 짐 찾기 → 공항버스. 시각은 지어내지 않는다.
  { id: 'milan-duomo-1217', day: 9, city: '밀라노', type: 'sight', status: 'confirmed', title: '밀라노 대성당 (두오모) 구경', detail: 'Piazza del Duomo · 점심 후 대성당 광장과 두오모 외관 구경 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Duomo+di+Milano' },
  { id: 'milan-rinascente-1217', day: 9, city: '밀라노', type: 'sight', status: 'confirmed', title: '라 리나센테 백화점 (La Rinascente) 구경', detail: 'Via Santa Radegonda 10 · 두오모 옆 백화점 구경 · 지출 없음', service: 'La Rinascente', mapUrl: 'https://www.google.com/maps/search/?api=1&query=La+Rinascente+Via+Santa+Radegonda+10+Milano' },
  { id: 'milan-luggage-pickup-1217', day: 9, city: '밀라노', type: 'lodging', status: 'confirmed', title: 'B&B Antico Cortile 짐 찾기', detail: 'Viale Monza 26 · 관광 후 숙소로 돌아가 맡긴 짐 찾기 · 이후 중앙역에서 15:50 공항버스 탑승' },
  // 12/17 말펜사 T1 가는 길. Autostradale 공항버스를 직접 예매했고, 예약번호는 공개 저장소에 남기지 않는다.
  { id: 'milan-airport-bus', day: 9, city: '밀라노', type: 'train', status: 'confirmed', startTime: '15:50', endTime: '17:00', title: 'Autostradale 공항버스 (중앙역 → 말펜사 T1)', detail: 'Milano Centrale(Via Sammartini) 15:50 출발 → Malpensa T1 Partenze 17:00 도착 · 출발 15분 전(15:35)까지 정류장 도착 권장 · 인쇄 없이 예약 PDF 화면 제시 · 카드 €4.99 · 수하물 포함, 변경·환불 불가', service: 'Autostradale', voucher: true, mapUrl: 'https://www.google.com/maps/search/?api=1&query=Milano+Centrale+Via+Sammartini+Autostradale' },
  { id: 'flight-hel', day: 9, city: '밀라노 · 헬싱키', type: 'flight', status: 'confirmed', startTime: '19:00', endTime: '23:05', title: '밀라노 → 헬싱키', detail: '밀라노 말펜사 공항 T1 출발', service: 'AY1756', voucher: true },
  { id: 'airport-wait', day: 9, city: '헬싱키', type: 'wait', status: 'pending', startTime: '23:05', title: '헬싱키 공항 심야 대기', detail: '다음 날 04:52 기차까지 · 5시간 47분' },
  { id: 'airport-wait-next', day: 10, city: '헬싱키', type: 'wait', status: 'pending', startTime: '00:00', endTime: '04:52', title: '헬싱키 공항 심야 대기', detail: '전날 23:05부터 이어지는 일정' },
  { id: 'train-rov', day: 10, city: '헬싱키 · 로바니에미', type: 'train', status: 'confirmed', startTime: '04:52', endTime: '14:41', title: '헬싱키 공항 → 로바니에미', detail: 'VR 기차', voucher: true },
  { id: 'rov-in-first', day: 10, city: '로바니에미', type: 'lodging', status: 'confirmed', title: 'Hostel Café Koti 체크인', detail: '12/18–19 · 1박', voucher: true },
  { id: 'aurora-lapland', day: 10, city: '로바니에미', type: 'sight', status: 'pending', startTime: '18:30', endTime: '00:30', title: '[취소] 오로라 헌트 버스 투어 (Lapland Explorers)', detail: 'Guaranteed Aurora Hunt Group Tour · 12/18 기상 악화로 업체가 12:10 취소 · €95.95 전액 환불 요청 → 12/19 13:02 업체가 12/19 대체 투어도 취소하고 전액 환불을 확정(입금 대기 중) · Pub Uitto 앞 미팅(Korkalonkatu 23) 18:30 출발 예정이었음', service: 'Lapland Explorers', voucher: false },
  // 12/18 투어가 취소되어 저녁에 근처 마트에서 장보고 숙소 Café Koti 사우나를 이용했다.
  { id: 'rov-mart-1218', day: 10, city: '로바니에미', type: 'meal', status: 'confirmed', title: '근처 마트 저녁 장보기', detail: '오로라 투어가 취소되어 저녁에 근처 마트에서 저녁거리 장보기 · 현금 €8.15 결제(가계부 반영)' },
  { id: 'rov-koti-sauna-1218', day: 10, city: '로바니에미', type: 'sight', status: 'confirmed', title: 'Hostel Café Koti 사우나 이용', detail: 'Hostel Café Koti 공용 사우나 18:00~19:00 · 숙박 요금 포함 · 방에 있는 수건 챙겨가기 · 수영복 지참' },
  { id: 'rov-out-first', day: 11, city: '로바니에미', type: 'lodging', status: 'confirmed', title: 'Hostel Café Koti 체크아웃', detail: '11:00 체크아웃 · 캐리어는 Café Koti에 overnight 보관(현금 €5.00, 가계부 반영) · 백팩만 챙겨 Dorm Hilli3로' },
  // 12/19 산타클로스 마을: 시내버스로 왕복했고, 온라인 예약이 마감돼 현장 워크인으로 2.5km 허스키 썰매를 탔다. 확정 시각은 시트에 넣지 않는다.
  { id: 'rov-santa-village-1219', day: 11, city: '로바니에미', type: 'sight', status: 'confirmed', title: '산타클로스 마을 방문 (Santa Claus Village)', detail: '북극권 산타클로스 마을 · 로바니에미 시내버스 왕복(아침·저녁 €3.30 × 2 = €6.60 카드, 가계부 반영) · 마을 안 Santa\'s Husky Rides·Santa\'s Pets·Santa\'s Salmon Place 방문', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Santa+Claus+Village+Rovaniemi' },
  { id: 'rov-husky-1219', day: 11, city: '로바니에미', type: 'sight', status: 'confirmed', title: "Santa's Husky Rides (산타 마을 워크인)", detail: '산타클로스 마을 · Joulumaantie 4 · 2.5km 허스키 썰매(가이드 운전 · 약 8~12분 · 따뜻한 음료·쿠키 포함) · 온라인 마감이라 현장 워크인으로 카드 €65.50 결제(가계부 반영)', service: "Santa's Husky Rides", mapUrl: 'https://www.google.com/maps/search/?api=1&query=Santa%27s+Husky+Rides+Joulumaantie+4+Rovaniemi' },
  { id: 'rov-santas-pets-1219', day: 11, city: '로바니에미', type: 'sight', status: 'confirmed', title: "Santa's Pets (산타클로스 마을)", detail: '산타클로스 마을 · Pukinpolku 12 · 순록·알파카·양·염소·당나귀·토끼 등 동물 구경(11:00~18:00) · 현장 구매 입장권 €15.00 현금 결제(가계부 반영)', service: "Santa's Pets", mapUrl: 'https://www.google.com/maps/search/?api=1&query=Santa%27s+Pets+Rovaniemi' },
  { id: 'rov-salmon-1219', day: 11, city: '로바니에미', type: 'meal', status: 'confirmed', title: "연어 스테이크 (Santa's Salmon Place)", detail: '산타클로스 마을 · Pukinpolku 5 · 연어 스테이크 · 카드 €33.50 결제(가계부 반영)', service: "Santa's Salmon Place", mapUrl: 'https://www.google.com/maps/search/?api=1&query=Santa%27s+Salmon+Place+Rovaniemi' },
  { id: 'rov-gap', day: 11, city: '로바니에미', type: 'lodging', status: 'confirmed', startTime: '16:00', title: 'Dorm Hilli3 체크인 (Aakenus)', detail: '12/19 16:00 – 12/20 11:00 · 1박 · Koskikatu 47 (본관 리셉션에서 체크인) · Best Available Rate Room Only · €75 결제 완료 · 환불·변경 불가 · 침구류 €15 현장 별도', voucher: true },
  // 12/19 산타 마을에서 돌아온 뒤 K-Supermarket에서 장을 봤다.
  { id: 'rov-ksupermarket-1219', day: 11, city: '로바니에미', type: 'meal', status: 'confirmed', title: 'K-Supermarket 장보기 (로바니에미)', detail: '로바니에미 시내 K-Supermarket · 장보기 · 카드 €10.00 결제(가계부 반영)', mapUrl: 'https://www.google.com/maps/search/?api=1&query=K-Supermarket+Rovaniemi' },
  // 12/19 19:00 Polar Lapland 오로라 그룹 투어는 기상 악화로 취소됐다(전액 환불 요청, 입금 대기). 일정은 취소 기록으로 남기고, 가계부 €119는 v34부터 총액에서 뺀다(사용자 지시 "그 환불 예정인건 총액에서 빼줘.").
  { id: 'aurora-polar-lapland-1219', day: 11, city: '로바니에미', type: 'sight', status: 'pending', startTime: '19:00', endTime: '00:00', title: '[취소] 오로라 그룹 투어 (Polar Lapland)', detail: 'Guaranteed Northern Lights Group Tour · 12/19 기상 악화로 업체가 취소 · €119.00 전액 환불 요청 메일 발송(입금 대기 중) · Rovakatu 19 집결 19:00 출발 예정이었음', service: 'Polar Lapland', voucher: false },
  // 12/20 오늘 실제로 한 것: 오전~낮 운아스바아라 겨울 트레일과 전망대 → 로카 스트리트 비스트로 점심 → Café Koti 체크인(14:30) → 17:30 Book Lapland Super Bus 오로라 투어.
  // 확정 시각이 없는 항목은 startTime을 비워 두고, 시드 순서대로 그날의 흐름을 따른다.
  { id: 'rov-ounasvaara-1220', day: 12, city: '로바니에미', type: 'sight', status: 'confirmed', title: 'Ounasvaara 전망대 (Observation Tower)', detail: 'Ounasvaara Winter Trail & Observation Tower · 해발 160m 전망대 방문(무료)' },
  { id: 'rov-roka-1220', day: 12, city: '로바니에미', type: 'meal', status: 'confirmed', title: 'Ravintola Roka Street Bistro (로바니에미 점심)', detail: 'Ainonkatu 3, 96200 Rovaniemi · 점심 식사 · 카드 €33.40 (가계부 반영)', service: 'Ravintola Roka Street Bistro' },
  { id: 'rov-in-second', day: 12, city: '로바니에미', type: 'lodging', status: 'confirmed', title: 'Hostel Café Koti 체크인', detail: '12/20–21 · 1박', voucher: true },
  // 17:30 Book Lapland Super Bus. 예약번호는 공개 저장소에 남기지 않고 확정 메일·로컬 백업으로만 확인한다.
  { id: 'aurora-book-lapland-1220', day: 12, city: '로바니에미', type: 'sight', status: 'confirmed', startTime: '17:30', title: '오로라 Super Bus 투어 (Book Lapland)', detail: 'Unlimited Time & Mileage - Northern Lights Group Tour Guaranteed · 17:15까지 Koskikatu 22 사무실 도착(17:30 출발) · 스웨덴 Abisko 방향 · 대형 그룹 버스(기사 2·가이드 2) · 미관측·기상 취소 시 100% 환불 · 카드 €219.00 (가계부 반영)', service: 'Book Lapland', voucher: true },
  { id: 'rov-out-second', day: 13, city: '로바니에미', type: 'lodging', status: 'confirmed', title: 'Hostel Café Koti 체크아웃' },
  // 12/21 점심: 산타스 되네르 케밥 (Koskikatu 18) · 현금 €17.92.
  { id: 'rov-santas-doner-1221', day: 13, city: '로바니에미', type: 'meal', status: 'confirmed', title: "Santa's Döner Kebab (로바니에미)", detail: 'Koskikatu 18, 96200 Rovaniemi · 현금 €17.92 (가계부 반영)', service: "Santa's Döner Kebab" },
  { id: 'train-hel', day: 13, city: '로바니에미 · 헬싱키', type: 'train', status: 'confirmed', startTime: '13:02', endTime: '21:39', title: '로바니에미 → 헬싱키', detail: 'VR IC 34 · 2호차 2층 95번 창가석 · Ekstra Calm · 1번 승강장 출발', voucher: true },
  { id: 'hel-in', day: 13, city: '헬싱키', type: 'lodging', status: 'confirmed', title: 'Hostel Diana Park 체크인', detail: '12/21 21:39 도착 후 · Uudenmaankatu 9 (중앙역 인근) · 6베드 혼성 도미토리 1침대', voucher: true },
  // 12/21 밤 숙소 체크인 뒤 걸어서 돈 헬싱키 야경 산책 3곳. 실제 이동 순서대로 두고 시각은 지어내지 않는다. 표 없음 · 비용 없음(가계부 변경 없음).
  { id: 'hel-esplanadi-1221', day: 13, city: '헬싱키', type: 'sight', status: 'confirmed', title: '에스플라나디 (Esplanadi)', detail: '12/21 밤 숙소 체크인 후 야경 산책 1번째 · Hostel Diana Park에서 도보 약 7분(약 0.5km) · 에스플라나디 공원·거리 조명 야경 산책 · 표 없음 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Esplanadi+Helsinki' },
  { id: 'hel-senate-square-1221', day: 13, city: '헬싱키', type: 'sight', status: 'confirmed', title: '원로원 광장·헬싱키 대성당 (Senate Square)', detail: '12/21 밤 야경 산책 2번째 · 에스플라나디에서 도보 약 6분(약 0.4km) · 원로원 광장과 헬싱키 대성당 조명 야경 · 성당 내부는 닫혀 있음(무료, 낮에 개방) · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Senaatintori+Helsinki' },
  { id: 'hel-uspenski-1221', day: 13, city: '헬싱키', type: 'sight', status: 'confirmed', title: '우스펜스키 대성당 (Uspenski Cathedral)', detail: '12/21 밤 야경 산책 3번째 · 원로원 광장에서 도보 약 10분(약 0.7km) · 외관 야경만(내부 월요일 휴무 · 화요일 09:30 개방) · 성당 앞 계단 언덕 · 지출 없음', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Uspenski+Cathedral+Helsinki' },
  { id: 'hel-out', day: 14, city: '헬싱키', type: 'lodging', status: 'confirmed', title: 'Hostel Diana Park 체크아웃', detail: '11:00 체크아웃 · 무료 짐 보관 후 오후에 찾아감 · 17:35 헬싱키 출발' },
  // 12/22(화) 귀국일 헬싱키 실제 동선. 시각이 확인된 것만 시간 칸에 넣지 않고 안내 문구로 적는다.
  { id: 'hel-stockmann-1222', day: 14, city: '헬싱키', type: 'sight', status: 'confirmed', title: '스톡만 백화점 (Stockmann Helsinki)', detail: 'Aleksanterinkatu 52 · 10:00~21:00 · 8층 서비스 포인트(외국인 10% 할인·Tax Free) · 5층 홈·리빙(이딸라·아라비아·마리메꼬) · 6층 무민·Fazer Café · 지하 -2A Food Market Herkku · 오후에 1층 루메네 코스메틱도 다시 들름', service: 'Stockmann', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Stockmann+Aleksanterinkatu+52+Helsinki' },
  { id: 'hel-senate-market-1222', day: 14, city: '헬싱키', type: 'sight', status: 'confirmed', title: '원로원 광장 크리스마스 마켓 (Tuomaan Markkinat)', detail: 'Senaatintori · 헬싱키 대성당 앞 · 12/22 마지막 날 · 마켓 구경', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Senaatintori+Helsinki' },
  { id: 'hel-topmeal-1222', day: 14, city: '헬싱키', type: 'meal', status: 'confirmed', title: '99 TopMeal (Mikonkatu 8, 헬싱키 점심)', detail: 'Mikonkatu 8 · 타이완식 소고기 국수 · 카드 €16.00 (가계부 반영)', service: '99 TopMeal', mapUrl: 'https://www.google.com/maps/search/?api=1&query=99+TopMeal+Mikonkatu+8+Helsinki' },
  { id: 'hel-starbucks-minicup-1222', day: 14, city: '헬싱키', type: 'sight', status: 'confirmed', title: '스타벅스 미니컵 (헬싱키 중앙역)', detail: 'Elielinaukio 3 · 헬싱키 중앙역 스타벅스 · 핀란드 미니컵 기념품 · 카드 €20.50 (가계부 반영)', service: 'Starbucks', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Starbucks+Elielinaukio+3+Helsinki' },
  { id: 'hel-rams-roasters-1222', day: 14, city: '헬싱키', type: 'meal', status: 'confirmed', title: 'Rams Roasters (울란린나 카페)', detail: 'Neitsytpolku 10, Ullanlinna · 동네 스페셜티 로스터리 · 시나몬롤(코르바푸우티)로 유명 · 카드 €6.50 (가계부 반영)', service: 'Rams Roasters', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rams+Roasters+Neitsytpolku+10+Helsinki' },
  { id: 'hel-luggage-pickup-1222', day: 14, city: '헬싱키', type: 'lodging', status: 'confirmed', title: 'Hostel Diana Park 짐 찾기', detail: 'Uudenmaankatu 9 · 체크아웃 후 무료로 맡긴 캐리어 찾아서 K-Supermarket·중앙역으로', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Hostel+Diana+Park+Uudenmaankatu+9+Helsinki' },
  { id: 'hel-ksupermarket-1222', day: 14, city: '헬싱키', type: 'meal', status: 'confirmed', title: 'K-Supermarket Postitalo 장보기 (헬싱키 중앙역)', detail: 'Postitalo, 중앙역 옆(Elielinaukio 2F) · 3,200㎡ 대형 매장 · 파제르 초콜릿·Jenkki 자일리톨·클라우드베리 잼(Lakkahillo)·Paulig 커피 등 선물 장보기 · 기념품 카드 €91.50 (가계부 반영)', service: 'K-Supermarket Postitalo', mapUrl: 'https://www.google.com/maps/search/?api=1&query=K-Supermarket+Postitalo+Helsinki' },
  { id: 'hel-hsl-abc-1222', day: 14, city: '헬싱키', type: 'train', status: 'confirmed', title: 'HSL ABC권 (시내 → 헬싱키 공항, 90분)', detail: 'HSL 앱 단일권 ABC · €4.50 카드 (가계부 반영) · 구매 시점부터 90분 유효 · 중앙역 I열차 → 공항역 · 앱 권은 탈 때·내릴 때 태그 없음' },
  { id: 'hel-train-airport-1222', day: 14, city: '헬싱키', type: 'train', status: 'confirmed', title: 'I열차 헬싱키 중앙역 → 헬싱키 공항', detail: '중앙역 I열차 → 공항역(27분 직행 · 낮 10분 간격) · 공항역에서 터미널까지 도보 5분 · 약 16:03~16:10 공항역 도착 예정' },
  { id: 'hel-dutyfree-lumene-1222', day: 14, city: '헬싱키', type: 'sight', status: 'confirmed', title: '헬싱키 공항 면세점 (Lumene Lip Glow Oil Balm 1 Sugar)', detail: '비솅겐 면세점 · Lumene Lip Glow Oil Balm 1 Sugar · 카드 €10.50 (가계부 반영)' },
  { id: 'flight-home', day: 14, city: '헬싱키', type: 'flight', status: 'confirmed', startTime: '17:35', title: '헬싱키 → 인천', detail: 'AY041 · 좌석 34D · Group 5 · 탑승권 표기 Bag Drop 마감 16:25(핀에어 장거리 공식 마감 16:35) · 게이트 오픈 16:55 · 다음 날 12:25 인천공항 T1 도착', service: 'AY041', voucher: true },
  { id: 'arrival-icn', day: 15, city: '인천', type: 'flight', status: 'confirmed', startTime: '12:25', title: '인천 도착', detail: '인천공항 T1 · 12:25 도착', service: 'AY041' },
]

export const scheduleSeed: ScheduleItem[] = items.map((item, order) => ({
  ...item,
  date: tripDays[item.day - 1].date,
  order,
  updatedAt: 0,
}))
