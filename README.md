# 声音小站

给小朋友连续播放各种声音的静态小站。

用来替代小爱音箱「一次只能播一段」的限制：在手机或平板打开网页，选主题和时长，即可循环播放。

## 本地预览

```bash
cd ~/Documents/coding/for-kids-sounds
python3 -m http.server 5180
```

浏览器打开 <http://localhost:5180>。

## 功能

- 声音主题：烟花、放炮、下雨、小火车、小猫小狗、大海、恐龙、篝火、汽车飞机、小鼓点
- 时长：1 / 3 / 5 / 10 / 30 分钟
- 开始 / 停止、倒计时、音量；切换主题会重置倒计时
- **长氛围循环打底** + 短音效随机叠加（听感更丰满）

## 改内容

- 文案与音效池：[`js/sounds.js`](js/sounds.js)
- 播放逻辑：[`js/app.js`](js/app.js)
- 新音效文件放到 `assets/sounds/`，再在 `sounds.js` 里登记路径

## 部署

本地测通后：

1. 推到 GitHub
2. Netlify Import 仓库
3. Build command 留空，Publish directory 填 `.`

## 已知限制

手机锁屏或切后台后，部分系统会暂停网页音频（尤其 iPhone）。建议播放时保持屏幕常亮；页面会尽量申请 Screen Wake Lock。
