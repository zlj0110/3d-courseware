# 3D 互动课件

**在线观看：https://zlj0110.github.io/3d-courseware/**

基于 three.js 的 3D 互动网页课件，纯静态网页，无需构建、无需联网（three.js 已放在各课件的 `js/` 里）。

| 课件 | 说明 | 目录 |
|---|---|---|
| **示范课堂数字孪生平台** | 3D 校园 → 楼层 → 教室（虚拟学生）→ 课件全屏 | [`digital-twin/`](digital-twin/index.html) |
| 三角形内角和定理 | 八年级数学 · 定理大厦 3D 互动课件 | [`triangle-angle-sum/`](triangle-angle-sum/index.html) |
| 组合图形的面积 | 五年级数学 · 校园改造指挥部 3D 互动课件 | [`composite-area/`](composite-area/index.html) |
| 纸船和风筝 | 二年级语文 · 山谷溪流友谊之旅 3D 互动课件 | [`paper-boat-kite/`](paper-boat-kite/index.html) |
| 蓝染世界 | 八年级美术 · 靛蓝美术馆策展人计划 3D 互动课件 | [`indigo-gallery/`](indigo-gallery/index.html) |
| Unit 8 More Than a Game | 八年级英语 · 校运会直播间 4×100 m 接力 3D 互动课件 | [`more-than-a-game/`](more-than-a-game/index.html) |
| 让教室成为微光汇聚的星河 | 班主任经验分享 · 夜色校园与星河 3D 互动课件（校园依据渭滨一校建筑平面图用 Blender 建模） | [`classroom-galaxy/`](classroom-galaxy/index.html) |
| 声音的产生与传播 | 初中物理 · 声波实验室 3D 互动课件 | [`sound-lab/`](sound-lab/index.html) |

## 在线访问（GitHub Pages）
已开启 GitHub Pages（main 分支根目录）：`https://zlj0110.github.io/3d-courseware/`。
更新：在 课件\ 下运行 `python .tools/release.py`，再到 发布\完整版-GitHub 里 `git add -A && git commit -m 更新 && git push`。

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
