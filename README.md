# 유럽 겨울 여행 PWA

2026년 12월 9~23일 이탈리아·핀란드 개인 여행 앱입니다. 날짜를 누르면 그날의 일정만 타임라인으로 표시합니다. 예약 정보와 입력한 데이터는 브라우저에 저장합니다.

## 이 PC에서 실행

Node.js 24와 npm이 필요합니다.

```powershell
npm ci
npm run build
npm run preview
```

터미널의 로컬 주소를 열어 보세요. 개발 중에는 `npm run dev`를 사용하고, 서비스 워커와 오프라인 모드는 프로덕션 빌드에서 확인합니다.

## 폰에서 사용

1. `dist/`를 HTTPS 정적 호스팅에 올리고 폰 브라우저로 한 번 엽니다. GitHub Pages는 선택할 수 있는 호스팅 방법 중 하나입니다.
2. iPhone은 Safari의 공유 메뉴에서 **홈 화면에 추가**를 선택합니다. Android에서는 지원 브라우저의 설치 또는 **홈 화면에 추가** 메뉴를 사용합니다.
3. 설치한 아이콘으로 앱을 열고 지도 탭에서 도시의 **오프라인 지도 받기**를 누릅니다. 저장됨 표시가 뜨면 비행기 모드에서 다시 열어 봅니다.
4. 저장소와 지도 다운로드는 브라우저·설치 앱·주소별로 관리됩니다. 기기나 주소를 옮길 때는 설정에서 JSON을 백업한 뒤 가져옵니다.

## 바우처, 백업, 비상용 파일

- **바우처 → 예약 코드 · 첨부파일**에서 예약번호·체크인 코드를 입력하고 PDF, JPG, PNG, WebP, GIF를 첨부합니다. 파일당 최대 20MB입니다. 사진은 앱 안에서 미리 보고, PDF는 브라우저의 PDF 뷰어로 열거나 기기에 저장합니다.
- **설정 → JSON 백업 저장**은 예약 코드, 첨부, 지출, 메모, 준비물을 함께 저장합니다. 같은 ID는 더 최근 레코드가 우선인 **병합** 또는 전체 데이터를 교체하는 **덮어쓰기**를 선택할 수 있습니다. 지도는 지도 탭에서 다시 내려받습니다.
- **가계부 CSV**는 앱이 내보낸 열 형식으로 병합할 수 있습니다. 새 항목의 필수 열은 `date,title,category,currency,amount,paymentStatus,refundPolicy`입니다. `rate`는 EUR 환율 입력이 있을 때 포함하고, `paymentMethod`는 `card` 또는 `cash`이며 비어 있으면 카드로 봅니다. 초기 확정 EUR 지출은 환율을 지정하기 전까지 EUR 합계에만 포함됩니다.
- **가계부의 결제수단**은 지출마다 카드/현금 중 하나를 고르고(기본 카드), 합계 카드에서 전체·카드·현금을 나눠 보여 주며, 지출 내역은 전체·카드·현금으로 걸러 봅니다.
- 예약 코드만 넣으려면 [private-data.example.json](private-data.example.json)을 복사해 `private-data.json`을 만든 뒤 설정에서 병합합니다. 일정 ID는 [src/trip.ts](src/trip.ts)를 참조합니다.
- **비상용 HTML 저장**은 현재 일정과 예약 정보, 긴급 연락처를 네트워크 연결이 없는 파일 하나로 만듭니다. 터미널에서도 `npm run build:emergency`로 초기 일정 HTML을, `npm run build:emergency -- private-data.json` 또는 전체 백업 경로로 예약 정보가 포함된 HTML을 만들 수 있습니다. 기본 출력은 Git에서 제외된 `local-output/`입니다.

비상 연락처 출처는 [EU 집행위원회 112 안내](https://digital-strategy.ec.europa.eu/en/policies/112)와 [대한민국 외교부 영사안전콜센터 안내](https://www.mofa.go.kr/ph-ko/brd/m_27094/view.do?seq=1346410)입니다.

## 지도

로마, 피렌체, 밀라노, 헬싱키, 로바니에미의 중심부와 주변 주요 공항을 포함한 지도입니다. 지도에 표시된 선은 하루 일정의 장소를 연결합니다. 일정 카드의 Google 지도 링크를 열면 해당 장소를 검색합니다. 일정 상세에서 제목, 시간, 안내, 장소 링크와 좌표를 수정할 수 있습니다.

지도 출처와 라이선스는 [public/maps/NOTICE.txt](public/maps/NOTICE.txt)에 있습니다. 지도 파일은 도시마다 받습니다. 지도 스타일과 지명 글꼴은 앱과 함께 저장됩니다.

타일을 갱신할 때 [공식 PMTiles CLI](https://github.com/protomaps/go-pmtiles/releases)를 PATH에 두고 같은 빌드 날짜로 도시별 파일을 추출합니다.

```powershell
npm run maps:extract -- pmtiles 20261130 --dry-run
npm run maps:extract -- pmtiles 20261130
```

`--city=helsinki`처럼 도시 ID로 제한할 수 있습니다. Bbox와 중심은 `src/map-cities.json`에 있습니다. 다른 날짜의 타일을 배포할 때 `src/map-storage.ts`의 빌드 날짜도 갱신합니다. `VITE_MAPS_URL`로 별도 호스트를 사용할 수 있으며, 해당 호스트는 CORS를 허용해야 합니다.

## GitHub Pages로 배포하는 경우

저장소를 GitHub에 올리기로 했다면 **Settings → Pages → Source → GitHub Actions**를 선택한 뒤 **Actions → Deploy travel app to GitHub Pages → Run workflow**를 실행합니다. 하위 경로에서도 동작하도록 상대 경로와 해시 라우팅을 사용합니다. Pages에는 `dist/`의 앱과 지도 파일만 배포됩니다. [GitHub Pages 워크플로 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## 검증

Microsoft Edge가 설치된 PC에서 `npm run build` 후 `npm test`를 실행합니다. Playwright는 390×844 모바일 뷰포트의 날짜 이동, 서비스 워커 설치, 오프라인 지출·준비물·일정 수정, PDF·이미지 첨부, 백업 복원, 지도·지명 렌더링과 DB 마이그레이션을 확인합니다.
