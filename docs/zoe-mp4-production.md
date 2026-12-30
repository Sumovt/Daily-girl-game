# Zoe 真人 MP4 動畫製作規格

本文件是 Daily-girl-game 的影片製作藍圖。**目前不包含已生成的 MP4**；影片須在外部 Image-to-Video 服務生成、人工驗收後，再加入 `assets/zoe/`。

## 角色素材與參考圖分工

- 主身份圖：`zoe-portrait-master.jpg`（900×1125）。鎖定 Zoe 的臉、長深棕髮、米白針織上衣、耳環、坐姿、手托臉、辦公室背景及鏡頭。
- 九格表情圖：只用來參考表情，不要把整張九格拼圖當成影片起始畫面。
- 每次生成一條短片；主身份圖始終放在第一個／角色參考欄位。若工具支援多張參考，再加入相應的單格表情裁切。

## 推薦製作流程

1. 先用 Runway 的 image-to-video 工作流程做一條 5 秒低動作 Idle 測試；它的 Gen-4 系列官方介紹強調可用單張參考圖維持角色與場景一致性。若希望使用多張表情參考，可再用 Kling 的 reference-to-video / element consistency 工作流程做同 prompt 對照。
2. 只生成 5 秒、固定鏡頭、微小動作。先不要做轉頭、說話或大幅身體動作。
3. 生成 3 個候選版本，逐格檢查臉部身份、眼睛、牙齒、手、頭髮、衣服、背景和首尾跳動。
4. 選出最穩定的一條作為正式 Idle；保存服務名稱、模型版本、prompt、參考圖順序及輸出檔。
5. 再以同一身份圖和同一設定製作 Wink、Talking、Celebrate。

## Zoe Idle — 第一條影片生成提示詞

### English prompt（建議直接貼入影片生成器）

A photorealistic, locked-off portrait video based exactly on the supplied Zoe reference photograph. Preserve the same adult woman and her exact facial identity, facial proportions, eye shape, nose, lips, skin tone, long dark-brown hairstyle, cream knit sweater, small earrings, seated pose with her cheek resting gently on her hand, and the same warm bright modern office background. Keep the framing, camera angle, lens perspective, lighting, color, and background composition unchanged.

For five seconds, she remains seated in the same pose. Add only very subtle natural breathing and one gentle, anatomically correct blink: both eyelids close smoothly and reopen once, with no change to eye position or face geometry. Her expression stays a soft, friendly closed-mouth smile. Hair and shoulders move almost imperceptibly. The camera is completely static. Realistic live-action footage, natural skin texture, stable face, stable hands, smooth restrained motion. End with nearly the same pose and expression as the opening frame so the clip can loop cleanly. No speech and no audio.

### Negative prompt

Do not change identity, face, age, hairstyle, hair length, clothing, earrings, pose, hand placement, body proportions, office, furniture, plants, window, lighting, camera angle, crop, or background. No head turn, no camera movement, no zoom, no pan, no tilt, no exaggerated smile, no mouth opening, no talking, no wink, no extra blink, no facial warping, no eye drift, no asymmetrical eyes, no teeth distortion, no hand or finger movement, no extra fingers, no flicker, no morphing, no scene transition, no text, no subtitles, no logo, no watermark.

### 建議設定

- Mode: Image-to-Video
- Duration: 5 seconds (若工具不提供 5 秒，選最接近的短片長度)
- Aspect ratio: 4:5 或原圖比例附近；維持網站肖像框比例
- Camera: Static / locked
- Motion strength: Low / subtle
- Audio: Off
- Resolution: 720p 測試；驗收後再輸出最高可用解析度
- Start frame: Zoe 主身份圖
- End frame: 若工具支援，先測試以同一主身份圖作 end frame；若造成臉部跳動，改為不指定 end frame，再於剪輯時處理循環點

## 其餘三條影片提示詞

### Zoe Wink — 2 秒

Use the same exact Zoe identity, wardrobe, pose, framing, lighting and office background as the supplied reference. She maintains a gentle friendly smile, briefly closes only her left eye in one natural playful wink, then reopens it and returns to her original expression. Keep the other eye steady. Static camera, tiny facial motion only, realistic live-action, no head turn, no speaking, no hand movement, no identity drift.

### Zoe Talking — 4 秒

Use the same exact Zoe identity, wardrobe, pose, framing, lighting and office background as the supplied reference. She looks toward the camera and speaks silently with small, natural mouth movements, subtle jaw motion and a warm attentive expression. Keep the head nearly still and preserve the original face geometry. No generated audio, no subtitles, no exaggerated lip movement, no hand movement, no camera movement.

### Zoe Celebrate — 3 秒

Use the same exact Zoe identity, wardrobe, pose, framing, lighting and office background as the supplied reference. Her expression gradually brightens into a genuine happy smile; her eyes become slightly brighter and she gives one tiny appreciative nod while keeping her hand and seated pose stable. The movement is warm, restrained and realistic, like a personal assistant celebrating a completed task. Static camera, no confetti, no text, no scene change, no identity drift.

## 驗收清單

每條影片都必須符合：
- [ ] Zoe 的臉與主身份圖一致，沒有變臉或年齡漂移。
- [ ] 眼睛形狀、瞳孔位置及眨眼方向自然。
- [ ] 嘴唇、牙齒沒有扭曲或閃爍。
- [ ] 手掌、手指和托臉姿勢穩定。
- [ ] 頭髮、衣服、耳環、辦公室背景沒有變形。
- [ ] 構圖和主肖像位置一致，切換影片不會跳位。
- [ ] Idle 首尾可平順循環；若無法無縫，網站以短暫 crossfade 處理。
- [ ] iPad Chrome 可播放，並有靜態 JPG 後備圖。

## 網站整合目標檔名

```
assets/zoe/
  zoe-idle.mp4
  zoe-wink.mp4
  zoe-talking.mp4
  zoe-celebrate.mp4
```

網站用同一個 video 元素切換影片；情境片播放完畢後回到 Idle。影片尚未下載或播放失敗時，顯示 `zoe-portrait.jpg`。建議 MP4 使用 H.264、無音軌、fast-start metadata，並控制檔案大小以照顧 iPad 載入速度。

## 注意

Runway 與 Kling 的功能、模型名稱、輸出時長及帳戶可用性會變動；生成前請以帳戶當下可選項目為準。任何生成式影片都可能出現細微身份或幾何漂移，必須先人工驗收，不應未檢查就放進正式遊戲。
