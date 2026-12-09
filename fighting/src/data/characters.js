export const CHARACTERS = [
 {id:'sans',name:'サンズ',title:'スリップ＆回避',role:'軽量・回避',color:'#4f92d8',accent:'#b9e5ff',light:'#eaf8ff',speed:1.24,weight:.78,jump:1.06,range:1,specials:{neutral:'ガスターブラスター',side:'ボーンアタック',up:'ショートカット',down:'重力操作'},style:'skeleton'},
 {id:'pikachu',name:'ピカチュウ',title:'電撃コンボ',role:'高速・復帰',color:'#f5d94c',accent:'#df7435',light:'#fff4a0',speed:1.32,weight:.82,jump:1.28,range:.92,specials:{neutral:'でんげき',side:'ロケットずつき',up:'でんこうせっか',down:'かみなり'},style:'electric'},
 {id:'gojo',name:'五条 悟',title:'空間術式',role:'万能・高性能',color:'#29344f',accent:'#d9e6ff',light:'#a78cff',speed:1.12,weight:1.02,jump:1.12,range:1.18,specials:{neutral:'術式順転「蒼」',side:'術式反転「赫」',up:'瞬間移動',down:'無下限バリア／虚式「茈」'},style:'blindfold'},
 {id:'rimuru',name:'リムル',title:'万能スライム剣士',role:'万能・吸収',color:'#52a9db',accent:'#a5e9ff',light:'#d8faff',speed:1.08,weight:1,jump:1.16,range:1.15,specials:{neutral:'黒炎／黒雷',side:'水刃',up:'蝙蝠の翼',down:'暴食之王「ベルゼビュート」'},style:'swordsman'},
 {id:'blaze',name:'ブレイズ',title:'熱血格闘家',role:'バランス',color:'#e45c3a',accent:'#ffca75',light:'#fff0ba',speed:1.04,weight:1.03,jump:1,specials:{neutral:'波動弾',side:'竜巻キック',up:'昇竜アッパー',down:'気合い溜め'},style:'fighter'},
 {id:'valkyrie',name:'ヴァルキリー',title:'伝説の剣士',role:'剣速・リーチ',color:'#a8bbd8',accent:'#f6dc91',light:'#ffffff',speed:1.12,weight:.94,jump:1.1,range:1.48,specials:{neutral:'連続斬り',side:'突進突き',up:'空中回転斬り',down:'剣気解放'},style:'knight'},
 {id:'titan',name:'タイタン',title:'重装甲メカ',role:'重量・パワー',color:'#65758e',accent:'#ff9b55',light:'#f5c783',speed:.74,weight:1.48,jump:.84,range:1.35,specials:{neutral:'ロケットパンチ',side:'地面叩きつけ',up:'ジェット上昇',down:'装甲チャージ'},style:'mech'},
 {id:'shadow',name:'シャドウ',title:'サイバー忍者',role:'超スピード',color:'#343b59',accent:'#ed4b9c',light:'#9de5ff',speed:1.42,weight:.84,jump:1.18,range:1.06,specials:{neutral:'手裏剣',side:'分身ダッシュ',up:'煙玉ワープ',down:'影縫い'},style:'ninja'},
 {id:'arcana',name:'アルカナ',title:'星屑の魔導師',role:'遠距離魔法',color:'#6b55ae',accent:'#f3d88b',light:'#d9c6ff',speed:.9,weight:.94,jump:1.05,range:1.42,specials:{neutral:'追尾星弾',side:'重力フィールド',up:'魔法陣ワープ',down:'星屑シールド'},style:'mage'},
 {id:'nova',name:'キャプテン・ノヴァ',title:'宇宙ヒーロー',role:'一撃必殺',color:'#d94d4d',accent:'#f7c45e',light:'#fff0a5',speed:1,weight:1.12,jump:1.08,range:1.25,specials:{neutral:'炎の溜めパンチ',side:'爆炎キック',up:'アッパー復帰',down:'ノヴァフレア'},style:'hero'},
 {id:'chronos',name:'クロノス',title:'時空のガンナー',role:'射撃・罠',color:'#3b8795',accent:'#73e2cf',light:'#d3fff7',speed:1.02,weight:.94,jump:1.04,range:1.5,specials:{neutral:'レーザー射撃',side:'グレネード',up:'ジェットパック',down:'時空スロウ'},style:'gunner'},
 {id:'demon',name:'デモンロード',title:'闇の魔王',role:'闇魔法・パワー',color:'#642c65',accent:'#ff5b83',light:'#e5a4ff',speed:.86,weight:1.28,jump:.98,range:1.4,specials:{neutral:'闇の波動',side:'暗黒剣薙ぎ払い',up:'闇テレポート',down:'魔王の威圧'},style:'demon'}
];
export const CHARACTER_BY_ID = Object.fromEntries(CHARACTERS.map(c=>[c.id,c]));
export function getCharacter(id){return CHARACTER_BY_ID[id]||CHARACTERS[0];}