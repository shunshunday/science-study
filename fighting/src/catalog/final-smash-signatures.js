import {FIGHTERS} from './fighters.js';

// Original, fighter-specific Final Smash definitions.  Every entry controls its
// own name, bitmap family, movement choreography and hit profile.
const rows = [
 {id:'mario',name:'スターライト・フィニッシュ',effect:'mario-starlight-finish',effectFamily:'fire',pattern:'beam',damage:34,base:29,radius:62,duration:1.32},
 {id:'donkey-kong',name:'ジャングル・タイタンブレイク',effect:'jungle-titan-break',effectFamily:'impact',pattern:'burst',damage:36,base:32,radius:72,duration:1.28},
 {id:'link',name:'トライフォースラッシュ',effect:'triforce-rush',effectFamily:'light',pattern:'cross',damage:35,base:31,radius:60,duration:1.30},
 {id:'samus',name:'ゼロレーザー',effect:'zero-laser',effectFamily:'electric',pattern:'beam',damage:36,base:31,radius:66,duration:1.30},
 {id:'yoshi',name:'スーパードラゴン',effect:'super-dragon',effectFamily:'fire',pattern:'wave',damage:34,base:30,radius:62,duration:1.30},
 {id:'kirby',name:'スターロッド・ギャラクシー',effect:'kirby-star-galaxy',effectFamily:'star',pattern:'spiral',damage:33,base:29,radius:64,duration:1.27},
 {id:'fox',name:'アーウィン・アサルト',effect:'arwing-assault',effectFamily:'tech',pattern:'beam',damage:35,base:30,radius:65,duration:1.25},
 {id:'pikachu',name:'サンダーボルト・テンペスト',effect:'thunderbolt-tempest',effectFamily:'electric',pattern:'sweep',damage:34,base:30,radius:61,duration:1.24},
 {id:'luigi',name:'ポルターガイスト・パニック',effect:'poltergeist-panic',effectFamily:'dark',pattern:'orbit',damage:32,base:28,radius:59,duration:1.28},
 {id:'ness',name:'PKスターオーバードライブ',effect:'pk-star-overdrive',effectFamily:'psychic',pattern:'beam',damage:35,base:31,radius:64,duration:1.32},
 {id:'captain-falcon',name:'ブルーファルコン・ブレイカー',effect:'blue-falcon-breaker',effectFamily:'fire',pattern:'drill',damage:37,base:33,radius:66,duration:1.24},
 {id:'jigglypuff',name:'ムーンライト・レクイエム',effect:'moonlight-requiem',effectFamily:'music',pattern:'bounce',damage:31,base:28,radius:68,duration:1.34},
 {id:'peach',name:'ロイヤル・ブロッサム・ドリーム',effect:'royal-blossom-dream',effectFamily:'nature',pattern:'bounce',damage:31,base:27,radius:70,duration:1.35},
 {id:'bowser',name:'キング・オブ・インフェルノ',effect:'king-of-inferno',effectFamily:'fire',pattern:'wave',damage:38,base:34,radius:68,duration:1.22},
 {id:'ice-climbers',name:'ブリザード・ツインクラッシュ',effect:'twin-blizzard-crash',effectFamily:'ice',pattern:'sweep',damage:33,base:29,radius:64,duration:1.30},
 {id:'dr-mario',name:'メディカル・メテオ・ラッシュ',effect:'medical-meteor-rush',effectFamily:'light',pattern:'column',damage:32,base:28,radius:58,duration:1.31},
 {id:'pichu',name:'スパーク・サンダーフォール',effect:'spark-thunderfall',effectFamily:'electric',pattern:'column',damage:32,base:29,radius:58,duration:1.25},
 {id:'falco',name:'ブルーファルコン・スカイレイド',effect:'blue-falcon-skyraid',effectFamily:'tech',pattern:'beam',damage:35,base:30,radius:64,duration:1.24},
 {id:'marth',name:'セレスティアル・クロスエンド',effect:'celestial-cross-end',effectFamily:'slash',pattern:'cross',damage:35,base:32,radius:62,duration:1.26},
 {id:'ganondorf',name:'ダークネス・デモリション',effect:'darkness-demolition',effectFamily:'dark',pattern:'burst',damage:39,base:35,radius:72,duration:1.22},
 {id:'mewtwo',name:'サイストライク',effect:'psystrike',effectFamily:'psychic',pattern:'sweep',damage:35,base:30,radius:60,duration:1.30},
 {id:'mr-game-watch',name:'フラットゾーン・フィナーレ',effect:'flatzone-finale',effectFamily:'grid',pattern:'burst',damage:32,base:28,radius:68,duration:1.34},
 {id:'meta-knight',name:'ギャラクシアダークネス',effect:'galaxia-darkness',effectFamily:'dark',pattern:'cross',damage:35,base:31,radius:62,duration:1.30},
 {id:'wario',name:'ワリオ・ワイルド・クラッシュ',effect:'wario-wild-crash',effectFamily:'impact',pattern:'rush',damage:36,base:32,radius:62,duration:1.22},
 {id:'snake',name:'タクティカル・カーペットボム',effect:'tactical-carpet-bomb',effectFamily:'explosion',pattern:'rain',damage:36,base:33,radius:66,duration:1.30},
 {id:'lucas',name:'PKフリーズ・ノヴァ',effect:'pk-freeze-nova',effectFamily:'ice',pattern:'arc',damage:34,base:30,radius:62,duration:1.28},
 {id:'sonic',name:'スーパーソニック・ファントムラッシュ',effect:'super-sonic-rush',effectFamily:'wind',pattern:'drill',damage:32,base:28,radius:58,duration:1.24},
 {id:'olimar',name:'ピクミン・グランドパレード',effect:'pikmin-grand-parade',effectFamily:'nature',pattern:'spiral',damage:32,base:28,radius:64,duration:1.32},
 {id:'lucario',name:'オーラ・メガインパクト',effect:'aura-mega-impact',effectFamily:'psychic',pattern:'burst',damage:36,base:32,radius:66,duration:1.26},
 {id:'rob',name:'ロボット・メガトルネード',effect:'rob-mega-tornado',effectFamily:'electric',pattern:'spiral',damage:34,base:30,radius:64,duration:1.30},
 {id:'toon-link',name:'トライフォース・ブレイク',effect:'toon-triforce-break',effectFamily:'light',pattern:'cross',damage:34,base:30,radius:60,duration:1.26},
 {id:'mega-man',name:'ロックマン・アルティメットバスター',effect:'megaman-ultimate-buster',effectFamily:'tech',pattern:'beam',damage:36,base:32,radius:66,duration:1.30},
 {id:'little-mac',name:'ギガ・マック',effect:'giga-mac',effectFamily:'impact',pattern:'drill',damage:33,base:30,radius:58,duration:1.24},
 {id:'pac-man',name:'メイズフィーバー',effect:'maze-fever',effectFamily:'star',pattern:'spiral',damage:32,base:28,radius:60,duration:1.26},
 {id:'duck-hunt',name:'トリックショット・ワイルドゾーン',effect:'trickshot-wild-zone',effectFamily:'impact',pattern:'bounce',damage:33,base:29,radius:62,duration:1.29},
 {id:'ryu',name:'真・波動連舞',effect:'true-hadou-renbu',effectFamily:'fire',pattern:'beam',damage:37,base:33,radius:64,duration:1.24},
 {id:'ridley',name:'スペースドラゴン・カタストロフィ',effect:'space-dragon-catastrophe',effectFamily:'fire',pattern:'arc',damage:38,base:34,radius:69,duration:1.28},
 {id:'banjo-kazooie',name:'バンジョー＆カズーイ・グランドスラム',effect:'bear-bird-grand-slam',effectFamily:'nature',pattern:'drill',damage:35,base:31,radius:64,duration:1.28},
 {id:'goku',name:'超サイヤ人・ドラゴンフィスト',effect:'dragon-fist',effectFamily:'fire',pattern:'drill',damage:34,base:29,radius:62,duration:1.32},
 {id:'ristar',name:'スターリーストライク・アストラル',effect:'starry-strike-astral',effectFamily:'star',pattern:'spiral',damage:33,base:29,radius:62,duration:1.30},
 {id:'toad',name:'POWブロック',effect:'pow-block',effectFamily:'impact',pattern:'column',damage:30,base:27,radius:56,duration:1.18},
 {id:'waluigi',name:'ミスディレクション・デラックス',effect:'misdirection-deluxe',effectFamily:'dark',pattern:'boomerang',damage:33,base:29,radius:60,duration:1.30},
 {id:'evil-ryu',name:'殺意・滅波動',effect:'satsui-destroying-wave',effectFamily:'dark',pattern:'beam',damage:39,base:35,radius:66,duration:1.23},
 {id:'tails',name:'テイルス・メカニカル・オーバードライブ',effect:'tails-mechanical-overdrive',effectFamily:'tech',pattern:'spiral',damage:33,base:29,radius:62,duration:1.30},
 {id:'knuckles',name:'マスターエメラルド・クエイク',effect:'master-emerald-quake',effectFamily:'impact',pattern:'burst',damage:38,base:34,radius:70,duration:1.24},
 {id:'mach-rider',name:'ハイウェイ・ブレイカー',effect:'highway-breaker',effectFamily:'tech',pattern:'sweep',damage:35,base:31,radius:66,duration:1.25},
 {id:'bomberman',name:'メガボム・カーニバル',effect:'mega-bomb-carnival',effectFamily:'explosion',pattern:'bounce',damage:36,base:32,radius:66,duration:1.30},
 {id:'krystal',name:'クリスタル・フロスト・レクイエム',effect:'crystal-frost-requiem',effectFamily:'ice',pattern:'sweep',damage:34,base:30,radius:64,duration:1.30},
 {id:'saki',name:'サイキック・バレットストーム',effect:'psychic-bulletstorm',effectFamily:'tech',pattern:'rain',damage:35,base:31,radius:62,duration:1.28},
 {id:'gooey',name:'ダークネス・スライム・ウェーブ',effect:'darkness-slime-wave',effectFamily:'ink',pattern:'bounce',damage:33,base:29,radius:64,duration:1.32},
 {id:'chun-li',name:'鳳凰百裂・テンペスト',effect:'phoenix-flurry-tempest',effectFamily:'wind',pattern:'drill',damage:35,base:31,radius:62,duration:1.23},
 {id:'weegee',name:'グリーン・グリッチ・パラドックス',effect:'green-glitch-paradox',effectFamily:'glitch',pattern:'spiral',damage:33,base:29,radius:62,duration:1.30},
 {id:'porky',name:'メカポーキー・ドゥームキャノン',effect:'mecha-porky-doom-cannon',effectFamily:'tech',pattern:'beam',damage:38,base:34,radius:68,duration:1.28},
 {id:'rayman',name:'リムーブ・オブ・ザ・ヘリックス',effect:'helix-remix',effectFamily:'wind',pattern:'wave',damage:33,base:29,radius:64,duration:1.30},
 {id:'shadow',name:'カオス・コントロール・エクリプス',effect:'chaos-control-eclipse',effectFamily:'dark',pattern:'sweep',damage:36,base:32,radius:64,duration:1.27},
 {id:'geno',name:'ジェノフラッシュ・キャノン',effect:'geno-flash-cannon',effectFamily:'tech',pattern:'beam',damage:36,base:31,radius:64,duration:1.35},
 {id:'snivy',name:'グリーン・オーバーグロウ',effect:'green-overgrow',effectFamily:'nature',pattern:'wave',damage:33,base:29,radius:64,duration:1.32},
 {id:'phoenix-wright',name:'逆転の最終法廷',effect:'turnabout-final-court',effectFamily:'light',pattern:'column',damage:32,base:28,radius:66,duration:1.32},
 {id:'ashley',name:'ウィッチクラフト・ナイトメア',effect:'witchcraft-nightmare',effectFamily:'dark',pattern:'spiral',damage:35,base:31,radius:64,duration:1.30},
 {id:'petey-piranha',name:'プラント・タイタン・スラム',effect:'plant-titan-slam',effectFamily:'nature',pattern:'column',damage:38,base:34,radius:72,duration:1.22},
 {id:'tingle',name:'ルピー・ラッキー・レイン',effect:'rupee-lucky-rain',effectFamily:'star',pattern:'column',damage:32,base:28,radius:64,duration:1.32},
 {id:'crash',name:'アクアク・スピン・アポカリプス',effect:'aku-aku-spin-apocalypse',effectFamily:'fire',pattern:'drill',damage:36,base:32,radius:64,duration:1.24},
 {id:'klonoa',name:'ムーンライト・エアリアル',effect:'moonlight-aerial',effectFamily:'wind',pattern:'arc',damage:33,base:29,radius:62,duration:1.30},
 {id:'shantae',name:'ダンス・オブ・ファイブフォームズ',effect:'dance-of-five-forms',effectFamily:'star',pattern:'rush',damage:35,base:31,radius:64,duration:1.28},
 {id:'agumon',name:'ウォーグレイモン・ブレイブトルネード',effect:'brave-tornado',effectFamily:'fire',pattern:'wave',damage:36,base:32,radius:64,duration:1.32},
 {id:'tetromino',name:'テトリス・パーフェクトクリア',effect:'tetris-perfect-clear',effectFamily:'grid',pattern:'bounce',damage:36,base:32,radius:68,duration:1.30},
 {id:'sukapon',name:'メカニカル・パンク・バラージ',effect:'mechanical-punk-barrage',effectFamily:'tech',pattern:'bounce',damage:34,base:30,radius:62,duration:1.26},
 {id:'black-mage',name:'アルテマ・スタークライシス',effect:'ultima-star-crisis',effectFamily:'arcane',pattern:'column',damage:38,base:34,radius:68,duration:1.32},
 {id:'heracross',name:'メガホーン・インパクト',effect:'megahorn-impact',effectFamily:'nature',pattern:'drill',damage:36,base:32,radius:64,duration:1.22},
 {id:'goomba',name:'クリボー・スタックアタック',effect:'goomba-stack-attack',effectFamily:'impact',pattern:'column',damage:32,base:28,radius:62,duration:1.30},
 {id:'patamon',name:'ヘブンズ・エアリアル・テンペスト',effect:'heavens-aerial-tempest',effectFamily:'light',pattern:'column',damage:34,base:30,radius:64,duration:1.28},
 {id:'vegeta',name:'ファイナルエクスプロージョン',effect:'final-explosion',effectFamily:'fire',pattern:'burst',damage:36,base:31,radius:66,duration:1.28},
 {id:'dark-link',name:'ミラー・シャドウ・クロス',effect:'mirror-shadow-cross',effectFamily:'dark',pattern:'cross',damage:35,base:31,radius:62,duration:1.28},
 {id:'dante',name:'デビル・アームズ・カーニバル',effect:'devil-arms-carnival',effectFamily:'slash',pattern:'drill',damage:37,base:33,radius:66,duration:1.25},
 {id:'balloon-fighter',name:'スカイハイ・バルーンバースト',effect:'skyhigh-balloon-burst',effectFamily:'wind',pattern:'spiral',damage:32,base:28,radius:62,duration:1.34},
 {id:'scizor',name:'メタル・クロス・サイス',effect:'metal-cross-scythe',effectFamily:'metal',pattern:'cross',damage:36,base:32,radius:64,duration:1.26},
 {id:'sans',name:'ファイナルジャッジメント',effect:'final-judgment',effectFamily:'dark',pattern:'orbit',damage:34,base:29,radius:60,duration:1.25},
 {id:'nega-shantae',name:'ネガティブ・ナイト・パレード',effect:'negative-night-parade',effectFamily:'dark',pattern:'orbit',damage:36,base:32,radius:66,duration:1.30}
];

function signatureHash(value){
 let hash=2166136261;
 for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return hash>>>0;
}
const signatureMap = Object.fromEntries(rows.map(({id,...spec})=>{
 const seed=signatureHash(id+':'+spec.effect+':final-path');
 return [id,Object.freeze({
  ...spec,
  pathPhase:((seed&1023)/1023)*Math.PI*2,
  pathFrequency:.88+((seed>>>10)%25)*.01,
  pathAmplitude:.86+((seed>>>15)%23)*.015,
  pathSpeed:.9+((seed>>>20)%19)*.012
 })];
}));
for (const fighter of FIGHTERS) {
 if (!signatureMap[fighter.id]) throw new Error('Missing Final Smash signature: '+fighter.id);
}
if (Object.keys(signatureMap).length !== FIGHTERS.length) {
 throw new Error('Final Smash signature roster contains unknown fighters');
}
if (new Set(rows.map(row=>row.effect)).size !== rows.length) {
 throw new Error('Every Final Smash must have a distinct effect identifier');
}
export const FINAL_SMASH_SIGNATURES = Object.freeze(signatureMap);
