// 模拟的多个播放列表歌曲数据
import song1Url from '../assets/music/1.mp3';
import song2Url from '../assets/music/朴树-平凡之路.mp3';
import song3Url from '../assets/music/田馥甄-魔鬼中的天使.mp3';
import song4Url from '../assets/music/王菲-红豆.mp3';
import song5Url from '../assets/music/周杰伦-七里香.mp3';

// 我最喜欢的华语歌曲
export const chineseSongs = [
  {
    id: 1,
    title: '忘记时间',
    artist: '胡歌',
    album: '叶惠美',
    duration: '04:32',
    cover: 'https://picsum.photos/seed/song1/200/200', 
    url: song1Url
  },
  {
    id: 2,
    title: '平凡之路',
    artist: '朴树',
    album: 'What\'s Going On...?',
    duration: '05:02',
    cover: 'https://picsum.photos/seed/song2/200/200',
    url: song2Url
  },
  {
    id: 3,
    title: '魔鬼中的天使',
    artist: '田馥甄',
    album: '平凡的一天',
    duration: '03:58',
    cover: 'https://picsum.photos/seed/song3/200/200',
    url: song3Url
  },
  {
    id: 4,
    title: '红豆',
    artist: '王菲',
    album: '红豆',
    duration: '04:16',
    cover: 'https://picsum.photos/seed/song4/200/200',
    url: song4Url
  },
  {
    id: 5,
    title: '七里香',
    artist: '周杰伦',
    album: '七里香',
    duration: '04:56',
    cover: 'https://picsum.photos/seed/song5/200/200',
    url: song5Url
  }
];

// 经典老歌
export const classicSongs = [
  {
    id: 1,
    title: '难忘今宵',
    artist: '李谷一',
    album: '难忘今宵',
    duration: '03:50',
    cover: 'https://picsum.photos/seed/classic1/200/200', 
    url: song1Url
  },
  {
    id: 12,
    title: '春天的故事',
    artist: '董文华',
    album: '春天的故事',
    duration: '04:20',
    cover: 'https://picsum.photos/seed/classic2/200/200',
    url: song2Url
  },
  {
    id: 13,
    title: '茉莉花',
    artist: '宋祖英',
    album: '茉莉花',
    duration: '03:30',
    cover: 'https://picsum.photos/seed/classic3/200/200',
    url: song3Url
  }
];

// 流行热歌
export const popularSongs = [
  {
    id: 21,
    title: '流行歌曲1',
    artist: '歌手A',
    album: '流行专辑1',
    duration: '03:45',
    cover: 'https://picsum.photos/seed/pop1/200/200', 
    url: song1Url
  },
  {
    id: 22,
    title: '流行歌曲2',
    artist: '歌手B',
    album: '流行专辑2',
    duration: '04:10',
    cover: 'https://picsum.photos/seed/pop2/200/200',
    url: song2Url
  },
  {
    id: 23,
    title: '流行歌曲3',
    artist: '歌手C',
    album: '流行专辑3',
    duration: '03:55',
    cover: 'https://picsum.photos/seed/pop3/200/200',
    url: song3Url
  }
];

// 轻音乐
export const lightMusic = [
  {
    id: 31,
    title: '月光曲',
    artist: '贝多芬',
    album: '古典钢琴曲集',
    duration: '05:20',
    cover: 'https://picsum.photos/seed/light1/200/200', 
    url: song1Url
  },
  {
    id: 32,
    title: '红豆',
    artist: '石进',
    album: '夜的钢琴曲',
    duration: '04:30',
    cover: 'https://picsum.photos/seed/light2/200/200',
    url: song4Url
  },
  {
    id: 33,
    title: '秋日私语',
    artist: '理查德·克莱德曼',
    album: '理查德钢琴精选',
    duration: '04:45',
    cover: 'https://picsum.photos/seed/light3/200/200',
    url: song3Url
  }
];

// 创建映射根据播放列表ID获取对应的歌曲列表
export const playlistSongsMap = {
  1: chineseSongs, 
  2: classicSongs,  
  3: popularSongs, 
  4: lightMusic    
};

// 获取指定播放列表的歌曲
export function getPlaylistSongs(playlistId) {
  return playlistSongsMap[playlistId] || [];
}

// 
export const recommendedSongs = [...chineseSongs, ...classicSongs.slice(0, 2), ...popularSongs.slice(0, 2), ...lightMusic.slice(0, 2)];