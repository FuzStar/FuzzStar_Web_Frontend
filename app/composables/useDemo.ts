import type { FeedItem, SectionView, TopicSummary, NotificationView } from '~/types/api'

/** 只有显式开启 NUXT_PUBLIC_DEMO=true 才允许演示数据兜底，真实接口错误不得伪装成演示内容 */
export function demoFallbackEnabled(): boolean {
  return useRuntimeConfig().public.demo === true
}

/** 后端未启动时的演示内容——保证界面可独立预览，数据会被明确标注 */
export const demoPosts: FeedItem[] = [
  {
    postId: 8801, authorId: 101, authorName: 'moss_fox', authorNickname: '苔原狐',
    content: '凌晨四点的城郊湿地，芦苇尖上结了一层薄霜。把今天速写的配色发出来——希望你们喜欢这种偏冷的绿。',
    media: [], visibility: 0, likeCount: 128, commentCount: 23, reactions: { '✨': 12, '❤️': 8 },
    myReaction: null, score: 398, createdAt: '2026-12-05T09:18:00'
  },
  {
    postId: 8802, authorId: 102, authorName: 'ink_wolf', authorNickname: '墨狼',
    content: '新 completing 的兽设设定：把旧图全部重画了一遍。尾巴的渐层改成了夜空色，眼睛里藏了一颗星。',
    media: [], visibility: 0, likeCount: 86, commentCount: 14, reactions: { '✨': 21 },
    myReaction: null, score: 270, createdAt: '2026-12-05T07:42:00'
  },
  {
    postId: 8803, authorId: 103, authorName: 'saffron_cat', authorNickname: '藏红花猫',
    content: '周末兽聚的摊位名单出来了！这次准备带一整套手工耳饰，尺寸可以现场调。',
    media: [], visibility: 0, likeCount: 64, commentCount: 31, reactions: {},
    myReaction: null, score: 190, createdAt: '2026-12-04T21:05:00'
  }
]

export const demoSections: SectionView[] = [
  { id: 1, name: '星图大厅', description: '新人报到、社区公告与一切从这里开始', sortOrder: 0, topicCount: 128, createdAt: '2026-11-01T00:00:00', status: 0 },
  { id: 2, name: '兽设工坊', description: '设定、绘技、配色与委托交流', sortOrder: 1, topicCount: 342, createdAt: '2026-11-01T00:00:00', status: 0 },
  { id: 3, name: '绒毛茶室', description: '闲聊、日常与同频交友', sortOrder: 2, topicCount: 517, createdAt: '2026-11-01T00:00:00', status: 0 },
  { id: 4, name: '线下兽聚', description: '聚会情报、摊位与同好邀约', sortOrder: 3, topicCount: 89, createdAt: '2026-11-01T00:00:00', status: 0 }
]

export const demoTopics: TopicSummary[] = [
  { id: 9001, sectionId: 2, authorId: 101, username: 'moss_fox', nickname: '苔原狐', title: '你们怎么处理兽设的「第二性格」？', tags: ['设定', '讨论'], pinned: true, locked: false, replyCount: 42, likeCount: 66, reactions: {}, myReaction: null, viewCount: 1024, score: 210, solved: false, lastReplyAt: '2026-12-05T10:00:00', createdAt: '2026-12-04T12:00:00' },
  { id: 9002, sectionId: 1, authorId: 104, username: 'night_owl', nickname: '夜枭', title: '社区规则更新：禁言与申诉流程说明', tags: ['公告'], pinned: true, locked: true, replyCount: 8, likeCount: 91, reactions: {}, myReaction: null, viewCount: 2300, score: 300, solved: false, lastReplyAt: '2026-12-05T08:00:00', createdAt: '2026-12-01T09:00:00' },
  { id: 9003, sectionId: 3, authorId: 102, username: 'ink_wolf', nickname: '墨狼', title: '深夜茶室｜来交换一张你最满意的兽设吧', tags: ['同好', '交流'], pinned: false, locked: false, replyCount: 118, likeCount: 55, reactions: {}, myReaction: null, viewCount: 880, score: 160, solved: false, lastReplyAt: '2026-12-05T11:20:00', createdAt: '2026-12-03T22:00:00' },
  { id: 9004, sectionId: 4, authorId: 103, username: 'saffron_cat', nickname: '藏红花猫', title: '12 月兽聚摊位招募与报名方式', tags: ['兽聚'], pinned: false, locked: false, replyCount: 23, likeCount: 37, reactions: {}, myReaction: null, viewCount: 640, score: 120, solved: true, lastReplyAt: '2026-12-05T06:00:00', createdAt: '2026-12-02T15:00:00' }
]

export const demoNotifications: NotificationView[] = [
  { id: 1, type: 'system', content: '欢迎来到星绒社区，先去兽设工坊打个招呼吧。', link: null, read: false, createdAt: '2026-12-05T11:00:00' },
  { id: 2, type: 'reply', content: '苔原狐 回复了你的主题《尾巴渐层的几种画法》', link: '/forum/topic/9001', read: false, createdAt: '2026-12-05T08:30:00' },
  { id: 3, type: 'like', content: '墨狼 赞了你的动态', link: '/u/102', read: true, createdAt: '2026-12-04T19:00:00' }
]
