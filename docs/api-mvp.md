# 和·拍 MVP RESTful API

Base URL: `/api/v1`

Enterprise integrations are wrapped behind the REST endpoints in `server/enterprise.ts`.
The frontend should not call DingTalk, organization, calendar, file desensitization, or notification APIs directly.

## 1. 钉钉免登

`POST /auth/dingtalk/login`

Request:

```json
{
  "authCode": "ding-login-code"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "accessToken": "dev-access-token",
    "tokenType": "Bearer",
    "expiresIn": 7200,
    "user": {}
  }
}
```

## 2. 当前用户

`GET /me`

返回当前员工身份、部门、批次、入职天数、引导状态和角色。

## 3. 今日卡片

`GET /cards/today`

返回首页当日应展示的 1 张每日一卡。后端以入职第 1 天作为周一起算，按 7 天循环：周一信息卡、周二同期卡、周三场景卡、周四同期卡、周五场景卡；周末系统静音。若当天情绪轻签为「有点累」或「想躲一会儿」，会降级为静默同期卡，只展示同频状态，不提供发起聊天按钮。周末静音优先级最高。

Query:

```txt
onboardingDays=15
frequency=daily | twice-weekly | pause-7-days
interestTags=靠咖啡续命&interestTags=硬核桌游咖
emotion=orange | blue
```

当返回同期卡时，后端会优先选择和 `interestTags` 有共同兴趣的同期伙伴；没有命中时，再回到默认轮换。

Response:

```json
{
  "date": "2026-06-02",
  "cards": [],
  "policy": {
    "active": true,
    "reason": "按当前权重推送",
    "cadence": "daily",
    "nextPushHint": "明天为你重新计算"
  },
  "weights": {
    "info": 40,
    "peer": 35,
    "scene": 25
  },
  "behavior": {
    "consecutivePeerSkips": 0,
    "consecutiveSceneActs": 0,
    "consecutiveIgnoredDays": 0,
    "noInteractionDays": 0
  }
}
```

推送规则:

- D1 视为周一：信息卡。
- D2 视为周二：同期卡。
- D3 视为周三：场景卡。
- D4 视为周四：同期卡。
- D5 视为周五：场景卡。
- D6-D7 视为周末：系统静音。
- D83-D89 只推时光画卷预览；D90+ 停止主动推送。
- 用户可以在设置里暂停 7 天。

Database:

- Schema: `docs/database-schema.sql`
- Seed: `docs/daily-card-seed.sql`
- Dining location seed: `docs/dining-location-seed.sql`

`GET /peer-card-samples`

返回当前用于首卡展示的 1 条「同期伙伴卡」样本。

```json
{
  "templateId": "peer_card_v1",
  "tags": [
    { "id": "tag-livehouse", "label": "Livehouse", "emoji": "🎵", "category": "娱乐" }
  ],
  "items": [
    {
      "cardId": "CARD_PEER_001",
      "pushDay": 1,
      "totalPeers": 3,
      "jobCategory": "运营类",
      "department": "数据组",
      "nickname": "小张",
      "interests": ["🎵Livehouse", "🐱猫狗双全"],
      "targetUserId": "user_2026_001"
    }
  ]
}
```

## 4. 卡片主操作

`POST /cards/{cardId}/act`

Peer card request can include:

```json
{
  "message": "你好，想认识一下"
}
```

Scene and info cards can send an empty body. The server updates card status to `acted`.

Backend side effects:

- Peer card: sends DingTalk greeting / friend message.
- Scene card: creates or updates DingTalk group invite.
- Info card: creates an event reservation, subscribes the current user, and adds the DingTalk calendar event.

Calendar data can be read back by month:

`GET /calendar/events?month=2026-05`

Response:

```json
{
  "month": "2026-05",
  "items": [
    {
      "id": "calendar-card-3",
      "title": "新青年分享会",
      "date": "2026-05-29",
      "startsAt": "2026-05-29T14:00:00+08:00",
      "endsAt": "2026-05-29T15:00:00+08:00",
      "sourceCardId": "card-3",
      "sourceLabel": "信息卡预约",
      "syncStatus": "synced"
    }
  ]
}
```

## 4.1 吃饭地点与虚拟地图

`GET /dining-locations`

返回午餐搭子可用的吃饭地点库。前端用于在卡片内打开“地点导航”，展示应用内虚拟地图、预计步行时间和碰头路线，不需要跳出到外部地图。

`GET /dining-locations/lookup?location=3号食堂-川渝麻辣香锅`

按场子卡里的 `sceneInfo.location` 查找地点详情。

Response:

```json
{
  "success": true,
  "data": {
    "id": "dining-006",
    "sceneLocation": "3号食堂-川渝麻辣香锅",
    "area": "3号食堂",
    "venue": "川渝麻辣香锅",
    "fullName": "3号食堂 川渝麻辣香锅",
    "floor": "一层中区",
    "zone": "C区",
    "walkingMinutes": 6,
    "crowdHint": "选菜区容易排队",
    "navigationTip": "3 号食堂进门后走到中区热菜档。",
    "mapPoint": { "x": 64, "y": 52 },
    "routeSteps": [
      "沿主通道到 3 号食堂",
      "从中门进入",
      "走到中区热菜档口"
    ]
  }
}
```

## 5. 忽略卡片

`POST /cards/{cardId}/dismiss`

Updates card status to `dismissed`.

## 6. 求助问题列表

`GET /help/questions?scope=all&keyword=&page=1&pageSize=20`

Supported `scope`: `all`, `mine`, `to-answer`.

Response items use the same shape as the C-end Help Box cards:

```json
{
  "id": "help-q-003",
  "title": "下班后有没有硬核桌游发烧友",
  "content": "本人重度桌游爱好者，跑团、血染钟楼、阿瓦隆都玩。",
  "tags": ["硬核桌游咖", "周末生活"],
  "answered": false,
  "backendStatus": "dispatched",
  "dispatchedCount": 3,
  "relevanceHint": "你的兴趣卡片里贴着“硬核桌游咖”的标签",
  "answers": []
}
```

## 6.1 求助盒子样本库

`GET /help/samples`

Returns the sample categories, relevance hint copy, and 26 Help Box questions extracted from `求助盒子.pdf`.

Database seed: `docs/help-box-seed.sql`.

## 7. 发起匿名求助

`POST /help/questions`

Request:

```json
{
  "title": "可选标题",
  "content": "我遇到的问题",
  "leaning": "work",
  "imageUrl": "https://example.com/screenshot.png"
}
```

Supported `leaning`: `life`, `work`, `uncertain`.

If `imageUrl` is provided, the backend desensitizes the image before storing the URL.

## 8. 发布回答

`POST /help/questions/{questionId}/answers`

Request:

```json
{
  "content": "我的解答",
  "isAnonymous": false
}
```

After publishing, the backend sends a notification to the question owner.
