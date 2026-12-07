(() => {
  const products = [
    { name: '캔들', category: 'SCENT', price: 16000, image: 'goods-candle-feature.png', tagline: '스테이의 온기를 담은 향을 일상에도 더합니다.', description: '머무는 순간의 감각을 오래 간직할 수 있도록' },
    { name: '다이어리', category: 'PAPER', price: 10000, image: 'goods-diary.png', tagline: '머무는 동안의 생각과 장면을 기록해보세요.', description: '공간의 이벤트부터, 일상의 나날까지' },
    { name: '머그컵 · 코스터', category: 'LIVING', price: 20000, image: 'goods-cup-coaster.png', tagline: '아침의 시작을 위한 부드러운 테이블 오브제.', description: '하루의 시작과 잠시 쉬어가는 순간까지' },
    { name: '에코백', category: 'FABRIC', price: 18000, image: 'goods-ecobag.png', tagline: '좋아하는 장소의 감각을 가볍게 들고 다니세요.', description: '군더더기 없이, 어디서나 편안하게 사용할 수 있도록' },
    { name: '엽서 세트', category: 'PAPER', price: 6000, image: 'goods-postcard-new.png', tagline: '여행의 풍경을 오래 간직하는 작은 기록.', description: '공간에서 발견한 장면이 나의 장면으로 남을 수 있게' },
    { name: '키링', category: 'ACCESSORY', price: 8000, image: 'goods-keyring.png', tagline: '곳의 감각을 매일의 여정에 함께해보세요.', description: '머물렀던 순간을 간직하면서 떠올릴 수 있도록' }
  ];
  const keywords = [
    { name: '천천히', title: '조금 느려도 괜찮은 하루', desc: '빠르게 흐르는 일상에서 잠시 벗어나, 오래 머물수록 좋은 공간을 소개합니다.', feature: '머무는 속도를 늦추고, 나에게 집중하는 시간. 오래 머물수록 편안해지는 공간을 만나보세요.' },
    { name: '너머', title: '익숙한 풍경 너머의 쉼', desc: '낯선 길 끝에서 새로운 풍경을 만나고, 온전한 나만의 시간을 발견해 보세요.', feature: '바다와 하늘이 맞닿은 풍경 속에서 새로운 감각의 하루를 경험합니다.' },
    { name: '여백', title: '비움이 주는 온전한 휴식', desc: '비워진 공간이 주는 여유. 그 안에서 찾는 나만의 속도.', feature: '군더더기 없는 공간 속, 마음이 한결 가벼워지는 순간. 단순한 비움이 아니라 더 깊은 휴식을 위한 시작입니다.' },
    { name: '사이', title: '자연과 공간 사이', desc: '나무와 빛, 건축이 조용히 이어지는 곳에서 특별한 하루를 경험합니다.', feature: '사람과 사람, 도시와 자연 사이, 함께하는 시간이 더 오래 남는 곳.' },
    { name: '발견', title: '작은 발견이 있는 여행', desc: '천천히 걷다 보면 만나는 소소한 기쁨으로 오늘의 여행에 새로운 장면을 더해보세요.', feature: '아직 몰랐던 풍경과 마주하며 나만의 새로운 장면을 발견해 보세요.' }
  ];
  const stays = [
    { name: '숲이 품은 집, 숲을 품은 집', place: '전북 · 전주', description: '숲과 한옥의 고요함 속에서, 오래 머물고 싶은 하루를 만나보세요.', price: '1박 650,000원 ~' },
    { name: '바다와 이어지는 프라이빗 풀', place: '부산 · 기장', description: '바다와 맞닿은 프라이빗 풀에서 온전한 쉼을 누려보세요.', price: '1박 320,000원 ~' },
    { name: '절제된 구조와 차분함', place: '경남 · 거창', description: '절제된 구조와 차분한 분위기가 편안한 머무름을 만듭니다.', price: '1박 350,000원 ~' },
    { name: '곡선의 질감과 흐름', place: '경북 · 경주', description: '부드러운 곡선과 빛의 흐름이 어우러지는 공간입니다.', price: '1박 280,000원 ~' },
    { name: '햇살이 머무는 오아시스', place: '제주도', description: '햇살과 물결이 만나는 제주에서 느긋한 하루를 보내세요.', price: '1박 490,000원 ~' },
    { name: '자연이 풍경화가 되는 창', place: '강원 · 홍천', description: '창 너머 풍경을 바라보며 느리게 쉬어가는 시간.', price: '1박 432,000원 ~' }
  ];
  const promotions = [
    { image: 'promotion-1.png', date: '10.12 — 11.30', headline: 'UP TO', benefit: '20% OFF', position: '50% 50%', alt: '프로모션 이미지 1' },
    { image: 'promotion-2.jpeg', date: '', headline: 'NEW STAYS', benefit: 'THIS MONTH', position: '50% 50%', alt: '프로모션 이미지 2' },
    { image: 'promotion-3.jpeg', date: '', headline: 'SENSORY INTERIORS', benefit: 'DESIGN-INSPIRATION STAY', position: '50% 50%', alt: '프로모션 이미지 3' },
    { image: 'promotion-4.jpeg', date: '', headline: 'TRADITIONAL HANOK', benefit: 'AN EXCLUSIVE STAY', position: '50% 50%', alt: '프로모션 이미지 4' },
    { image: 'promotion-5.jpeg', date: '', headline: 'PRIVATE RESORT', benefit: 'A QUIET STAY', position: '50% 50%', alt: '프로모션 이미지 5' }
  ];
  window.GOT_SEARCH_DATA = { products, keywords, stays, promotions };
})();
