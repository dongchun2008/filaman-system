# FilaMan 简体中文版

本仓库在 `codex/zh-cn` 分支维护网页端中文。第一次构建时，从该分支按仓库的[源码构建步骤](../README.md#build-docker-container-yourself)生成镜像。登录后打开 **User Settings → Language → 简体中文**，点击 **Save Profile**。保存后页面会刷新，同一账号在其他浏览器登录时也会读取这项偏好。

主界面词条在 [zh-CN.json](../frontend/src/i18n/zh-CN.json)，英文原文在 [en.json](../frontend/src/i18n/en.json)。第三方插件、外部手册、远程发布说明和用户录入的数据分别由各自的来源提供。

## 升级时更新译文

1. 在中文分支合并目标上游正式版。首次克隆自己的 fork 后，运行 `git remote add upstream https://github.com/Fire-Devils/filaman-system.git` 添加上游。随后用 `git fetch upstream --tags` 获取正式版，再用 `git merge <目标版本标签>` 合并。
2. 在仓库根目录运行以下命令，把最后一个参数替换成**上次已校对的版本标签或提交**。命令会列出新增、删除和原文已改变的词条，并比较当前中英文的键、空译文和变量。检查工具仅需 Node.js。

   ```sh
   node frontend/scripts/check-zh-cn.mjs v3.11.0
   ```

3. 编辑 `frontend/src/i18n/zh-CN.json`。保留键名、`{name}` 等变量及其出现次数，检查英文有改动的旧键是否需要重译。再次运行 `node frontend/scripts/check-zh-cn.mjs`，应显示“待修正 0”。英文用词变化仍需人工复核。
4. 提交译文到同一中文分支，从更新后的源码重新构建镜像。沿用现有实例的配置、数据库和数据卷，并在升级后检查语言设置、料卷页和称重提示。直接使用上游发布的镜像会使用上游自带的语言包。
