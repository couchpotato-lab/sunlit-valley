(() => {
  const DATA = window.SUNLIT_DATA;
  const ITEMS = DATA.items;
  const MACHINES = DATA.machines;
  const RECIPES = DATA.recipes;
  const CRAFTING = DATA.crafting || [];
  const EXTRA_NAMES = DATA.extraNames || {};
  const TAG_NAMES = DATA.tagNames || {};
  const ICON_MAP = DATA.iconMap || {};

  // Build unified searchable item list (sellable ITEMS + all crafting/cooking materials & containers)
  const ALL_ITEM_IDS = (() => {
    const ids = new Set([...Object.keys(ITEMS), ...Object.keys(EXTRA_NAMES)]);
    CRAFTING.forEach((c) => {
      if (c.output && !c.output.startsWith("#")) ids.add(c.output);
      if (c.container && !c.container.startsWith("#")) ids.add(c.container);
      (c.grid || []).forEach((x) => { if (x && !x.startsWith("#")) ids.add(x); });
      (c.ingredients || []).forEach((x) => { if (x && !x.startsWith("#")) ids.add(x); });
    });
    return [...ids];
  })();

  const ANIMALS = [
    { id: "cow", name: "소 (Cow)", product: "society:milk", altProduct: "society:large_milk", machine: "society:cheese_press", source: "동물 상점/자연 스폰" },
    { id: "buffalo", name: "물소/버팔로 (Buffalo)", product: "society:buffalo_milk", altProduct: "society:large_buffalo_milk", machine: "society:cheese_press", source: "동물 번식/특수 스폰" },
    { id: "goat", name: "염소 (Goat)", product: "society:goat_milk", altProduct: "society:large_goat_milk", machine: "society:cheese_press", source: "산악/동물 상점" },
    { id: "sheep", name: "양 (Sheep)", product: "society:sheep_milk", altProduct: "society:fine_wool", machine: "society:loom", source: "초원 스폰" },
    { id: "pig", name: "돼지 (Pig)", product: "society:truffle", altProduct: null, machine: "society:oil_maker", source: "농장 스폰 (트러플 채집)" },
    { id: "chicken", name: "닭 (Chicken)", product: "minecraft:egg", altProduct: "society:large_egg", machine: "society:mayonnaise_machine", source: "초원/동물 상점" },
    { id: "duck", name: "오리 (Duck)", product: "society:duck_egg", altProduct: "society:large_duck_egg", machine: "society:mayonnaise_machine", source: "강가 스폰" },
    { id: "goose", name: "거위 (Goose)", product: "society:goose_egg", altProduct: "society:large_goose_egg", machine: "society:mayonnaise_machine", source: "강가/호수 스폰" },
    { id: "turkey", name: "칠면조 (Turkey)", product: "autumnity:turkey_egg", altProduct: "society:large_turkey_egg", machine: "society:mayonnaise_machine", source: "가을 바이옴" },
    { id: "rabbit", name: "토끼 (Rabbit)", product: "minecraft:rabbit_foot", altProduct: "society:fine_wool", machine: "society:loom", source: "숲/초원" },
  ];

  const GEAR_SLOTS = [
    { id: "pickaxe", name: "곡괭이", tiers: ["돌/구리", "철", "다이아몬드", "네더라이트/이리듐"] },
    { id: "axe", name: "도끼", tiers: ["돌/구리", "철", "다이아몬드", "네더라이트/이리듐"] },
    { id: "watering", name: "물뿌리개/스프링클러", tiers: ["수동 물뿌리개", "구리/철 스프링클러", "금/다이아 스프링클러", "이리듐/마나 스프링클러"] },
    { id: "rod", name: "낚싯대", tiers: ["기본 낚싯대", "강화 낚싯대", "이리듐/넵튜늄 낚싯대"] },
    { id: "backpack", name: "백팩", tiers: ["기본 가방", "철/금 백팩", "다이아/네더라이트 백팩"] },
    { id: "weapon", name: "전투/스컬캐번", tiers: ["초반 장비", "철/다이아 세트", "스컬 캐번/엔드 세팅"] },
  ];

  const SOURCE_GUIDES = [
    {
      title: "광물 & 광석 (Mining)",
      items: [
        "구리 / 철 / 석탄 / 아연: 오버월드 일반 광산 (Y=0 ~ 64)",
        "금 / 레드스톤 / 청금석 / 다이아몬드: 오버월드 심층부 (Y=-58 ~ 0)",
        "비스무트 / 납 / 은 / 스파크스톤: 스컬 캐번(Skull Cavern) 전용 광석",
        "네더 석영 / 네더라이트 파편: 네더 차원 채광",
      ],
    },
    {
      title: "지오드 & 정제 광물 (Geodes)",
      items: [
        "일반 지오드: 오버월드 광산 채광 시 드랍 → 대장장이/파쇄",
        "얼음 지오드: 설산/한대 지하 및 깊은 층",
        "마그마 지오드: 용암 근처 심층부 / 네더 / 스컬 캐번",
        "정제 광물(Pristine): 지오드/광물 파밍 + 수정 제조기(Crystalarium) 복사 최고 효율",
      ],
    },
    {
      title: "씨앗 & 묘목 (Seeds & Trees)",
      items: [
        "계절 작물 씨앗: 마을 마켓(레온)에서 현재 계절에 맞게 구매",
        "과일 나무 묘목: 목수(에이스) 또는 번들/퀘스트 보상",
        "고대 과일 씨앗: 유물/지오드/희귀 드랍 → 씨앗 생성기(Seed Maker)로 증식",
        "온실(Greenhouse): 번들 완료 시 계절 무관 전계절 재배 가능",
      ],
    },
    {
      title: "가축 & 낚시 (Animals & Fishing)",
      items: [
        "가축 관리: 매일 쓰다듬기 + 먹이 공급 → 호감도 상승 시 큰 우유/큰 알 생산",
        "돼지 트러플: 호감도 4하트 이상 시 야외에서 일정 확률로 채집",
        "어란(Roe): 양어장(Fish Pond)에 물고기 배치 → 절임통으로 15배 숙성",
        "넵투늄/희귀 어종: 보물 상자/특수 미끼 + 낚시 스킬 트리 연계",
      ],
    },
  ];

  const CRAFT_TYPE_KO = {
    shaped: "3x3 조합대",
    shapeless: "조합대 (자유배치)",
    smelting: "화로 굽기",
    blasting: "용광로 제련",
    "farmersdelight:cooking": "요리 냄비 (Cooking Pot)",
    "farmersdelight:cutting": "도마 (칼/도구)",
    "bakery:stove": "베이커리 스토브 (오븐)",
    "farm_and_charm:stove": "스토브 (오븐)",
    "farm_and_charm:pot_cooking": "냄비 요리",
    "farm_and_charm:roaster": "로스터 (Roaster)",
    "candlelight:pot_cooking": "냄비 요리 (Candlelight)",
    "candlelight:pan_cooking": "프라이팬 요리 (Candlelight)",
    "vinery:wine_fermentation": "와인 숙성통 (Vinery)",
    "vinery:apple_press": "사과 압착기 (Vinery)",
    "meadow:cooking": "냄비 요리 (Meadow)",
    "meadow:cheese": "치즈 숙성 (Meadow)",
    "meadow:woodcutting": "목공 (Meadow)",
    "brewery:brewing": "양조통 (Brewery)",
    "herbalbrews:kettle_brewing": "차 주전자 (HerbalBrews)",
    "herbalbrews:cauldron_brewing": "가마솥 차 (HerbalBrews)",
    "beachparty:tiki_bar_mixing": "티키 바 믹싱",
    "beachparty:mini_fridge_mixing": "미니 냉장고",
    "farm_and_charm:mincer": "그라인더 / 민서",
    "farm_and_charm:crafting_bowl": "믹싱볼 (반죽 그릇)",
    "farm_and_charm:drying": "건조 / 사일로 (F&C)",
    "vintagedelight:fermenting": "발효통 (Vintage)",
    "minecraft:smelting": "화로 굽기",
    "minecraft:blasting": "용광로 제련",
    "minecraft:smoking": "훈연기 요리",
    "minecraft:campfire_cooking": "모닥불 요리",
    "refurbished_furniture:oven_baking": "오븐 굽기",
    "refurbished_furniture:frying_pan_cooking": "프라이팬 요리",
    "refurbished_furniture:toaster_heating": "토스터",
    "refurbished_furniture:cutting_board_combining": "도마 조합",
    "bakery:baking_station": "제빵 작업대 (Bakery)",
    "bakery:pot_cooking": "베이커리 냄비",
    "create:mixing": "Create 믹서",
    "create:milling": "Create 맷돌",
    "create:crushing": "Create 분쇄 휠",
    "create:pressing": "Create 프레스",
    "create:compacting": "Create 압축기",
  };

  const MACHINE_KO = {
    "society:loom": "베틀 (Loom)",
    "society:cheese_press": "치즈 프레스",
    "society:wine_keg": "와인 케그",
    "society:aging_cask": "숙성통 (Aging Cask)",
    "society:ancient_cask": "고대 숙성통 (Ancient)",
    "society:crystalarium": "수정 제조기",
    "society:deluxe_worm_farm": "고급 지렁이 농장",
    "society:fish_smoker": "생선 훈연기",
    "society:bait_maker": "미끼 제조기",
    "society:dehydrator": "탈수기 (Dehydrator)",
    "society:mayonnaise_machine": "마요네즈 머신",
    "society:preserves_jar": "절임통 (Preserves Jar)",
    "society:seed_maker": "씨앗 생성기",
    "society:charging_rod": "충전 막대",
    "society:espresso_machine": "에스프레소 머신",
    "society:tapper": "수액 채취기 (Tapper)",
    "society:recycling_machine": "재활용 기계",
    "society:oil_maker": "오일 메이커",
  };

  const COOKING_STATIONS = [
    { id: "cook_pot", name: "요리 냄비 (FD/F&C)", types: ["farmersdelight:cooking", "farm_and_charm:pot_cooking", "candlelight:pot_cooking", "meadow:cooking", "bakery:pot_cooking"] },
    { id: "stove", name: "스토브 / 오븐", types: ["bakery:stove", "farm_and_charm:stove", "bakery:baking_station", "refurbished_furniture:oven_baking", "refurbished_furniture:toaster_heating"] },
    { id: "grinder", name: "그라인더 / 민서", types: ["farm_and_charm:mincer"] },
    { id: "mixing_bowl", name: "믹싱볼 (반죽 그릇)", types: ["farm_and_charm:crafting_bowl"] },
    { id: "cutting", name: "도마 (칼/도구)", types: ["farmersdelight:cutting", "refurbished_furniture:cutting_board_combining"] },
    { id: "pan_roaster", name: "프라이팬 / 로스터", types: ["candlelight:pan_cooking", "farm_and_charm:roaster", "refurbished_furniture:frying_pan_cooking"] },
    { id: "drying", name: "건조 / 사일로", types: ["farm_and_charm:drying"] },
    { id: "fermenter", name: "발효통 (Vintage)", types: ["vintagedelight:fermenting"] },
    { id: "meadow_cheese", name: "Meadow 치즈통", types: ["meadow:cheese"] },
    { id: "kettle", name: "차 주전자 (Herbal)", types: ["herbalbrews:kettle_brewing", "herbalbrews:cauldron_brewing"] },
    { id: "vinery", name: "Vinery 와인통", types: ["vinery:wine_fermentation", "vinery:apple_press"] },
    { id: "brewery", name: "Brewery 양조통", types: ["brewery:brewing"] },
    { id: "tiki", name: "티키 바 / 냉장고", types: ["beachparty:tiki_bar_mixing", "beachparty:mini_fridge_mixing"] },
    { id: "furnace", name: "화로 / 훈연 / 모닥불", types: ["smelting", "blasting", "minecraft:smelting", "minecraft:blasting", "minecraft:smoking", "minecraft:campfire_cooking"] },
    { id: "create_cook", name: "Create 믹서 / 맷돌", types: ["create:mixing", "create:milling", "create:crushing", "create:pressing", "create:compacting"] },
  ];

  const CORE_MACHINES = [
    "society:mayonnaise_machine",
    "society:cheese_press",
    "society:dehydrator",
    "society:preserves_jar",
    "society:fish_smoker",
    "society:wine_keg",
    "society:aging_cask",
    "society:ancient_cask",
    "society:oil_maker",
    "society:loom",
    "society:espresso_machine",
    "society:tapper",
    "society:seed_maker",
    "society:crystalarium",
  ];

  const SEASON_KO = {
    spring: "봄",
    summer: "여름",
    autumn: "가을",
    winter: "겨울",
    all: "온실(전계절)",
  };

  const GROUP_KO = {
    crop: "작물", fruit: "과일", animal: "축산물", artisan: "장인가공",
    wine: "와인", brew: "양조/맥주", aged: "숙성(x4)", doubleAged: "이중숙성(x16)",
    preserve: "절임", dehydrated: "건조", mushroom: "버섯", fish: "생선",
    smokedFish: "훈제생선", roe: "어란", agedRoe: "숙성어란", ore: "광석",
    gem: "보석", geode: "지오드", frozenGeode: "얼음지오드", magmaGeode: "마그마지오드",
    pristine: "정제광물", miscGeologist: "지질기타", artifact: "유물", relic: "성물",
    cocktail: "칵테일", herbalBrew: "허브차", log: "목재", miscAdventurer: "모험전리품",
    plort: "슬라임플로트", slimeHeart: "슬라임하트",
  };

  const SKILL_TREES = [
    {
      id: "farming",
      title: "농사 (Farming)",
      desc: "작물·장인 가공·숙성 수익의 핵심 트리",
      skills: [
        { id: "f_tiller", name: "농부 (Tiller)", desc: "농작물 판매가 +15%" },
        { id: "f_artisan", name: "장인 (Artisan)", desc: "장인 가공품 판매가 상승" },
        { id: "f_rancher", name: "목장주 (Rancher)", desc: "치즈/마요네즈 등 20% 확률 2배 생산" },
        { id: "f_aged_prize", name: "숙성 보상 (Aged Prize)", desc: "숙성 가공 효율/보상 강화" },
        { id: "f_ancient", name: "고대 숙성 (Ancient Aging)", desc: "고대 숙성통(이중 숙성 16배) 해금" },
        { id: "f_tycoon", name: "장인의 거물 (Artful Tycoon)", desc: "장인 생산품 수익 극대화" },
        { id: "f_blessing", name: "농부의 축복 (Farmer's Blessing)", desc: "고대 여신상 축복 해금" },
      ],
    },
    {
      id: "husbandry",
      title: "축산 (Husbandry)",
      desc: "가축 호감도, 우유/달걀/트러플 생산량 강화",
      skills: [
        { id: "h_whisperer", name: "동물 속삭임 (Animal Whisperer)", desc: "가축 호감도 및 품질 관리 유리" },
        { id: "h_shepherd", name: "양치기 (Shepherd)", desc: "양/포유류 축산물 효율 강화" },
        { id: "h_coop", name: "닭장 장인 (Coopmaster)", desc: "가금류 알 생산 효율 강화" },
        { id: "h_truffle", name: "삼중 송로 (Triple Truffle)", desc: "트러플 수확량 증가" },
        { id: "h_clockwork", name: "기계 이식 (Clockwork)", desc: "가축 기분 +64 보너스" },
      ],
    },
    {
      id: "fishing",
      title: "낚시 (Fishing)",
      desc: "물고기·어란·훈제 수익과 보물 상자 강화",
      skills: [
        { id: "fi_fly", name: "플라이 낚시 (Fly Fisher)", desc: "기본 낚시 효율 강화" },
        { id: "fi_caviar", name: "캐비어 수집가 (Caviar Catcher)", desc: "어란(Roe) 수급 및 절임통 연계" },
        { id: "fi_school", name: "떼 낚시 (School Fisher)", desc: "다중 어획 확률 증가" },
        { id: "fi_mitosis", name: "어란 분열 (Mitosis)", desc: "양어장/어란 생산량 극대화" },
        { id: "fi_prismatic", name: "무지개빛 낚시 (Prismatic Bounty)", desc: "희귀 보물 및 고가 어획 강화" },
      ],
    },
    {
      id: "mining",
      title: "채광 (Mining)",
      desc: "광석·보석·지오드 판매가 및 행운 강화",
      skills: [
        { id: "m_gem_seller", name: "보석 상인 (Gem Seller)", desc: "광물/보석 판매가 +25%" },
        { id: "m_excavator", name: "발굴가 (Excavator)", desc: "지오드 발견 확률 증가" },
        { id: "m_mineralogist", name: "광물학자 (Mineralogist)", desc: "보석/정제 광물 수급 강화" },
        { id: "m_gold_rush", name: "골드 러시 (Gold Rush)", desc: "광맥/코인 보너스" },
        { id: "m_gem_tycoon", name: "보석 거물 (Gem Tycoon)", desc: "고급 광물 수익 극대화" },
      ],
    },
    {
      id: "adventuring",
      title: "탐험 (Adventuring)",
      desc: "스컬 캐번·전투·유물/성물 파밍 강화",
      skills: [
        { id: "a_quick", name: "빠른 발 (Quick Feet)", desc: "이동/회피 생존력 강화" },
        { id: "a_artifact", name: "고고학자 (Artifact Hunter)", desc: "유물(Artifact) 드랍 증가" },
        { id: "a_relic", name: "유물 사냥꾼 (Relic Hunter)", desc: "성물(Relic) 파밍 강화" },
        { id: "a_looting", name: "약탈의 거물 (Looting Tycoon)", desc: "전리품/드랍 수량 증가" },
        { id: "a_dragon", name: "드래곤 슬레이어 (Dragonslayer)", desc: "드래곤투스 도끼 등 엔드 장비 해금" },
      ],
    },
  ];

  const ROADMAP_STAGES = [
    {
      id: "stage1",
      title: "1단계: 초반 정착 & 첫 자금",
      desc: "배송 상자와 기본 농사·채광으로 초기 자본과 스킬 포인트를 확보하는 단계",
      items: [
        { id: "s1_bin", text: "배송 상자(Shipping Bin) 설치 및 오전 6시 정산 확인" },
        { id: "s1_crops", text: "레온 마켓에서 계절 작물/야생 베리 구매 및 재배" },
        { id: "s1_dehydrator", text: "탈수기(Dehydrator) 또는 마요네즈/치즈 프레스 1호기 제작" },
        { id: "s1_mine", text: "초반 광산(구리·철·석탄·지오드) 채광으로 업그레이드 자금 확보" },
      ],
    },
    {
      id: "stage2",
      title: "2단계: 장인 가공 & 번들 해금",
      desc: "원물 판매를 멈추고 고부가가치 장인 기계와 번들 보상을 노리는 핵심 성장 구간",
      items: [
        { id: "s2_jar", text: "절임통(Preserves Jar) 다수 배치 (과일 15배+64 / 어란 15배)" },
        { id: "s2_smoker", text: "생선 훈연기(Fish Smoker)로 고가 어종 4배 가공" },
        { id: "s2_keg", text: "와인 케그(Wine Keg) 제작 및 고가 과일 와인 생산 시작" },
        { id: "s2_bundles", text: "번들(Pantry/Crafts Room/Vault) 진행으로 온실·보상 해금" },
      ],
    },
    {
      id: "stage3",
      title: "3단계: 고수익 스케일업",
      desc: "고가 작물과 숙성 시스템, 스컬 캐번으로 수익을 폭발시키는 단계",
      items: [
        { id: "s3_ancient", text: "고대 과일(Ancient Fruit) / 스타프루트(Starfruit) 씨앗 확보 및 온실 재배" },
        { id: "s3_aging", text: "숙성통(Aging Cask) 라인 구축 (와인/맥주 4배 숙성)" },
        { id: "s3_crystal", text: "수정 제조기(Crystalarium)로 정제 광물/보석 복사" },
        { id: "s3_skull", text: "스컬 캐번(Skull Cavern) 진입 및 고가 광물/유물 파밍" },
      ],
    },
    {
      id: "stage4",
      title: "4단계: 자동화 & 엔드게임",
      desc: "Create 모드와 Artisan Hopper로 완전 자동화하고 이중 숙성으로 정점을 찍는 단계",
      items: [
        { id: "s4_hopper", text: "Artisan Hopper + Create 벨트/호퍼로 수확-가공-배송 자동화" },
        { id: "s4_double", text: "고대 숙성통(Ancient Cask) 해금 및 이중 숙성(원물 와인의 16배)" },
        { id: "s4_clock", text: "황금/이리듐/마나 시계 및 업그레이드 부품 장착" },
        { id: "s4_shared", text: "(멀티) 스마트 배송 상자 + White Card로 공유 계좌 연동" },
      ],
    },
  ];

  const machineMap = Object.fromEntries(MACHINES.map((m) => [m.id, m]));

  const defaultProfileState = () => ({
    season: "spring",
    ownedMachines: { "society:dehydrator": 1, "society:mayonnaise_machine": 1, "society:cheese_press": 1 },
    ownedCooking: { cook_pot: 1, stove: 1, cutting: 1, furnace: 1 },
    multipliers: { crop: 1, wood: 1, gem: 1, meat: 1 },
    doubleQuality: false,
    inventory: {},
    growingCrops: {},
    animals: {},
    gear: { pickaxe: 0, axe: 0, watering: 0, rod: 0, backpack: 0, weapon: 0 },
    roadmapDone: {},
    skillsDone: {},
  });

  let activeProfile = localStorage.getItem("sunlit_active_profile") || "single";
  let profiles = JSON.parse(localStorage.getItem("sunlit_profiles") || "null") || {
    single: defaultProfileState(),
    server: defaultProfileState(),
  };

  const state = () => {
    const p = profiles[activeProfile];
    if (Array.isArray(p.ownedMachines)) {
      const obj = {};
      p.ownedMachines.forEach((id) => { obj[id] = 1; });
      p.ownedMachines = obj;
    }
    if (Array.isArray(p.ownedCooking)) {
      const obj = {};
      p.ownedCooking.forEach((id) => { obj[id] = 1; });
      p.ownedCooking = obj;
    }
    return p;
  };
  const getMachineCount = (id) => (state().ownedMachines && state().ownedMachines[id]) || 0;
  const getCookingCount = (id) => (state().ownedCooking && state().ownedCooking[id]) || 0;
  const saveState = () => {
    localStorage.setItem("sunlit_active_profile", activeProfile);
    localStorage.setItem("sunlit_profiles", JSON.stringify(profiles));
  };

  const itemName = (id) => {
    if (!id) return "";
    if (id.startsWith("#")) {
      if (TAG_NAMES[id]) return TAG_NAMES[id];
      return `[태그] ${id.slice(1).split(":").pop().replace(/_/g, " ")}`;
    }
    const it = ITEMS[id] || EXTRA_NAMES[id];
    if (!it) return id.split(":").pop().replace(/_/g, " ");
    return it.nameKo || it.nameEn || id;
  };

  const GLYPH_COLORS = {
    crop: "#3f6e4b", fruit: "#a84b3e", animal: "#8c6d46", artisan: "#7a5832",
    wine: "#6f3658", brew: "#8c5e24", aged: "#5c4028", doubleAged: "#4a2c40",
    preserve: "#94433a", dehydrated: "#7d6442", fish: "#35647a", smokedFish: "#59483b",
    roe: "#a86232", agedRoe: "#87431d", ore: "#4c5661", gem: "#2f6e6d",
    geode: "#5e5750", pristine: "#3d6b80", artifact: "#6b5a3e", relic: "#78532a",
  };

  const TAG_ICON_MAP = {
    "#minecraft:planks": "icons/minecraft__oak_planks.png",
    "#minecraft:wooden_slabs": "icons/minecraft__oak_slab.png",
    "#minecraft:logs": "icons/minecraft__oak_log.png",
    "#society:raw_logs": "icons/minecraft__oak_log.png",
    "#minecraft:wool": "icons/minecraft__white_wool.png",
    "#minecraft:fishes": "icons/minecraft__cod.png",
    "#forge:ingots/iron": "icons/minecraft__iron_ingot.png",
    "#forge:ingots/gold": "icons/minecraft__gold_ingot.png",
    "#forge:ingots/copper": "icons/minecraft__copper_ingot.png",
    "#forge:ingots/zinc": "icons/create__zinc_ingot.png",
    "#forge:ingots/brass": "icons/create__brass_ingot.png",
    "#forge:plates/iron": "icons/create__iron_sheet.png",
    "#forge:plates/copper": "icons/create__copper_sheet.png",
    "#forge:plates/brass": "icons/create__brass_sheet.png",
    "#forge:plates/gold": "icons/create__golden_sheet.png",
    "#forge:eggs": "icons/minecraft__egg.png",
    "#forge:milk": "icons/society__milk.png",
    "#society:large_milk": "icons/society__large_milk.png",
    "#society:small_milk": "icons/society__milk.png",
    "#society:mineral": "icons/society__earth_crystal.png",
    "#classicpipes:pipes/networked": "icons/classicpipes__copper_pipe.png",
  };

  const getIconSrc = (id) => {
    if (!id) return null;
    return ICON_MAP[id] || TAG_ICON_MAP[id] || null;
  };

  const itemIconHtml = (id) => {
    if (!id) return "";
    const src = getIconSrc(id);
    if (src) {
      return `<img src="${src}" class="item-icon" alt="" loading="lazy" onerror="this.style.display='none'" />`;
    }
    const it = ITEMS[id];
    const color = (it && GLYPH_COLORS[it.group]) || "#4c5c50";
    const label = itemName(id).replace(/^\[태그\]\s*/, "").charAt(0) || "?";
    return `<span class="item-glyph" style="background:${color}">${label}</span>`;
  };

  const itemWithIcon = (id, clickable = true) => {
    const cls = clickable && !id.startsWith("#") ? `class="clickable" data-inspect="${id}"` : "";
    return `<span class="item-with-icon">${itemIconHtml(id)}<span ${cls}>${itemName(id)}</span></span>`;
  };

  const itemSubName = (id) => {
    const it = ITEMS[id] || EXTRA_NAMES[id];
    if (!it) return id;
    return it.nameKo && it.nameEn ? it.nameEn : id;
  };

  const getItemSource = (id) => {
    const it = ITEMS[id];
    if (!it) return "제작 또는 상점/탐험 획득";
    if (it.group === "ore") return id.includes("bismuth") || id.includes("lead") || id.includes("silver") || id.includes("sparkstone") ? "스컬 캐번 채광" : id.includes("nether") || id.includes("quartz") ? "네더 차원 채광" : "오버월드 광산 채광";
    if (it.group === "geode") return "일반 지오드 파쇄";
    if (it.group === "frozenGeode") return "얼음 지오드 파쇄";
    if (it.group === "magmaGeode") return "마그마 지오드 파쇄";
    if (it.group === "pristine") return "지오드/광산 희귀 드랍 → 수정 제조기 복사";
    if (it.group === "crop" || it.group === "fruit") return `레온 마켓/목공소 (${(it.seasons || []).map((s) => SEASON_KO[s]).join(", ") || "전계절/특수"})`;
    if (it.group === "animal") return "가축 사육 (쓰다듬기 + 먹이)";
    if (it.group === "fish") return "낚시 (물가/바다/네더/스컬 캐번)";
    if (it.group === "artifact" || it.group === "relic") return "지오드/보물상자/스컬 캐번 탐험";
    return "장인 기계 가공 또는 조합 제작";
  };

  const getMultiplier = (cat) => {
    const m = state().multipliers[cat];
    return Number.isFinite(m) && m > 0 ? m : 1;
  };

  const sellPrice = (id, quality = 0) => {
    const it = ITEMS[id];
    if (!it) return 0;
    const base = Math.round(it.value * getMultiplier(it.category));
    if (!quality) return base;
    const dbl = state().doubleQuality && it.category === "crop" && it.group !== "fish";
    if (quality === 1) return Math.round(base * (dbl ? 1.5 : 1.25));
    if (quality === 2) return Math.round(base * (dbl ? 2 : 1.5));
    if (quality === 3) return Math.round(base * (dbl ? 3 : 2));
    return base;
  };

  const fmt = (n) => Math.round(n).toLocaleString("ko-KR");

  const formatCoins = (val) => {
    const coins = [
      ["Prismatic", 16777216],
      ["Ancient", 262144],
      ["Neptunium", 32768],
      ["Sun", 4096],
      ["Crown", 512],
      ["Cog", 64],
      ["Sprocket", 16],
      ["Bevel", 8],
      ["Spur", 1],
    ];
    let rem = Math.round(val);
    const parts = [];
    for (const [name, cVal] of coins) {
      if (rem >= cVal) {
        const cnt = Math.floor(rem / cVal);
        rem %= cVal;
        parts.push(`${name} ${cnt}`);
      }
    }
    return parts.join(" · ") || "0 Spur";
  };

  const enrichRecipe = (r) => {
    const m = machineMap[r.machine] || { days: 1, maxInput: 1 };
    const inUnit = sellPrice(r.input);
    const inTotal = inUnit * (r.inputCount || 1);
    const outUnit = sellPrice(r.output);
    const outTotal = outUnit * (r.outputCount || 1);
    const netProfit = outTotal - inTotal;
    const days = m.days || 1;
    const profitPerDay = netProfit / days;
    const roi = inTotal > 0 ? (netProfit / inTotal) * 100 : 0;
    return {
      ...r,
      days,
      inTotal,
      outTotal,
      netProfit,
      profitPerDay,
      roi,
      valid: Boolean(ITEMS[r.output]),
    };
  };

  const ENRICHED_RECIPES = () => RECIPES.map(enrichRecipe).filter((r) => r.valid);

  // Render Sidebar
  function renderSidebar() {
    // Season
    document.querySelectorAll(".season-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.season === state().season);
    });
    document.getElementById("seasonBadge").textContent = SEASON_KO[state().season];

    // Machines (with counts)
    const mGrid = document.getElementById("machineGrid");
    mGrid.innerHTML = CORE_MACHINES.map((mid) => {
      const cnt = getMachineCount(mid);
      return `<div class="station-count-row ${cnt > 0 ? "active" : ""}">
        <span>${MACHINE_KO[mid] || mid}</span>
        <div class="qty-ctrl">
          <button class="btn btn-sm" data-m-delta="-1" data-mid="${mid}">-</button>
          <input type="number" min="0" value="${cnt}" data-m-input="${mid}" />
          <button class="btn btn-sm" data-m-delta="1" data-mid="${mid}">+</button>
        </div>
      </div>`;
    }).join("");

    mGrid.querySelectorAll("[data-m-delta]").forEach((b) => {
      b.addEventListener("click", () => {
        const mid = b.dataset.mid;
        const next = Math.max(0, getMachineCount(mid) + Number(b.dataset.mDelta));
        if (next === 0) delete state().ownedMachines[mid];
        else state().ownedMachines[mid] = next;
        saveState();
        renderAll();
      });
    });
    mGrid.querySelectorAll("[data-m-input]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const mid = inp.dataset.mInput;
        const val = Math.max(0, parseInt(inp.value || "0", 10));
        if (val === 0) delete state().ownedMachines[mid];
        else state().ownedMachines[mid] = val;
        saveState();
        renderAll();
      });
    });

    // Cooking Stations (with counts)
    if (!state().ownedCooking) state().ownedCooking = { cook_pot: 1, stove: 1, cutting: 1, furnace: 1 };
    const cGrid = document.getElementById("cookingGrid");
    cGrid.innerHTML = COOKING_STATIONS.map((st) => {
      const cnt = getCookingCount(st.id);
      return `<div class="station-count-row ${cnt > 0 ? "active" : ""}">
        <span>${st.name}</span>
        <div class="qty-ctrl">
          <button class="btn btn-sm" data-c-delta="-1" data-cid="${st.id}">-</button>
          <input type="number" min="0" value="${cnt}" data-c-input="${st.id}" />
          <button class="btn btn-sm" data-c-delta="1" data-cid="${st.id}">+</button>
        </div>
      </div>`;
    }).join("");
    cGrid.querySelectorAll("[data-c-delta]").forEach((b) => {
      b.addEventListener("click", () => {
        const cid = b.dataset.cid;
        const next = Math.max(0, getCookingCount(cid) + Number(b.dataset.cDelta));
        if (next === 0) delete state().ownedCooking[cid];
        else state().ownedCooking[cid] = next;
        saveState();
        renderAll();
      });
    });
    cGrid.querySelectorAll("[data-c-input]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const cid = inp.dataset.cInput;
        const val = Math.max(0, parseInt(inp.value || "0", 10));
        if (val === 0) delete state().ownedCooking[cid];
        else state().ownedCooking[cid] = val;
        saveState();
        renderAll();
      });
    });

    // Toggle all cooking stations
  document.getElementById("btnToggleAllCooking").addEventListener("click", () => {
    if ((state().ownedCooking || []).length >= COOKING_STATIONS.length) state().ownedCooking = [];
    else state().ownedCooking = COOKING_STATIONS.map((x) => x.id);
    saveState();
    renderAll();
  });

  // Multipliers
    document.getElementById("multCrop").value = state().multipliers.crop;
    document.getElementById("multWood").value = state().multipliers.wood;
    document.getElementById("multGem").value = state().multipliers.gem;
    document.getElementById("multMeat").value = state().multipliers.meat;
    document.getElementById("chkDoubleQuality").checked = state().doubleQuality;

    // Growing Crops
    if (!state().growingCrops) state().growingCrops = {};
    const gcList = document.getElementById("growingCropsList");
    const gcEntries = Object.entries(state().growingCrops).filter(([, q]) => q > 0);
    if (!gcEntries.length) {
      gcList.innerHTML = `<div class="empty-state" style="padding:10px 6px;font-size:11.5px;">키우는 작물을 추가하면 수확·가공 수익을 계산합니다.</div>`;
    } else {
      gcList.innerHTML = gcEntries.map(([id, qty]) => `
        <div class="inv-item">
          <div class="inv-item-info">
            <div class="inv-item-name">${itemWithIcon(id)}</div>
            <div class="inv-item-sub">원물 ${fmt(sellPrice(id))} · ${qty}칸 합계 ${fmt(sellPrice(id) * qty)}</div>
          </div>
          <div class="qty-ctrl">
            <button class="btn btn-sm" data-gc-delta="-1" data-gc="${id}">-</button>
            <input type="number" min="0" value="${qty}" data-gc-input="${id}" />
            <button class="btn btn-sm" data-gc-delta="1" data-gc="${id}">+</button>
            <button class="btn btn-sm" data-gc-delta="10" data-gc="${id}">+10</button>
          </div>
        </div>
      `).join("");
      gcList.querySelectorAll("[data-gc-delta]").forEach((b) => {
        b.addEventListener("click", () => {
          const id = b.dataset.gc;
          const next = Math.max(0, (state().growingCrops[id] || 0) + Number(b.dataset.gcDelta));
          if (next === 0) delete state().growingCrops[id];
          else state().growingCrops[id] = next;
          saveState();
          renderAll();
        });
      });
      gcList.querySelectorAll("[data-gc-input]").forEach((inp) => {
        inp.addEventListener("change", () => {
          const id = inp.dataset.gcInput;
          const val = Math.max(0, parseInt(inp.value || "0", 10));
          if (val === 0) delete state().growingCrops[id];
          else state().growingCrops[id] = val;
          saveState();
          renderAll();
        });
      });
    }

    // Animals
    if (!state().animals) state().animals = {};
    const aList = document.getElementById("animalList");
    aList.innerHTML = ANIMALS.map((an) => {
      const cnt = state().animals[an.id] || 0;
      return `<div class="animal-row">
        <span>${an.name}</span>
        <div class="qty-ctrl">
          <button class="btn btn-sm" data-an-delta="-1" data-an="${an.id}">-</button>
          <span style="min-width:22px;text-align:center;font-weight:700">${cnt}</span>
          <button class="btn btn-sm" data-an-delta="1" data-an="${an.id}">+</button>
        </div>
      </div>`;
    }).join("");
    aList.querySelectorAll("[data-an-delta]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.an;
        const d = Number(b.dataset.anDelta);
        state().animals[id] = Math.max(0, (state().animals[id] || 0) + d);
        saveState();
        renderAll();
      });
    });

    // Gear
    if (!state().gear) state().gear = { pickaxe: 0, axe: 0, watering: 0, rod: 0, backpack: 0, weapon: 0 };
    const gGrid = document.getElementById("gearGrid");
    gGrid.innerHTML = GEAR_SLOTS.map((sl) => {
      const cur = state().gear[sl.id] || 0;
      return `<div class="field">
        <label>${sl.name}</label>
        <select data-gear="${sl.id}" style="background:var(--forest-dark);color:var(--text-on-dark);border-color:var(--forest-border);">
          ${sl.tiers.map((t, idx) => `<option value="${idx}" ${cur === idx ? "selected" : ""}>${t}</option>`).join("")}
        </select>
      </div>`;
    }).join("");
    gGrid.querySelectorAll("[data-gear]").forEach((sel) => {
      sel.addEventListener("change", () => {
        state().gear[sel.dataset.gear] = Number(sel.value);
        saveState();
        renderAll();
      });
    });

    // Inventory
    const invList = document.getElementById("invList");
    const entries = Object.entries(state().inventory).filter(([, q]) => q > 0);
    if (!entries.length) {
      invList.innerHTML = `<div class="empty-state" style="padding:14px 8px;font-size:12px;">보유 재료를 검색해서 추가하면<br/>지금 바로 만들 최고 수익 아이템을 추천해 드립니다!</div>`;
    } else {
      invList.innerHTML = entries.map(([id, qty]) => {
        const val = sellPrice(id) * qty;
        return `<div class="inv-item">
          <div class="inv-item-info">
            <div class="inv-item-name clickable" data-inspect="${id}">${itemName(id)}</div>
            <div class="inv-item-sub">개당 ${fmt(sellPrice(id))} · 합계 ${fmt(val)} 코인</div>
          </div>
          <div class="qty-ctrl">
            <button class="btn btn-sm" data-delta="-1" data-id="${id}">-</button>
            <input type="number" min="0" value="${qty}" data-qty-input="${id}" />
            <button class="btn btn-sm" data-delta="1" data-id="${id}">+</button>
            <button class="btn btn-sm" data-delta="10" data-id="${id}">+10</button>
          </div>
        </div>`;
      }).join("");

      invList.querySelectorAll("[data-delta]").forEach((b) => {
        b.addEventListener("click", () => {
          const id = b.dataset.id;
          const d = Number(b.dataset.delta);
          const next = Math.max(0, (state().inventory[id] || 0) + d);
          if (next === 0) delete state().inventory[id];
          else state().inventory[id] = next;
          saveState();
          renderAll();
        });
      });

      invList.querySelectorAll("[data-qty-input]").forEach((inp) => {
        inp.addEventListener("change", () => {
          const id = inp.dataset.qtyInput;
          const val = Math.max(0, parseInt(inp.value || "0", 10));
          if (val === 0) delete state().inventory[id];
          else state().inventory[id] = val;
          saveState();
          renderAll();
        });
      });
    }
  }

  function renderAdvisor() {
    const inv = state().inventory;
    const owned = new Set(Object.keys(state().ownedMachines || {}).filter((k) => getMachineCount(k) > 0));
    const enriched = ENRICHED_RECIPES();

    let rawTotal = 0;
    for (const [id, qty] of Object.entries(inv)) {
      rawTotal += sellPrice(id) * qty;
    }

    const artisanCraftable = enriched
      .filter((r) => owned.has(r.machine) && (inv[r.input] || 0) >= r.inputCount && r.netProfit > 0)
      .map((r) => {
        const cnt = getMachineCount(r.machine);
        const batches = Math.floor((inv[r.input] || 0) / r.inputCount);
        const totalDays = Math.ceil(batches / cnt) * r.days;
        const totalGain = batches * r.netProfit;
        const dailyThroughput = totalGain / Math.max(1, totalDays);
        return {
          kind: "artisan",
          output: r.output,
          outputCount: r.outputCount || 1,
          stationName: `${MACHINE_KO[r.machine] || r.machine} ×${cnt}대`,
          timeLabel: `${r.days}일/회 (총 ${totalDays}일)`,
          totalDays,
          batches,
          inputLabel: `${itemName(r.input)} (${fmt(r.inTotal)})`,
          outTotal: r.outTotal,
          netProfit: r.netProfit,
          totalGain,
          dailyThroughput,
        };
      });

    const cookTypeCount = {};
    COOKING_STATIONS.forEach((st) => {
      const cnt = getCookingCount(st.id);
      if (cnt > 0) st.types.forEach((t) => { cookTypeCount[t] = Math.max(cookTypeCount[t] || 0, cnt); });
    });

    const STATION_DAYS = {
      "vinery:wine_fermentation": 6,
      "vinery:apple_press": 1,
      "brewery:brewing": 3,
      "vintagedelight:fermenting": 2,
      "farm_and_charm:drying": 1,
      "meadow:cheese": 2,
    };

    const TAG_TO_INV_IDS = {
      "#forge:crops/tomato": ["farmersdelight:tomato", "farm_and_charm:tomato"],
      "#farm_and_charm:tomato": ["farmersdelight:tomato", "farm_and_charm:tomato"],
      "#forge:vegetables/tomato": ["farmersdelight:tomato", "farm_and_charm:tomato"],
      "#forge:crops/onion": ["farm_and_charm:onion", "farmersdelight:onion"],
      "#forge:vegetables/onion": ["farm_and_charm:onion", "farmersdelight:onion"],
      "#forge:crops/cabbage": ["farmersdelight:cabbage"],
      "#forge:crops/rice": ["farmersdelight:rice"],
      "#forge:crops/corn": ["farm_and_charm:corn"],
      "#forge:eggs": ["minecraft:egg", "minecraft:brown_egg", "minecraft:blue_egg", "society:duck_egg", "society:goose_egg"],
      "#forge:milk": ["society:milk", "minecraft:milk_bucket", "society:goat_milk", "society:sheep_milk"],
      "#society:small_milk": ["society:milk", "society:goat_milk", "society:sheep_milk"],
      "#society:large_milk": ["society:large_milk", "society:large_goat_milk", "society:large_sheep_milk"],
      "#forge:sugar": ["minecraft:sugar"],
      "#candlelight:bowls": ["minecraft:bowl"],
      "#forge:cheese": ["meadow:piece_of_cheese", "meadow:piece_of_goat_cheese", "meadow:piece_of_sheep_cheese"],
      "#candlelight:cheeses": ["meadow:piece_of_cheese", "candlelight:mozzarella"],
    };

    const resolveInvQty = (ing) => {
      if (!ing.startsWith("#")) return { id: ing, qty: inv[ing] || 0 };
      const cands = TAG_TO_INV_IDS[ing] || [];
      for (const cid of cands) {
        if ((inv[cid] || 0) > 0) return { id: cid, qty: inv[cid] };
      }
      return { id: cands[0] || ing, qty: 0 };
    };

    const cookCraftable = CRAFTING
      .filter((c) => cookTypeCount[c.type] && ITEMS[c.output] && (c.ingredients || []).length > 0)
      .map((c) => {
        const ings = c.ingredients || [];
        const needCount = {};
        const resolvedNames = [];
        let ingCost = 0;
        for (const ing of ings) {
          const r = resolveInvQty(ing);
          needCount[r.id] = (needCount[r.id] || 0) + 1;
          resolvedNames.push(r.id);
          ingCost += ITEMS[r.id] ? sellPrice(r.id) : 0;
        }
        const entries = Object.entries(needCount);
        if (!entries.length) return null;
        let maxBatches = Infinity;
        for (const [k, cnt] of entries) {
          if (k.startsWith("#")) { maxBatches = 0; break; }
          maxBatches = Math.min(maxBatches, Math.floor((inv[k] || 0) / cnt));
        }
        if (maxBatches <= 0 || !Number.isFinite(maxBatches)) return null;
        const outVal = sellPrice(c.output) * (c.outputCount || 1);
        const gain = outVal - ingCost;
        if (gain <= 0) return null;
        const stCnt = cookTypeCount[c.type];
        const totalGain = maxBatches * gain;
        const perBatchDays = STATION_DAYS[c.type] || 0;
        const isSlow = perBatchDays > 0;
        const totalDays = isSlow ? Math.ceil(maxBatches / stCnt) * perBatchDays : 0.05;
        const dailyThroughput = isSlow ? totalGain / Math.max(1, totalDays) : totalGain;
        return {
          kind: isSlow ? "artisan" : "cooking",
          output: c.output,
          outputCount: c.outputCount || 1,
          stationName: `${CRAFT_TYPE_KO[c.type] || c.type} ×${stCnt}대`,
          timeLabel: isSlow ? `${perBatchDays}일/회 (총 ${totalDays}일)` : `즉시 (~10초/회)`,
          totalDays,
          batches: maxBatches,
          inputLabel: `${resolvedNames.map(itemName).join("+")}${c.container ? ` + [용기:${itemName(c.container)}]` : ""} (${fmt(ingCost)})`,
          outTotal: outVal,
          netProfit: gain,
          totalGain,
          dailyThroughput,
        };
      })
      .filter(Boolean);

    const sortMode = (document.getElementById("advisorSort") || {}).value || "dailyThroughput";
    const craftableNow = [...artisanCraftable, ...cookCraftable].sort((a, b) => {
      if (sortMode === "instantFirst") {
        if (a.totalDays !== b.totalDays) return a.totalDays - b.totalDays;
        return b.totalGain - a.totalGain;
      }
      if (sortMode === "totalGain") return b.totalGain - a.totalGain;
      return b.dailyThroughput - a.dailyThroughput || b.totalGain - a.totalGain;
    });

    const missingMachine = enriched
      .filter((r) => !owned.has(r.machine) && (inv[r.input] || 0) >= r.inputCount && r.netProfit > 0)
      .map((r) => {
        const batches = Math.floor((inv[r.input] || 0) / r.inputCount);
        return { ...r, batches, totalGain: batches * r.netProfit };
      })
      .sort((a, b) => b.totalGain - a.totalGain);

    const bestGain = craftableNow.reduce((acc, r) => Math.max(acc, r.totalGain), 0);

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">보유 재료 그대로 판매 시</div>
        <div class="kpi-value">${fmt(rawTotal)} 코인</div>
        <div class="kpi-sub">${formatCoins(rawTotal)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">가공/요리 가능 최고 순이익</div>
        <div class="kpi-value">+${fmt(bestGain)} 코인</div>
        <div class="kpi-sub">${craftableNow[0] ? `${itemName(craftableNow[0].output)} (${craftableNow[0].batches}회)` : "재료를 추가해 보세요"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">보유 장인 기계</div>
        <div class="kpi-value">${owned.size} 종</div>
        <div class="kpi-sub">${activeProfile === "single" ? "준준밸리" : "창타듀밸리"}</div>
      </div>
    `;

    // Craftable Now Table (Artisan + Cooking unified with time & station count)
    const cWrap = document.getElementById("craftableNowWrap");
    if (!craftableNow.length) {
      cWrap.innerHTML = `<div class="empty-state">현재 보유한 재료와 기계/요리도구로 가공 가능한 수익 레시피가 없습니다.<br/>왼쪽에서 <b>샘플</b>을 눌러보거나 내 재료를 추가해 보세요!</div>`;
    } else {
      cWrap.innerHTML = `<table>
        <thead><tr><th>추천 아이템</th><th>설비 (보유 대수)</th><th>제작 시간</th><th>가능 횟수</th><th>재료 → 결과물</th><th>일일 처리 순이익</th><th>총 추가이익</th></tr></thead>
        <tbody>
          ${craftableNow.slice(0, 18).map((r) => `<tr>
            <td><b>${itemWithIcon(r.output)}</b>${r.outputCount > 1 ? ` ×${r.outputCount}` : ""}</td>
            <td><span class="badge ${r.kind === "cooking" ? "badge-accent" : "badge-blue"}">${r.stationName}</span></td>
            <td style="font-size:12px;">${r.timeLabel}</td>
            <td><b>${r.batches}회</b></td>
            <td style="font-size:12px;">${r.inputLabel} → <span class="coin">${fmt(r.outTotal)}</span></td>
            <td class="profit">+${fmt(r.dailyThroughput)}/일</td>
            <td class="profit">+${fmt(r.totalGain)} 코인</td>
          </tr>`).join("")}
        </tbody>
      </table>`;
    }

    // Cookable Now (Cooking-only view)
    const cookableOnly = cookCraftable.sort((a, b) => b.totalGain - a.totalGain);
    const cookWrap = document.getElementById("cookableNowWrap");
    if (!cookableOnly.length) {
      cookWrap.innerHTML = `<div class="empty-state">현재 보유 재료와 요리 도구로 바로 만들 수 있는 판매 가능 요리가 없습니다.<br/>사이드바에서 요리 도구를 체크하고 재료를 추가해 보세요.</div>`;
    } else {
      cookWrap.innerHTML = `<table>
        <thead><tr><th>추천 요리</th><th>요리 도구</th><th>가능 횟수</th><th>필요 재료</th><th>판매가</th><th>총 순이익 (즉시 제작)</th></tr></thead>
        <tbody>
          ${cookableOnly.slice(0, 12).map((r) => `<tr>
            <td><b>${itemWithIcon(r.output)}</b>${r.outputCount > 1 ? ` ×${r.outputCount}` : ""}</td>
            <td><span class="badge badge-accent">${r.stationName}</span></td>
            <td><b>${r.batches}회</b></td>
            <td style="font-size:12px;">${r.inputLabel}</td>
            <td class="coin">${fmt(r.outTotal)} 코인</td>
            <td class="profit">+${fmt(r.totalGain)} 코인</td>
          </tr>`).join("")}
        </tbody>
      </table>`;
    }

    // Missing Machine Recommendations
    const mWrap = document.getElementById("missingMachineWrap");
    if (!missingMachine.length) {
      mWrap.innerHTML = `<div class="empty-state">보유 재료 기준으로 미보유 기계 추천 항목이 없습니다.</div>`;
    } else {
      mWrap.innerHTML = `<table>
        <thead><tr><th>추천 기계</th><th>가공 결과물</th><th>보유 재료 기준 기대 추가이익</th><th>일당 순이익</th></tr></thead>
        <tbody>
          ${missingMachine.slice(0, 8).map((r) => `<tr>
            <td><span class="badge badge-accent">${MACHINE_KO[r.machine] || r.machine}</span></td>
            <td><b class="clickable" data-inspect="${r.output}">${itemName(r.output)}</b> (${itemName(r.input)} ×${r.inputCount})</td>
            <td class="profit">+${fmt(r.totalGain)} 코인 (${r.batches}회분)</td>
            <td>${fmt(r.profitPerDay)} 코인/일</td>
          </tr>`).join("")}
        </tbody>
      </table>`;
    }

    // Season Crops
    const s = state().season;
    const seasonalItems = Object.values(ITEMS)
      .filter((it) => (it.group === "crop" || it.group === "fruit") && (s === "all" || (it.seasons && it.seasons.includes(s))))
      .map((it) => {
        const bestRec = enriched
          .filter((r) => r.input === it.id && r.netProfit > 0)
          .sort((a, b) => b.outTotal / b.inputCount - a.outTotal / a.inputCount)[0];
        return { it, bestRec };
      })
      .sort((a, b) => sellPrice(b.it.id) - sellPrice(a.it.id))
      .slice(0, 15);

    const sWrap = document.getElementById("seasonCropsWrap");
    sWrap.innerHTML = `<table>
      <thead><tr><th>작물 / 과일</th><th>재배 계절</th><th>원물 판매가</th><th>추천 가공 연계</th></tr></thead>
      <tbody>
        ${seasonalItems.map(({ it, bestRec }) => `<tr>
          <td><b class="clickable" data-inspect="${it.id}">${itemName(it.id)}</b></td>
          <td>${(it.seasons || []).map((x) => `<span class="badge badge-muted">${SEASON_KO[x]}</span>`).join(" ")}</td>
          <td class="coin">${fmt(sellPrice(it.id))} 코인</td>
          <td>${bestRec ? `${MACHINE_KO[bestRec.machine] || bestRec.machine} → <b class="clickable" data-inspect="${bestRec.output}">${itemName(bestRec.output)}</b> (<span class="coin">${fmt(bestRec.outTotal)}</span>)` : `<span style="color:var(--text-muted)">직접 판매/요리</span>`}</td>
        </tr>`).join("")}
      </tbody>
    </table>`;

    // Growing Crops Profit Section
    const gcWrap = document.getElementById("growingCropsWrap");
    const gcListEntries = Object.entries(state().growingCrops || {}).filter(([, q]) => q > 0);
    if (!gcListEntries.length) {
      gcWrap.innerHTML = `<div class="empty-state">왼쪽 사이드바의 <b>재배 중인 작물</b>에 심은 작물과 칸 수를 입력하면 수확 시 최적 가공 루트와 예상 수익을 계산해 드립니다.</div>`;
    } else {
      let totalRawCrop = 0;
      let totalBestCrop = 0;
      const gcRows = gcListEntries.map(([id, qty]) => {
        const unitRaw = sellPrice(id);
        const rawSum = unitRaw * qty;
        totalRawCrop += rawSum;
        const bestOwned = enriched
          .filter((r) => r.input === id && owned.has(r.machine) && r.netProfit > 0)
          .sort((a, b) => (b.outTotal / b.inputCount) - (a.outTotal / a.inputCount))[0];
        const bestAny = enriched
          .filter((r) => r.input === id && r.netProfit > 0)
          .sort((a, b) => (b.outTotal / b.inputCount) - (a.outTotal / a.inputCount))[0];
        const pick = bestOwned || bestAny;
        const bestSum = pick ? Math.round(qty * (pick.outTotal / pick.inputCount)) : rawSum;
        totalBestCrop += bestSum;
        return `<tr>
          <td><b>${itemWithIcon(id)}</b> (${qty}칸)</td>
          <td class="coin">${fmt(rawSum)} 코인</td>
          <td>${pick ? `${MACHINE_KO[pick.machine] || pick.machine}${!owned.has(pick.machine) ? " (미보유)" : ""} → ${itemWithIcon(pick.output)}` : "직접 판매"}</td>
          <td class="profit">${fmt(bestSum)} 코인 ${pick ? `(+${fmt(bestSum - rawSum)})` : ""}</td>
        </tr>`;
      }).join("");
      gcWrap.innerHTML = `<div style="margin-bottom:8px;font-weight:700;color:var(--profit);">수확 원물 합계 ${fmt(totalRawCrop)} 코인 → 가공 시 예상 ${fmt(totalBestCrop)} 코인 (+${fmt(totalBestCrop - totalRawCrop)})</div>
      <table><thead><tr><th>재배 작물</th><th>원물 수확가</th><th>추천 가공 루트</th><th>가공 예상 수익</th></tr></thead><tbody>${gcRows}</tbody></table>`;
    }

    // Animal Profit Section
    const myAnimals = ANIMALS.filter((an) => (state().animals?.[an.id] || 0) > 0);
    const aWrap = document.getElementById("animalProfitWrap");
    if (!myAnimals.length) {
      aWrap.innerHTML = `<div class="empty-state">왼쪽 사이드바에서 <b>보유 동물 마릿수</b>를 입력하면 일일 축산물 수익과 최적 가공 기계를 계산해 드립니다.</div>`;
    } else {
      let totalAnimalDay = 0;
      const rows = myAnimals.map((an) => {
        const cnt = state().animals[an.id];
        const rawP = sellPrice(an.product);
        const rec = enriched.find((r) => r.input === an.product && r.machine === an.machine);
        const bestUnit = rec ? Math.max(rawP, rec.outTotal / rec.inputCount) : rawP;
        const dayEst = Math.round(cnt * bestUnit);
        totalAnimalDay += dayEst;
        return `<tr>
          <td><b>${an.name}</b> (${cnt}마리)</td>
          <td><span class="clickable" data-inspect="${an.product}">${itemName(an.product)}</span> (${fmt(rawP)})</td>
          <td>${rec ? `${MACHINE_KO[an.machine]} → <b class="clickable" data-inspect="${rec.output}">${itemName(rec.output)}</b> (<span class="coin">${fmt(rec.outTotal)}</span>)` : "직접 판매"}</td>
          <td class="profit">약 ${fmt(dayEst)} 코인/일</td>
        </tr>`;
      }).join("");
      aWrap.innerHTML = `<div style="margin-bottom:8px;font-weight:700;color:var(--profit);">보유 가축 기준 일일 예상 수익: 약 ${fmt(totalAnimalDay)} 코인/일</div>
      <table><thead><tr><th>가축</th><th>생산품 (원물가)</th><th>추천 가공 연계</th><th>일일 예상 수익</th></tr></thead><tbody>${rows}</tbody></table>`;
    }

    // Mining & Crystalarium Section
    const crystalBest = Object.values(ITEMS)
      .filter((it) => it.group === "pristine" || it.group === "gem")
      .sort((a, b) => sellPrice(b.id) - sellPrice(a.id))
      .slice(0, 8);
    const pickTier = state().gear?.pickaxe || 0;
    const mineMsg = pickTier <= 1
      ? "현재 곡괭이 단계에서는 <b>오버월드 광산(구리·철·아연·금·일반 지오드)</b> 파밍 후 철/다이아몬드 곡괭이 업그레이드를 우선 추천합니다."
      : "다이아몬드 이상 곡괭이 보유 중! <b>스컬 캐번(비스무트·은·스파크스톤)</b> 및 <b>수정 제조기(Crystalarium)</b> 보석 복사를 노려보세요.";
    document.getElementById("miningProfitWrap").innerHTML = `
      <div style="margin-bottom:10px;font-size:13px;">${mineMsg}</div>
      <table>
        <thead><tr><th>고가 보석 / 정제 광물 (수정 제조기 5일 복사)</th><th>분류</th><th>개당 판매가</th><th>일당 기대치</th></tr></thead>
        <tbody>
          ${crystalBest.map((it) => {
            const p = sellPrice(it.id);
            return `<tr>
              <td><b class="clickable" data-inspect="${it.id}">${itemName(it.id)}</b></td>
              <td><span class="badge badge-muted">${GROUP_KO[it.group] || it.group}</span></td>
              <td class="coin">${fmt(p)} 코인</td>
              <td class="profit">${fmt(p / 5)} 코인/일</td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    `;
  }

  function renderRecipeBlock(c) {
    const typeLabel = CRAFT_TYPE_KO[c.type] || c.type;
    if (c.type === "shaped" && c.grid) {
      const uniqIngs = [...new Set(c.grid.filter(Boolean))];
      return `<div class="recipe-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <b>${itemWithIcon(c.output)} ${c.outputCount > 1 ? `×${c.outputCount}` : ""}</b>
          <span class="badge badge-blue">${typeLabel}</span>
        </div>
        <div class="mc-craft-row">
          <div class="mc-grid-3x3">
            ${c.grid.map((cell) => {
              if (!cell) return `<div class="mc-slot"></div>`;
              const src = getIconSrc(cell);
              const nm = itemName(cell);
              return `<div class="mc-slot" title="${nm}">${src ? `<img src="${src}" alt="${nm}" loading="lazy" onerror="this.style.display='none'" />` : `<span style="font-size:10px;color:#fff;text-align:center;padding:2px;">${nm.slice(0,4)}</span>`}</div>`;
            }).join("")}
          </div>
          <div class="mc-arrow">→</div>
          <div class="mc-slot mc-slot-result clickable" data-inspect="${c.output}" title="${itemName(c.output)}">
            ${getIconSrc(c.output) ? `<img src="${getIconSrc(c.output)}" alt="${itemName(c.output)}" loading="lazy" onerror="this.style.display='none'" />` : `<span style="font-size:11px;color:#fff;">${itemName(c.output).slice(0,4)}</span>`}
            ${c.outputCount > 1 ? `<span class="mc-slot-count">${c.outputCount}</span>` : ""}
          </div>
        </div>
        <div style="font-size:11.5px;color:var(--text-muted);margin-top:6px;">
          필요: ${uniqIngs.map((x) => itemName(x)).join(", ")}
        </div>
      </div>`;
    }
    const ings = (c.ingredients || []).map((ing) => `<span class="badge badge-muted">${itemWithIcon(ing)}</span>`).join(" + ");
    return `<div class="recipe-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <b>${itemWithIcon(c.output)} ${c.outputCount > 1 ? `×${c.outputCount}` : ""}</b>
        <span class="badge badge-accent">${typeLabel}</span>
      </div>
      <div style="font-size:12.5px;line-height:1.9;">재료: ${ings || "-"}</div>
      ${c.container ? `<div style="font-size:12px;color:var(--text-muted);margin-top:4px;">필요 용기: ${itemWithIcon(c.container)}</div>` : ""}
    </div>`;
  }

  function renderCraftingTab() {
    const q = (document.getElementById("craftSearch").value || "").toLowerCase();
    const tf = document.getElementById("craftTypeFilter").value;
    let list = CRAFTING.filter((c) => {
      if (tf === "shaped" && c.type !== "shaped") return false;
      if (tf === "shapeless" && c.type !== "shapeless") return false;
      if (tf === "cooking" && !c.type.includes("cooking") && !c.type.includes("stove") && !c.type.includes("roaster")) return false;
      if (tf === "cutting" && !c.type.includes("cutting")) return false;
      if (tf === "smelting" && c.type !== "smelting" && c.type !== "blasting") return false;
      if (tf === "create" && !c.type.startsWith("create:")) return false;
      if (q) {
        const hay = `${itemName(c.output)} ${c.output} ${(c.ingredients || []).map(itemName).join(" ")} ${(c.grid || []).map((x) => x ? itemName(x) : "").join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    document.getElementById("craftingCardsWrap").innerHTML = list.slice(0, 60).map(renderRecipeBlock).join("") ||
      `<div class="empty-state">검색된 제작 레시피가 없습니다.</div>`;

    document.getElementById("sourceGuideWrap").innerHTML = SOURCE_GUIDES.map((g) => `
      <div class="stage-card">
        <h3>${g.title}</h3>
        <ul style="margin:6px 0 0 0;padding-left:16px;font-size:12.5px;line-height:1.65;">
          ${g.items.map((x) => `<li>${x}</li>`).join("")}
        </ul>
      </div>
    `).join("");
  }

  function renderArtisanMatrix() {
    const q = (document.getElementById("artisanSearch").value || "").toLowerCase();
    const mFilter = document.getElementById("artisanMachineFilter").value;
    const sortBy = document.getElementById("artisanSort").value;

    let list = ENRICHED_RECIPES().filter((r) => {
      if (mFilter !== "all" && r.machine !== mFilter) return false;
      if (q) {
        const txt = `${itemName(r.input)} ${itemName(r.output)} ${r.input} ${r.output}`.toLowerCase();
        if (!txt.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === "profitPerDay") return b.profitPerDay - a.profitPerDay;
      if (sortBy === "netProfit") return b.netProfit - a.netProfit;
      if (sortBy === "outValue") return b.outTotal - a.outTotal;
      if (sortBy === "roi") return b.roi - a.roi;
      return 0;
    });

    document.getElementById("artisanTableBody").innerHTML = list.slice(0, 150).map((r) => `<tr>
      <td><span class="badge badge-blue">${MACHINE_KO[r.machine] || r.machine}</span></td>
      <td>${itemWithIcon(r.input)} ×${r.inputCount}</td>
      <td><b>${itemWithIcon(r.output)}</b>${r.outputCount > 1 ? ` ×${r.outputCount}` : ""}</td>
      <td>${r.days}일</td>
      <td>${fmt(r.inTotal)}</td>
      <td class="coin">${fmt(r.outTotal)}</td>
      <td class="${r.netProfit >= 0 ? "profit" : ""}">${r.netProfit >= 0 ? "+" : ""}${fmt(r.netProfit)}</td>
      <td class="${r.profitPerDay >= 0 ? "profit" : ""}">${fmt(r.profitPerDay)}/일</td>
    </tr>`).join("");
  }

  function renderRoadmap() {
    const done = state().roadmapDone || {};
    const skillsDone = state().skillsDone || {};
    const owned = new Set(Object.keys(state().ownedMachines || {}).filter((k) => getMachineCount(k) > 0));

    let advice = "";
    if (!owned.has("society:preserves_jar")) {
      advice = "현재 <b>절임통(Preserves Jar)</b>이 없습니다. 과일 가치를 15배+64로 올려주고 어란도 15배로 숙성할 수 있어 중반 자금 펌핑 1순위입니다.";
    } else if (!owned.has("society:wine_keg")) {
      advice = "절임통을 갖추셨습니다. 다음 목표는 <b>와인 케그(Wine Keg)</b>와 고가 과일(고대 과일, 스타프루트, 블루베리) 라인 구축입니다.";
    } else if (!owned.has("society:aging_cask")) {
      advice = "<b>숙성통(Aging Cask)</b>을 추가하면 와인/맥주 가격이 <b>4배</b>로 뜁니다. 고가 와인부터 우선 숙성하세요.";
    } else if (!owned.has("society:ancient_cask")) {
      advice = "엔드게임 목표인 <b>고대 숙성통(Ancient Cask)</b>으로 숙성 와인을 한 번 더 숙성해 <b>16배(이중 숙성)</b> 수익과 Create 자동화를 노려보세요.";
    } else {
      advice = "핵심 장인 기계를 모두 보유 중입니다. 이제 <b>Create + Artisan Hopper 자동화</b>와 <b>고대 과일 이중 숙성</b>으로 최대 수익을 뽑아보세요.";
    }

    document.getElementById("nextRouteCard").innerHTML = `
      <div class="section-header"><h2>현재 보유 상태 기준 다음 추천 루트</h2></div>
      <div style="font-size:13.5px;line-height:1.6;">${advice}</div>
    `;

    // Skill Recommendation Engine
    const skillRecs = [];
    if (!skillsDone.f_tiller) {
      skillRecs.push("<b>[농사] 농부 (Tiller)</b>: 초반 작물 판매가 +15%로 가장 먼저 자금 회전율을 높여줍니다.");
    }
    if ((owned.has("society:cheese_press") || owned.has("society:mayonnaise_machine")) && !skillsDone.f_rancher) {
      skillRecs.push("<b>[농사] 목장주 (Rancher)</b>: 치즈/마요네즈 가공 시 20% 확률로 2배 생산되어 축산 수익이 바로 뜁니다.");
    }
    if ((owned.has("society:preserves_jar") || owned.has("society:wine_keg")) && !skillsDone.f_artisan) {
      skillRecs.push("<b>[농사] 장인 (Artisan)</b>: 절임통·와인 케그를 돌리기 시작했다면 가공품 판매가 상승이 필수 1순위입니다.");
    }
    if (owned.has("society:aging_cask") && !skillsDone.f_ancient) {
      skillRecs.push("<b>[농사] 고대 숙성 (Ancient Aging)</b>: 고대 숙성통 사용 해금! 와인 가치를 16배까지 끌어올리는 핵심 스킬입니다.");
    }
    if (!skillsDone.m_gem_seller) {
      skillRecs.push("<b>[채광] 보석 상인 (Gem Seller)</b>: 광물/보석 판매가 +25% 보너스로 초반·스컬 캐번 광물 수입이 크게 오릅니다.");
    }
    if (owned.has("society:fish_smoker") && !skillsDone.fi_caviar) {
      skillRecs.push("<b>[낚시] 캐비어 수집가 / 어란 분열</b>: 양어장 + 절임통(숙성 어란 15배)과 시너지가 매우 좋습니다.");
    }
    if (!skillRecs.length) {
      skillRecs.push("핵심 수익 스킬을 대부분 해금하셨습니다! 이제 <b>장인의 거물(Artful Tycoon)</b>, <b>보석 거물(Gem Tycoon)</b>, <b>기계 이식(Clockwork)</b> 같은 후반 완성형 퍽을 노려보세요.");
    }

    document.getElementById("skillAdvisorCard").innerHTML = `
      <div class="section-header"><h2>현 상황 기준 추천 스킬 트리</h2></div>
      <ul style="margin:0;padding-left:18px;line-height:1.75;font-size:13px;">
        ${skillRecs.map((r) => `<li>${r}</li>`).join("")}
      </ul>
    `;

    document.getElementById("skillGrid").innerHTML = SKILL_TREES.map((tr) => `
      <div class="stage-card">
        <h3>${tr.title}</h3>
        <div class="stage-desc">${tr.desc}</div>
        ${tr.skills.map((sk) => {
          const isDone = Boolean(skillsDone[sk.id]);
          return `<label class="check-item ${isDone ? "done" : ""}">
            <input type="checkbox" data-skill="${sk.id}" ${isDone ? "checked" : ""} />
            <span><b>${sk.name}</b><br/><small style="color:var(--text-muted)">${sk.desc}</small></span>
          </label>`;
        }).join("")}
      </div>
    `).join("");

    document.querySelectorAll("[data-skill]").forEach((cb) => {
      cb.addEventListener("change", () => {
        if (!state().skillsDone) state().skillsDone = {};
        state().skillsDone[cb.dataset.skill] = cb.checked;
        saveState();
        renderRoadmap();
      });
    });

    document.getElementById("roadmapGrid").innerHTML = ROADMAP_STAGES.map((st) => `
      <div class="stage-card">
        <h3>${st.title}</h3>
        <div class="stage-desc">${st.desc}</div>
        ${st.items.map((it) => {
          const isDone = Boolean(done[it.id]);
          return `<label class="check-item ${isDone ? "done" : ""}">
            <input type="checkbox" data-road="${it.id}" ${isDone ? "checked" : ""} />
            <span>${it.text}</span>
          </label>`;
        }).join("")}
      </div>
    `).join("");

    document.querySelectorAll("[data-road]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state().roadmapDone[cb.dataset.road] = cb.checked;
        saveState();
        renderRoadmap();
      });
    });
  }

  function renderWiki() {
    const q = (document.getElementById("wikiSearch").value || "").toLowerCase();
    const grp = document.getElementById("wikiGroupFilter").value;
    const sort = document.getElementById("wikiSort").value;

    let list = Object.values(ITEMS).filter((it) => {
      if (grp !== "all" && it.group !== grp) return false;
      if (q) {
        const hay = `${it.nameKo || ""} ${it.nameEn || ""} ${it.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sort === "valueDesc") return sellPrice(b.id) - sellPrice(a.id);
      if (sort === "valueAsc") return sellPrice(a.id) - sellPrice(b.id);
      return itemName(a.id).localeCompare(itemName(b.id), "ko");
    });

    document.getElementById("wikiTableBody").innerHTML = list.slice(0, 180).map((it) => {
      const p0 = sellPrice(it.id, 0);
      const p3 = sellPrice(it.id, 3);
      return `<tr>
        <td>
          <b>${itemWithIcon(it.id)}</b>
          <div style="font-size:11px;color:var(--text-muted);padding-left:26px;">${itemSubName(it.id)}</div>
        </td>
        <td><span class="badge badge-muted">${GROUP_KO[it.group] || it.group}</span></td>
        <td>${(it.seasons || []).map((x) => `<span class="badge badge-blue">${SEASON_KO[x]}</span>`).join(" ") || "-"}</td>
        <td class="coin">${fmt(p0)}</td>
        <td>${fmt(p3)}</td>
        <td style="font-size:12px;color:var(--text-muted)">${formatCoins(p0)}</td>
      </tr>`;
    }).join("");
  }

  function openItemModal(id) {
    const it = ITEMS[id];
    if (!it) return;
    document.getElementById("modalTitle").textContent = `${itemName(id)} (${itemSubName(id)})`;

    const enriched = ENRICHED_RECIPES();
    const madeFrom = enriched.filter((r) => r.output === id);
    const usedIn = enriched.filter((r) => r.input === id);
    const craftFrom = CRAFTING.filter((c) => c.output === id);

    let html = `
      <div class="kpi-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:12px">
        <div class="kpi-card"><div class="kpi-label">일반</div><div class="kpi-value" style="font-size:16px">${fmt(sellPrice(id,0))}</div></div>
        <div class="kpi-card"><div class="kpi-label">은(1성)</div><div class="kpi-value" style="font-size:16px">${fmt(sellPrice(id,1))}</div></div>
        <div class="kpi-card"><div class="kpi-label">금(2성)</div><div class="kpi-value" style="font-size:16px">${fmt(sellPrice(id,2))}</div></div>
        <div class="kpi-card"><div class="kpi-label">이리듐(3성)</div><div class="kpi-value" style="font-size:16px">${fmt(sellPrice(id,3))}</div></div>
      </div>
      <div style="margin-bottom:10px;font-size:12.5px;background:var(--bg-elev);padding:8px 10px;border-radius:6px;border:1px solid var(--border);">
        <b>주요 획득처:</b> ${getItemSource(id)}
      </div>
      <div style="margin-bottom:12px;display:flex;gap:8px;align-items:center;">
        <button class="btn btn-accent btn-sm" id="modalAddInv">+ 내 보유 재료에 10개 추가</button>
        <span style="font-size:12px;color:var(--text-muted)">ID: <code>${id}</code></span>
      </div>
    `;

    if (craftFrom.length) {
      html += `<div class="chain-box"><b>조합대 / 스토브 / 요리 제작법</b><div style="margin-top:8px;display:flex;flex-direction:column;gap:8px;">` +
        craftFrom.slice(0, 4).map(renderRecipeBlock).join("") + `</div></div>`;
    }

    if (madeFrom.length) {
      html += `<div class="chain-box"><b>이 아이템 제작 레시피</b>` +
        madeFrom.map((r) => `<div style="margin-top:6px;font-size:13px;">
          [${MACHINE_KO[r.machine] || r.machine}, ${r.days}일]
          <span class="clickable" data-inspect="${r.input}">${itemName(r.input)}</span> ×${r.inputCount} (${fmt(r.inTotal)})
          → <b class="coin">${fmt(r.outTotal)}</b> (<span class="profit">+${fmt(r.netProfit)}</span>)
        </div>`).join("") + `</div>`;
    }

    if (usedIn.length) {
      html += `<div class="chain-box"><b>이 아이템으로 만들 수 있는 상위 가공품</b>` +
        usedIn.map((r) => {
          const nextStep = enriched.filter((x) => x.input === r.output);
          return `<div style="margin-top:6px;font-size:13px;">
            [${MACHINE_KO[r.machine] || r.machine}, ${r.days}일]
            ×${r.inputCount} 투입 → <b class="clickable" data-inspect="${r.output}">${itemName(r.output)}</b>
            (<span class="coin">${fmt(r.outTotal)}</span>, <span class="profit">+${fmt(r.netProfit)}</span>)
            ${nextStep.map((nx) => `<div style="margin-left:16px;color:var(--text-muted)">↳ [${MACHINE_KO[nx.machine] || nx.machine}, ${nx.days}일] → <b class="clickable" data-inspect="${nx.output}">${itemName(nx.output)}</b> (<span class="coin">${fmt(nx.outTotal)}</span>)</div>`).join("")}
          </div>`;
        }).join("") + `</div>`;
    }

    document.getElementById("modalBody").innerHTML = html;
    document.getElementById("itemModal").classList.add("open");

    document.getElementById("modalAddInv").addEventListener("click", () => {
      state().inventory[id] = (state().inventory[id] || 0) + 10;
      saveState();
      renderAll();
    });
  }

  function renderAll() {
    renderSidebar();
    renderAdvisor();
    renderArtisanMatrix();
    renderCraftingTab();
    renderRoadmap();
    renderWiki();
  }

  // Event Wiring
  document.getElementById("dataStats").textContent =
    `아이템 ${Object.keys(ITEMS).length.toLocaleString()}종 · 가공 ${RECIPES.length.toLocaleString()}개 · 제작/요리 ${CRAFTING.length.toLocaleString()}개`;

  // Populate machine filter
  const mf = document.getElementById("artisanMachineFilter");
  [...new Set(RECIPES.map((r) => r.machine))].forEach((mid) => {
    const opt = document.createElement("option");
    opt.value = mid;
    opt.textContent = MACHINE_KO[mid] || mid;
    mf.appendChild(opt);
  });

  // Profile switch
  document.querySelectorAll(".profile-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.profile === activeProfile);
    btn.addEventListener("click", () => {
      activeProfile = btn.dataset.profile;
      document.querySelectorAll(".profile-btn").forEach((b) => b.classList.toggle("active", b === btn));
      saveState();
      renderAll();
    });
  });

  // Season
  document.querySelectorAll(".season-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state().season = btn.dataset.season;
      saveState();
      renderAll();
    });
  });

  // Toggle all machines
  document.getElementById("btnToggleAllMachines").addEventListener("click", () => {
    if (Object.keys(state().ownedMachines || {}).length > 0) state().ownedMachines = {};
    else state().ownedMachines = { "society:dehydrator": 1, "society:mayonnaise_machine": 1, "society:cheese_press": 1, "society:preserves_jar": 1 };
    saveState();
    renderAll();
  });

  // Toggle all cooking stations
  document.getElementById("btnToggleAllCooking").addEventListener("click", () => {
    if (Object.keys(state().ownedCooking || {}).length > 0) state().ownedCooking = {};
    else state().ownedCooking = { cook_pot: 1, stove: 1, cutting: 1, furnace: 1 };
    saveState();
    renderAll();
  });

  document.getElementById("advisorSort").addEventListener("change", renderAdvisor);

  // Multipliers
  [["multCrop", "crop"], ["multWood", "wood"], ["multGem", "gem"], ["multMeat", "meat"]].forEach(([elId, key]) => {
    document.getElementById(elId).addEventListener("change", (e) => {
      state().multipliers[key] = Math.max(0.1, parseFloat(e.target.value) || 1);
      saveState();
      renderAll();
    });
  });
  document.getElementById("chkDoubleQuality").addEventListener("change", (e) => {
    state().doubleQuality = e.target.checked;
    saveState();
    renderAll();
  });

  // Growing crop search dropdown
  const cropSearch = document.getElementById("cropSearch");
  const cropDropdown = document.getElementById("cropDropdown");
  cropSearch.addEventListener("input", () => {
    const q = cropSearch.value.trim().toLowerCase();
    if (!q) { cropDropdown.style.display = "none"; return; }
    const matches = Object.values(ITEMS)
      .filter((it) => (it.group === "crop" || it.group === "fruit") && `${it.nameKo || ""} ${it.nameEn || ""} ${it.id}`.toLowerCase().includes(q))
      .slice(0, 12);
    if (!matches.length) { cropDropdown.style.display = "none"; return; }
    cropDropdown.innerHTML = matches.map((it) => `
      <div class="search-opt" data-add-crop="${it.id}">
        <span>${itemWithIcon(it.id, false)}</span>
        <small>${fmt(sellPrice(it.id))} 코인</small>
      </div>
    `).join("");
    cropDropdown.style.display = "block";
    cropDropdown.querySelectorAll("[data-add-crop]").forEach((opt) => {
      opt.addEventListener("click", () => {
        const id = opt.dataset.addCrop;
        if (!state().growingCrops) state().growingCrops = {};
        state().growingCrops[id] = (state().growingCrops[id] || 0) + 1;
        cropSearch.value = "";
        cropDropdown.style.display = "none";
        saveState();
        renderAll();
      });
    });
  });
  document.getElementById("btnClearCrops").addEventListener("click", () => {
    state().growingCrops = {};
    saveState();
    renderAll();
  });

  // Inventory search dropdown (searches ALL sellable items + crafting/cooking ingredients & containers)
  const invSearch = document.getElementById("invSearch");
  const invDropdown = document.getElementById("invDropdown");
  invSearch.addEventListener("input", () => {
    const q = invSearch.value.trim().toLowerCase();
    if (!q) { invDropdown.style.display = "none"; return; }
    const matches = ALL_ITEM_IDS
      .filter((id) => {
        const it = ITEMS[id] || EXTRA_NAMES[id] || {};
        return `${itemName(id)} ${it.nameEn || ""} ${id}`.toLowerCase().includes(q);
      })
      .sort((a, b) => (ITEMS[b] ? 1 : 0) - (ITEMS[a] ? 1 : 0))
      .slice(0, 15);
    if (!matches.length) { invDropdown.style.display = "none"; return; }
    invDropdown.innerHTML = matches.map((id) => `
      <div class="search-opt" data-add-id="${id}">
        <span>${itemWithIcon(id, false)}</span>
        <small>${ITEMS[id] ? `${fmt(sellPrice(id))} 코인` : "재료/용기"}</small>
      </div>
    `).join("");
    invDropdown.style.display = "block";
    invDropdown.querySelectorAll("[data-add-id]").forEach((opt) => {
      opt.addEventListener("click", () => {
        const id = opt.dataset.addId;
        state().inventory[id] = (state().inventory[id] || 0) + 1;
        invSearch.value = "";
        invDropdown.style.display = "none";
        saveState();
        renderAll();
      });
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".inv-search-wrap")) invDropdown.style.display = "none";
    const insp = e.target.closest("[data-inspect]");
    if (insp) openItemModal(insp.dataset.inspect);
  });

  // Sample & Clear inventory
  document.getElementById("btnSampleInv").addEventListener("click", () => {
    state().inventory = {
      "society:blueberry": 20,
      "society:ancient_fruit": 10,
      "society:milk": 8,
      "minecraft:salmon": 5,
      "minecraft:diamond": 4,
    };
    saveState();
    renderAll();
  });
  document.getElementById("btnClearInv").addEventListener("click", () => {
    state().inventory = {};
    saveState();
    renderAll();
  });

  // Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".tab-pane").forEach((p) => {
        p.style.display = p.id === `tab-${btn.dataset.tab}` ? "block" : "none";
      });
    });
  });

  // Filters
  ["craftSearch", "craftTypeFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderCraftingTab);
    document.getElementById(id).addEventListener("change", renderCraftingTab);
  });
  ["artisanSearch", "artisanMachineFilter", "artisanSort"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderArtisanMatrix);
    document.getElementById(id).addEventListener("change", renderArtisanMatrix);
  });
  ["wikiSearch", "wikiGroupFilter", "wikiSort"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderWiki);
    document.getElementById(id).addEventListener("change", renderWiki);
  });

  // Modal close
  document.getElementById("btnCloseModal").addEventListener("click", () => {
    document.getElementById("itemModal").classList.remove("open");
  });
  document.getElementById("itemModal").addEventListener("click", (e) => {
    if (e.target.id === "itemModal") document.getElementById("itemModal").classList.remove("open");
  });

  // Export / Import
  document.getElementById("btnExport").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(profiles, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sunlit-valley-profiles.json";
    a.click();
  });
  document.getElementById("btnImport").addEventListener("click", () => {
    document.getElementById("importFile").click();
  });
  document.getElementById("importFile").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed.single || parsed.server) {
          profiles = parsed;
          saveState();
          renderAll();
        }
      } catch {
        alert("올바른 JSON 파일이 아닙니다.");
      }
    };
    reader.readAsText(file);
  });

  renderAll();
})();
