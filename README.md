# 3D 互动课件

[校园导览](https://zlj0110.github.io/3d-courseware/) · [全部课件](https://zlj0110.github.io/3d-courseware/courses.html)

本站收录 11 份互动课件与数字孪生校园。网页采用静态部署，脚本和媒体随各课件一同发布。

| 课件 | 说明 | 目录 |
|---|---|---|
| **数字孪生校园 · 社团展示导览** | 3D 全景、五层教室分布、社团查询与正门步行路线 | [`digital-twin/`](digital-twin/index.html) |
| 三角形内角和定理 | 八年级数学 · 定理大厦 3D 互动课件 | [`triangle-angle-sum/`](triangle-angle-sum/index.html) |
| 组合图形的面积 | 五年级数学 · 校园改造指挥部 3D 互动课件 | [`composite-area/`](composite-area/index.html) |
| 纸船和风筝 | 二年级语文 · 山谷溪流友谊之旅 3D 互动课件 | [`paper-boat-kite/`](paper-boat-kite/index.html) |
| 蓝染世界 | 八年级美术 · 靛蓝美术馆策展人计划 3D 互动课件 | [`indigo-gallery/`](indigo-gallery/index.html) |
| Unit 8 More Than a Game | 八年级英语 · 校运会直播间 4×100 m 接力 3D 互动课件 | [`more-than-a-game/`](more-than-a-game/index.html) |
| 让教室成为微光汇聚的星河 | 班主任经验分享 · 夜色校园与星河 3D 互动课件（校园依据渭滨一校建筑平面图用 Blender 建模） | [`classroom-galaxy/`](classroom-galaxy/index.html) |
| 声音的产生与传播 | 初中物理 · 声波实验室 3D 互动课件 | [`sound-lab/`](sound-lab/index.html) |
| 课前三分钟 | 教师研修 · 学力课堂的第一个发生点 | [`first-three-minutes/`](first-three-minutes/index.html) |
| 演绎经典，让童心在舞台成长 | 教师研修 · 萌芽剧场 | [`budding-theatre/`](budding-theatre/index.html) |
| 向美而生 以美致远 | 教师研修 · 为孩子铺就人生底色 | [`beauty-in-bloom/`](beauty-in-bloom/index.html) |
| 立足“做中学”，让学生爱上物理 | 教师研修 · 物理教学经验微报告 | [`physics-by-doing/`](physics-by-doing/index.html) |

## 在线访问（GitHub Pages）
已开启 GitHub Pages（main 分支根目录）：`https://zlj0110.github.io/3d-courseware/`。
网站首页直接进入校园导览，原有的 `digital-twin/` 地址继续可用。点击右上角“全部课件”进入 `courses.html`，可按学段筛选和搜索，点击“返回校园”回到导览。新增课件时请在 `courses.html` 中更新入口和封面。

旧二维码的 `/digital-twin/index.html` 和 `/digital-twin/` 会跳转到站点首页。首页使用 `digital-twin/js/guide.js` 和 `digital-twin/css/guide.css`。调整教室或社团数据时请更新脚本中的 `guideData` 及对应场地，并同步更新首页的资源版本号。

## Docker 镜像
每次推送到 main，GitHub Actions 会自动构建镜像并发布到 GitHub 镜像仓库：

```
docker pull ghcr.io/zlj0110/3d-courseware:latest
docker run -d -p 8080:80 ghcr.io/zlj0110/3d-courseware:latest
```
然后浏览器打开 `http://localhost:8080/`。

## 本地打开
直接双击某个课件目录下的 `index.html`（用 Chrome 或 Edge）。

## 操作
← → / 空格 翻页 · M 目录 · 右上角按钮全屏
