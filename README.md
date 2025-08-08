#### `vscode`插件安装

- prettier
- Tailwind CSS IntelliSense
- eslint

#### 开发须知

- 启动参考`package.json`，浏览器访问地址`http://localhost:5888`
- 必须使用`pnpm`安装依赖，'node'版本要求`>=20`
- 开发前，先熟悉一下`tailwind.config.ts`中的预设
- `useSearchParams`的使用，要么放在`useEffect`中，要么在使用到它的组件外面添加`suspense组件`
- `use server`中使用`import { cookies } from 'next/headers'`代替`js-cookie`这个库获取`cookie`上的属性
- 异步函数后面使用`.catch`捕获错误，不要在前面使用`void`来忽略错误
- 开发时注意`vscode`底部的`TypeScript JSX`和`prettier`是否正常，如果不正常，则会导致`lint`失效，请根据错误信息调整
- `.env`中的变量不带`NEXT_PUBLIC`前缀的，只能在服务端环境中使用，客服端需要用到的变量，请添加`NEXT_PUBLIC`前缀

#### 目录结构规范

```shell
src/
├── apis 接口定义放在这里
│ ├─ ...
├── app 路由（页面、页面级的组件、api）放在这个文件夹下面
│ ├── components 页面级的组件放在这里
│ ├── hooks 页面级的hooks放在这里
│ ├── store 页面级的状态管理放在这里
│ ├── ...
├── components 通用组件放在这个文件夹下面
│ ├── ...
├── config 全局配置放在这里
│ ├── ...
├── hooks 公共hooks放在这里
│ ├── ...
├── images
│ ├── ...
├── stores 全局状态管理放在这里
│ ├── ...
├── styles 全局样式组件
│ ├── ...
├── types 全局类型定义放在这里
│ ├── ...
├── utils 公共工具函数放在这里
│ ├── ...
```

#### commit 规范

> commit 格式如下：`<type>(<scope>): <subject>`
> 例如：`feat: 新增 xxx 功能`
> 更多信息，可以参考[点击查看](https://www.ruanyifeng.com/blog/2016/01/commit_message_change_log.html)

- feat：新功能（feature）。
- fix：修复 bug，可以是 QA 发现的 BUG，也可以是研发自己发现的 BUG。
- docs：文档（documentation）。
- style：格式（不影响代码运行的变动）。
- refactor：重构（即不是新增功能，也不是修改 bug 的代码变动）。
- perf：优化相关，比如提升性能、体验。
- test：增加测试。
- chore：构建过程或辅助工具的变动。
- revert：回滚到上一个版本。
- merge：代码合并。
- sync：同步主线或分支的 Bug。
