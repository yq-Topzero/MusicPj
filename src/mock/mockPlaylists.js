// 多个播放列表数据
export const playlists = [
  {
    id: 1,
    name: '我最喜欢的华语歌曲',
    coverImgUrl: 'https://p2.music.126.net/6y-UleORITEDbvrOLV0Q8A==/5639395138885805.jpg',
    description: '收集了我最喜欢的华语流行歌曲',
    creator: 'Will',
    playCount: '1.2万',
    trackCount: 10
  },
  {
    id: 2,
    name: '经典老歌',
    coverImgUrl: 'https://p2.music.126.net/6y-UleORITEDbvrOLV0Q8A==/5639395138885805.jpg',
    description: '那些陪伴我们成长的经典旋律',
    creator: 'Will',
    playCount: '8.5千',
    trackCount: 8
  },
  {
    id: 3,
    name: '流行热歌',
    coverImgUrl: 'https://p2.music.126.net/6y-UleORITEDbvrOLV0Q8A==/5639395138885805.jpg',
    description: '当下最热门的流行歌曲',
    creator: 'Will',
    playCount: '5.7千',
    trackCount: 12
  },
  {
    id: 4,
    name: '轻音乐',
    coverImgUrl: 'https://p2.music.126.net/6y-UleORITEDbvrOLV0Q8A==/5639395138885805.jpg',
    description: '放松心情的轻音乐',
    creator: 'Will',
    playCount: '3.2千',
    trackCount: 15
  }
];

// 获取单个播放列表详情
export function getPlaylistDetail(id) {
  return playlists.find(playlist => playlist.id === id) || null;
}