# xiaozhongyaonuli · 每日努力日志

> 一个纯前端的每日记录小工具，浏览器打开 `index.html` 就能用。

把每天的努力、计划、复盘和 todo 写在一个干净的日历里。所有数据保存在浏览器 `localStorage`，可以随时导出为 JSON 文件做备份。

## 特性

- 月历视图：今天高亮，有记录的日期会显示小标记
- 每日日志：输入即自动保存，无需手动点击
- Todo 列表：支持多行输入，可勾选完成、删除
- 数据本地保存：纯前端，无后端，无账号
- 一键导出 / 导入 JSON 备份
- 无依赖、无构建步骤，单文件即可运行

## 快速开始

直接双击 `index.html` 在浏览器打开，或者用任意静态服务器运行：

```bash
# 任选其一
python -m http.server 8000
npx serve .
```

然后访问 http://localhost:8000 。

## 键盘快捷键

| 操作 | 快捷键 |
| ---- | ------ |
| Todo 输入框换行 | `Enter` |
| 添加 Todo | `Ctrl + Enter`（macOS 上也可用 `⌘ + Enter`） |

## 数据存储

- 存储位置：浏览器 `localStorage`
- 存储 key：`daily-effort-log-v1`
- 数据格式示例：

```json
{
  "2026-05-16": {
    "note": "今天完成了……",
    "todos": [
      { "id": "todo-xxx", "text": "读书 30 分钟", "done": false }
    ],
    "updatedAt": "2026-05-16T10:00:00.000Z"
  }
}
```

> `localStorage` 跟当前浏览器和设备绑定。清空浏览器数据、换设备或换浏览器都会丢数据，建议定期使用「导出备份」。

## 数据备份与恢复

- **导出备份**：点击右上角「导出备份」，会下载一个 `daily-effort-backup-YYYY-MM-DD.json` 文件。
- **导入备份**：点击「导入备份」选择之前导出的 JSON 文件，会覆盖当前本地数据。
- 建议把备份文件放到网盘、移动硬盘等位置长期保存。

## 文件结构

```
xiaozhongyaonuli/
├── index.html   # 页面结构
├── styles.css   # 界面样式
├── app.js       # 日历、记录、todo、持久化逻辑
└── README.md
```

## 浏览器兼容

桌面端 Chrome / Edge 最新稳定版均可运行，未做移动端专项适配。

## License

MIT
