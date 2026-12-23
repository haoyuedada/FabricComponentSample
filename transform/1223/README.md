# RNOH 差异包

基线：`@rnoh/react-native-openharmony` 0.77.50，用户提供的本地依赖目录。
修改后：当前仓库 `rnoh/`，`@didi-wyc/react-native-openharmony` 0.7748.1-24。

- `changes.patch`：文本文件的统一 diff，方向为基线 → 当前仓库，可在基线目录用 `git apply --check changes.patch` 检查。
- `files/`：所有新增或修改后的完整文件，包括二进制；路径相对包根目录。
- `file-list.txt`：新增、修改、删除清单，标记二进制。
- `manifest.json`：比较范围、各文件状态及双方 SHA-256；不存在的一侧为 null。

二进制文件不包含在文本 patch 中，需按清单从 `files/` 处理；删除文件也以清单为准。排除构建产物目录、oh_modules、编辑器配置、.DS_Store 和符号链接。此包比较工作区现状，不代表全部差异均由滴滴独立引入，也未验证目标版本兼容性。
