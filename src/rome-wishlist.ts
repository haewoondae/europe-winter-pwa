// 로마 3일 체크리스트 장소 — 지도 위에 참고용 핀으로 표시하는 정적 목록.
// 좌표는 2026-12-10 OpenStreetMap Nominatim(건물·광장·도로 실측값)과 2026-12-11 Overpass(Piccolo Buco 노드)로 확인했고, MapLibre 순서대로 [경도, 위도]다.

export type WishCategory = 'sight' | 'market' | 'music' | 'shopping' | 'gelato' | 'food'

export type RomeWish = {
  id: string
  name: string
  place: string
  address?: string
  category: WishCategory
  point: [number, number]
  note: string
  mapQuery: string
}

export const wishCategories: { id: WishCategory, label: string, color: string }[] = [
  { id: 'sight', label: '명소·야경', color: '#1f6fb2' },
  { id: 'market', label: '마켓', color: '#c0562f' },
  { id: 'music', label: '음악회', color: '#7a4ea8' },
  { id: 'shopping', label: '쇼핑', color: '#b3862a' },
  { id: 'gelato', label: '젤라또', color: '#cf4a76' },
  { id: 'food', label: '식당', color: '#3f7a4f' },
]

export const wishList: RomeWish[] = [
  // 명소·야경
  { id: 'trevi', name: '트레비 분수', place: 'Fontana di Trevi', category: 'sight', point: [12.4832848, 41.9009778], note: '무료 · 야경 추천', mapQuery: 'Fontana di Trevi, Roma' },
  { id: 'pantheon', name: '판테온', place: 'Pantheon', address: 'Piazza della Rotonda', category: 'sight', point: [12.4768334, 41.898616], note: '외부 무료 · 내부 €5', mapQuery: 'Pantheon, Roma' },
  { id: 'pincio', name: '핀초 언덕', place: 'Terrazza del Pincio', address: 'Piazzale Napoleone I', category: 'sight', point: [12.4784418, 41.9111966], note: '일몰 16:39 선셋 명소 · 무료', mapQuery: 'Terrazza del Pincio, Roma' },
  { id: 'spagna', name: '스페인 광장', place: 'Piazza di Spagna', category: 'sight', point: [12.482358, 41.9056392], note: '무료 · 야경 산책', mapQuery: 'Piazza di Spagna, Roma' },
  { id: 'campidoglio', name: '캄피돌리오 언덕', place: 'Piazza del Campidoglio', category: 'sight', point: [12.4829853, 41.8932482], note: '포로 로마노 무료 야경 뷰', mapQuery: 'Piazza del Campidoglio, Roma' },
  { id: 'colosseo', name: '콜로세움', place: 'Colosseo', category: 'sight', point: [12.491903, 41.8909421], note: '야간 조명 · 현장 예매', mapQuery: 'Colosseo, Roma' },
  { id: 'castel', name: '천사의 성', place: "Castel Sant'Angelo", address: '산탄젤로 다리', category: 'sight', point: [12.4663427, 41.9031178], note: '야경 산책 · 다리에서 성 조망', mapQuery: "Castel Sant'Angelo, Roma" },
  { id: 'gianicolo', name: '자니콜로 언덕', place: 'Terrazza del Gianicolo', category: 'sight', point: [12.4613885, 41.8914773], note: '12/11 로시올리 후 선셋 추천', mapQuery: 'Terrazza del Gianicolo, Roma' },
  { id: 'aranci', name: '오렌지 정원', place: 'Giardino degli Aranci', address: '아벤티노 언덕', category: 'sight', point: [12.480451, 41.8849257], note: '선셋 뷰 · 무료', mapQuery: 'Giardino degli Aranci, Roma' },
  { id: 'borghese', name: '보르게세 미술관', place: 'Galleria Borghese', address: 'Piazzale Scipione Borghese 5', category: 'sight', point: [12.4921053, 41.9141133], note: '사전 예약 필요 · 2시간 코스', mapQuery: 'Galleria Borghese, Roma' },

  // 크리스마스 마켓
  { id: 'navona-market', name: '나보나 광장 마켓', place: 'Piazza Navona', category: 'market', point: [12.4731178, 41.8989282], note: '1/6까지 · 63개 부스 · 평일 09~01시', mapQuery: 'Piazza Navona, Roma' },
  { id: 'vittorio-market', name: '피아차 비토리오 마켓', place: 'Piazza Vittorio Emanuele II', category: 'market', point: [12.5043232, 41.8945791], note: '12/26까지 · 숙소 도보 15분', mapQuery: 'Piazza Vittorio Emanuele II, Roma' },
  { id: 'testaccio-market', name: '테스타치오 마켓', place: 'Piazza Testaccio', category: 'market', point: [12.4770463, 41.8795559], note: '12/26까지', mapQuery: 'Piazza Testaccio, Roma' },
  { id: 'cosimato-market', name: '트라스테베레 마켓', place: 'Piazza San Cosimato', category: 'market', point: [12.4695362, 41.8867921], note: '12/30까지 · 소규모', mapQuery: 'Piazza San Cosimato, Roma' },
  { id: 'mazzini-market', name: '피아차 마치니 마켓', place: 'Piazza Mazzini', category: 'market', point: [12.4634735, 41.9158949], note: '1/6까지', mapQuery: 'Piazza Mazzini, Roma' },

  // 음악회
  { id: 'xii-apostoli', name: '산티 12사도 성당', place: 'Basilica dei Santi XII Apostoli', category: 'music', point: [12.4834854, 41.8981483], note: '12/10 20:45 무료 오케스트라+합창', mapQuery: 'Basilica dei Santi XII Apostoli, Roma' },
  { id: 'san-carlo', name: '산탄브로지오 성당', place: 'Basilica dei Santi Ambrogio e Carlo al Corso', category: 'music', point: [12.4779249, 41.9053016], note: '12/11 21:00 무료 성탄 합창', mapQuery: 'Basilica di San Carlo al Corso, Roma' },
  { id: 'gonfalone', name: '오라토리오 곤팔로네', place: 'Oratorio del Gonfalone', address: 'Via del Gonfalone 32a', category: 'music', point: [12.4663205, 41.8974126], note: '목 20:30 · €30', mapQuery: 'Oratorio del Gonfalone, Roma' },

  // 쇼핑
  { id: 'rinascente', name: '리나센테 백화점', place: 'La Rinascente', address: 'Via del Tritone 61', category: 'shopping', point: [12.4847351, 41.9027186], note: '~21시 · 7층 무료 루프탑', mapQuery: 'La Rinascente, Via del Tritone 61, Roma' },
  { id: 'sordi', name: '갈레리아 알베르토 소르디', place: 'Galleria Alberto Sordi', address: 'Via del Corso', category: 'shopping', point: [12.4808438, 41.9010089], note: '비아 델 코르소 쇼핑 아케이드', mapQuery: 'Galleria Alberto Sordi, Roma' },
  { id: 'monti', name: '몬티 빈티지 거리', place: 'Via del Boschetto · Via dei Serpenti', category: 'shopping', point: [12.4901539, 41.8971837], note: '편집숍·빈티지숍 골목', mapQuery: 'Via del Boschetto, Roma' },
  { id: 'condotti', name: '비아 콘도티', place: 'Via Condotti', category: 'shopping', point: [12.4801094, 41.904992], note: '명품·남성 편집 브랜드', mapQuery: 'Via dei Condotti, Roma' },

  // 식당
  { id: 'piccolo-buco', name: '피콜로 부코', place: 'Piccolo Buco', address: 'Via del Lavatore 91', category: 'food', point: [12.4846318, 41.9013051], note: '12/11 점심 · 예약 불가 현장 웨이팅 · Burrata Margherita', mapQuery: 'Piccolo Buco, Via del Lavatore 91, Roma' },

  // 젤라또
  { id: 'giolitti', name: '조리띠', place: 'Giolitti', address: 'Via degli Uffici del Vicario 40', category: 'gelato', point: [12.4772481, 41.9010573], note: '판테온 옆 · ~24시', mapQuery: 'Giolitti, Via degli Uffici del Vicario 40, Roma' },
  { id: 'del-teatro', name: '젤라테리아 델 테아트로', place: 'Gelateria del Teatro', address: 'Via dei Coronari 65', category: 'gelato', point: [12.4695705, 41.9004694], note: '~23시', mapQuery: 'Gelateria del Teatro, Via dei Coronari 65, Roma' },
  { id: 'otaleg', name: '오탈렉', place: 'Otaleg', address: 'Via di San Cosimato 14a', category: 'gelato', point: [12.4704635, 41.8881739], note: '트라스테베레', mapQuery: 'Otaleg, Via di San Cosimato 14, Roma' },
]

export const wishCategoryMap = Object.fromEntries(wishCategories.map((category) => [category.id, category])) as Record<WishCategory, { id: WishCategory, label: string, color: string }>

export function wishMapsUrl(wish: RomeWish) {
  return 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: '1', query: wish.mapQuery })
}
