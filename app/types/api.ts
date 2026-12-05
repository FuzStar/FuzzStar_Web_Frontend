export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface Me {
  id: number
  username: string
  nickname: string
  status: number
  roles?: string[]
}

export interface MediaItem {
  id: number
  url: string
  mime: string
  width: number
  height: number
}

export interface FeedItem {
  postId: number
  authorId: number
  authorName: string
  authorNickname: string
  content: string
  media: MediaItem[]
  visibility: number
  likeCount: number
  commentCount: number
  reactions: Record<string, number>
  myReaction: string | null
  score: number
  createdAt: string
}

export interface SectionView {
  id: number
  name: string
  description: string
  sortOrder: number
  topicCount: number
  createdAt: string
  status: number
}

export interface TopicSummary {
  id: number
  sectionId: number
  authorId: number
  username: string
  nickname: string
  title: string
  tags: string[]
  pinned: boolean
  locked: boolean
  replyCount: number
  likeCount: number
  reactions: Record<string, number>
  myReaction: string | null
  viewCount: number
  score: number
  solved: boolean
  lastReplyAt: string
  createdAt: string
}

export interface TopicDetail extends TopicSummary {
  contentMd: string
  solvedReplyId: number | null
  updatedAt: string
}

export interface ReplyView {
  id: number
  topicId: number
  authorId: number
  username: string
  nickname: string
  replyToId: number | null
  floorNo: number
  contentMd: string
  likeCount: number
  reactions: Record<string, number>
  myReaction: string | null
  accepted: boolean
  createdAt: string
}

export interface CommentView {
  id: number
  postId: number
  userId: number
  username: string
  nickname: string
  content: string
  likeCount: number
  createdAt: string
}

export interface NotificationView {
  id: number
  type: string
  content: string
  link: string | null
  read: boolean
  createdAt: string
}

export interface ProfileView {
  userId: number
  username: string
  nickname: string
  species: string | null
  furColors: string[]
  gender: string | null
  backstory: string | null
  avatarUrl: string | null
  privacy: number
  updatedAt: string
}

export interface SearchResp {
  topics: Array<{ id: number, sectionId: number, title: string, excerpt: string, tags: string[], authorId: number, authorName: string, score: number }>
  replies: Array<{ id: number, topicId: number, floorNo: number, excerpt: string, authorId: number, authorName: string, score: number }>
  posts: Array<{ id: number, excerpt: string, authorId: number, authorName: string, score: number }>
}

export interface MuteView {
  id: number
  scopeType: number
  scopeId: number
  reason: string
  operatorId: number
  mutedUntil: string
  createdAt: string
}

export interface UserRiskView {
  id: number
  username: string
  nickname: string
  status: number
  activeMutes: MuteView[]
}

export interface ClientView {
  clientId: string
  clientName: string
  clientType: string
  grantTypes: string[]
  redirectUris: string[]
  scopes: string[]
  pkceRequired: boolean
  consentRequired: boolean
  enabled: boolean
  hasSecret: boolean
  createdAt: string | null
}

export interface AdminStats {
  pendingReports: number
  pendingAppeals: number
  bannedUsers: number
  activeMutes: number
  clients: number
  sections: number
  topics: number
  roles: number
}

export interface AdminConsole {
  permissions: string[]
  stats: AdminStats
  generatedAt: string
}

export interface AdminReport {
  id: number
  reporterId: number
  targetType: number
  targetId: number
  reason: string
  description: string
  status: number
  handleNote: string | null
  handledAt: string | null
  createdAt: string
}

export interface AdminAppeal {
  id: number
  userId: number
  description: string
  status: number
  handleNote: string | null
  handledAt: string | null
  createdAt: string
}

export interface AdminRole {
  id: number
  code: string
  name: string
  permissions: string[]
  builtin: boolean
}

export interface AdminGrant {
  id: number
  roleCode: string
  roleName: string
  scopeType: number
  scopeId: number
  grantedAt: string | null
}

export interface AdminUserRow {
  id: number
  username: string
  nickname: string
  status: number
  createdAt: string | null
}
