# 故宫 · 三维游览 ｜ The Forbidden City

**[在线游览 · Live tour ↗](https://ironadd.github.io/gugong-3d/)**　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

从午门沿中轴线看三大殿、后三宫与御花园，切换 28 个机位。<br>
[Fly to the Hall of Supreme Harmony](https://ironadd.github.io/gugong-3d/#taihedian) to inspect the three terraces and double eaves. Follow the central axis north to the Imperial Garden or look back from a corner tower.

[![故宫三维游览 · The Forbidden City](https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/gugong.webp)](https://ironadd.github.io/gugong-3d/)

[午门](https://ironadd.github.io/gugong-3d/#wumen) · [太和殿](https://ironadd.github.io/gugong-3d/#taihedian) · [御花园](https://ironadd.github.io/gugong-3d/#yuhuayuan) · [东北角楼](https://ironadd.github.io/gugong-3d/#northeast)

沿中轴线从天安门、端门走向午门，越过金水桥看三大殿，再向北游览后三宫与御花园。28 个机位还包括四座角楼、景山和北海白塔。

- 午门、神武门、东西两侧城门、端门和天安门共 20 条门道用了带进深的拱券。城墙在门楼处断开，券口两面有拱石和门垛。
- 太和殿补上重檐间的匾额、彩画、瓦垄和四条斜脊上的简化脊兽。三层台基各自生成踏步、御路、栏杆和望柱。
- 模型压缩了宫城与周边的距离。门窗、脊兽和配殿采用简化造型，适合了解空间关系，不能用作测绘、修缮或实地导航依据。

## 游览操作

拖动旋转，滚轮或双指缩放，右键或双指平移。点击建筑查看介绍，点击景点名飞往目标。顶部可切换白天和黄昏，开关标注、旋转与自动巡游。点击左上角标题或按 Home 返回全景，方向键左右切换景点，Esc 关闭介绍并停止巡游。选定景点后可直接复制地址栏链接。

## 本地开发

安装 Node.js 20.19 或更高版本，执行下列命令启动 Vite。

```sh
npm ci
npm run dev
```

运行 `npm test` 检查场景和路线。运行 `npm run build` 会先执行测试，再把静态网页写入 `dist/`。在支持 WebGL 2 的浏览器中打开开发或预览服务器。推送到 main 后，GitHub Actions 会重新构建并部署 Pages。

| 文件 | 用途 |
| --- | --- |
| `src/city.js` | 材质、建筑、街区布局与几何合并 |
| `src/architecture.js` | 曲面瓦垄、檐口封边、柱础和分区实例 |
| `src/gates.js` | 拱券、门垛与城墙开口 |
| `src/places.js` | 景点介绍、标注锚点与取景 |
| `src/navigation.js` | 建筑高度网格及跨景点飞行路线 |
| `src/explorer.js` | 镜头控制、日夜切换、标注避让和按需绘制 |
| `test/scene.test.js` | 真实网格生成、屋底朝向、门道通行和横竖屏飞行测试 |

测试用射线从两个方向沿门道左、中、右三条线检查主要墙体。每种屏幕比例测试 756 条有向路线，沿途根据高度网格抬升相机。测试没有覆盖自由操作时所有可能的角度，也不检验史实精度。

## 授权

项目原创内容采用 [MIT 许可证](LICENSE)。使用或分发时请保留版权和许可声明。Three.js 及其附加组件的声明见 [Three.js 许可](public/THREE-LICENSE.txt)。

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/pingyao-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/pingyao.webp" alt="平遥古城 · Ancient City of Pingyao"><br><strong>平遥古城</strong><br><sub>Ancient City of Pingyao</sub></a><br><a href="https://github.com/ironadd/pingyao-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/fujian-tulou-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/tulou.webp" alt="福建土楼 · He’an Lou"><br><strong>福建土楼</strong><br><sub>He’an Lou</sub></a><br><a href="https://github.com/ironadd/fujian-tulou-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/nanyue-hengshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/nanyue-hengshan.webp" alt="南岳衡山 · Mount Heng, Hunan"><br><strong>南岳衡山</strong><br><sub>Mount Heng, Hunan</sub></a><br><a href="https://github.com/ironadd/nanyue-hengshan-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.
