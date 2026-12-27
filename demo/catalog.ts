// What the gallery knows about each file in `examples/`: its category, its names in both languages and the extra words
// that find it. `test/demo-catalog.test.mjs` fails when an example has no entry here.

export type Lang = 'en' | 'zh'
export type Text = Record<Lang, string>

export const CATEGORIES = [
  { id: 'actions', name: { en: 'Actions', zh: '操作' } },
  { id: 'forms', name: { en: 'Forms', zh: '表单' } },
  { id: 'overlays', name: { en: 'Overlays & menus', zh: '弹层与菜单' } },
  { id: 'navigation', name: { en: 'Navigation', zh: '导航' } },
  { id: 'layout', name: { en: 'Layout', zh: '布局' } },
  { id: 'data', name: { en: 'Data display', zh: '数据展示' } },
  { id: 'feedback', name: { en: 'Feedback & status', zh: '反馈与状态' } },
  { id: 'agent', name: { en: 'Markdown & agent', zh: 'Markdown 与 Agent' } },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']

export interface Entry {
  /** The file name in `examples/`, without the extension. */
  id: string
  category: CategoryId
  name: Text
  summary: Text
  /** Aliases in both languages, space separated. Matched by search, never shown. */
  keywords: string
}

const entry = (category: CategoryId, id: string, en: string, zh: string, summaryEn: string, summaryZh: string, keywords: string): Entry => ({
  id,
  category,
  name: { en, zh },
  summary: { en: summaryEn, zh: summaryZh },
  keywords,
})

export const ENTRIES: readonly Entry[] = [
  entry('actions', 'button', 'Button', '按钮', 'Six variants, text and icon sizes, including a 44px touch size.', '六种样式，文字和图标尺寸，含 44px 触控尺寸。', 'btn cta 点击 提交'),
  entry('actions', 'button-press-bloom', 'Press bloom', '点击光晕', 'A ring that blooms out from any pressed button. Call installButtonPressBloom once.', '按下任意按钮时向外扩散的光圈。调用一次 installButtonPressBloom 即可。', 'ripple animation effect 波纹 动效 反馈'),
  entry('actions', 'button-group', 'Button group', '按钮组', 'Buttons joined into one control.', '把多个按钮连成一个控件。', 'segmented split 分段 组合按钮'),
  entry('actions', 'toggle-group', 'Toggle', '切换按钮', 'A pressed button, alone or in a group.', '可保持按下状态的按钮，可单个或成组使用。', 'toggle group segmented 分段控制 开关按钮'),
  entry('actions', 'standard-action-button', 'Action button', '操作按钮', 'Toned button with icon and loading states.', '带色调、图标和加载状态的按钮。', 'loading submit tone 加载中'),
  entry('actions', 'correction-button', 'Correction button', '纠正按钮', 'Offers to correct or repair something, in three tones.', '提示纠正或修复，分三种语气。', 'repair warning fix 修复 修正 提案'),
  entry('actions', 'header-action-button', 'Header action', '页头动作按钮', 'The actions of an app header in four accents, with monitor statuses and group dividers.', '应用页头的动作按钮，四种强调色，带监控状态和分组分隔线。', 'toolbar header nav divider 工具栏 顶栏 导航 分隔'),
  entry('actions', 'action-emphasis', 'Action emphasis', '操作强调', 'A glowing edge and a sheen for a call to action. Class names only, around any button.', '主要操作的发光边缘和光带。只提供类名，套在任意按钮外。', 'glow highlight sheen 强调 光效 发光'),
  entry('actions', 'responsive-overflow-actions', 'Overflow actions', '溢出操作栏', 'Actions that fold into a menu when the row is narrow.', '行宽不够时，操作自动收进菜单。', 'toolbar responsive more 工具栏 更多 折叠 响应式'),
  entry('actions', 'demo-bar', 'Demo bar', '演示工具条', 'Says a page is a demo, with links and actions; it collapses to one button. mountDemoBar adds it from plain code.', '说明当前页面是演示版，带链接和操作，可收起为一个按钮。mountDemoBar 可在普通脚本里挂载。', 'banner web demo toolbar notice 横幅 在线演示 提示条'),
  entry('actions', 'demo-tour', 'Demo tours', '演示导览', 'The guided tours of a web demo, with search, catalogs, levels and tags.', '网页演示的导览列表，带搜索、分类、级别和标签。', 'guided tour onboarding search catalog tags 引导 流程 搜索 分类 标签'),
  entry('actions', 'back-to-top-button', 'Back to top', '回到顶部', 'Appears after scrolling a container. Pass label to translate it.', '容器滚动后出现。传入 label 可翻译文字。', 'scroll 滚动 返回顶部'),

  entry('forms', 'input', 'Input', '输入框', 'Single-line field with invalid and disabled states.', '单行输入，含校验错误和禁用状态。', 'text field textbox 文本框'),
  entry('forms', 'textarea', 'Textarea', '多行输入框', 'Multi-line field that grows with its content.', '随内容自动长高的多行输入。', 'multiline 文本域'),
  entry('forms', 'search-input', 'Search input', '搜索框', 'Search field with a leading icon and an optional trailing control.', '带前置图标和可选尾部控件的搜索框。', 'find filter 查找 过滤'),
  entry('forms', 'input-otp', 'One-time code', '验证码输入', 'A code in separate slots. Needs the optional input-otp peer.', '分格输入验证码。需要可选依赖 input-otp。', 'otp pin verification 短信 验证码'),
  entry('forms', 'checkbox', 'Checkbox', '复选框', 'Checked, indeterminate and disabled states.', '选中、半选和禁用状态。', 'check multi 多选 勾选'),
  entry('forms', 'switch', 'Switch', '开关', 'On or off, in two sizes.', '开或关，两种尺寸。', 'toggle 切换'),
  entry('forms', 'text-switch', 'Text switch', '文字开关', 'A switch that names its state in the thumb.', '在滑块上写出当前状态的开关。', 'toggle 开关 切换'),
  entry('forms', 'radio-group', 'Radio group', '单选组', 'One choice among several.', '多个选项里选一个。', 'radio single choice 单选框'),
  entry('forms', 'slider', 'Slider', '滑块', 'One or more thumbs on a track.', '轨道上的一个或多个滑块。', 'range 范围 音量'),
  entry('forms', 'select', 'Select', '选择器', 'Listbox with groups and labels.', '带分组和标题的下拉列表。', 'dropdown listbox picker 下拉框 下拉选择'),
  entry('forms', 'native-select', 'Native select', '原生选择框', 'The browser select, styled.', '套用样式的浏览器原生 select。', 'dropdown 下拉框'),
  entry('forms', 'combobox', 'Combobox', '组合框', 'A filtered list behind an input. Needs the optional @base-ui/react peer.', '输入时过滤列表。需要可选依赖 @base-ui/react。', 'autocomplete typeahead 自动补全 联想 下拉 搜索选择'),
  entry('forms', 'label', 'Label', '标签文字', 'Field name bound to its control.', '与控件绑定的字段名称。', 'form 字段名'),
  entry('forms', 'field', 'Field', '表单字段', 'Label, control and description in one layout.', '名称、控件和说明的统一排版。', 'form description 说明'),
  entry('forms', 'form', 'Form', '表单', 'react-hook-form fields with labels and errors. Needs the optional react-hook-form peer.', '基于 react-hook-form 的字段、名称和错误提示。需要可选依赖 react-hook-form。', 'validation 校验 提交'),
  entry('forms', 'field-row', 'Field row', '字段行', 'A label over any control, with a hint or an error linked to it.', '控件上方是名称，下方是提示或错误，并与控件关联。', 'label hint error wrapper 标签 提示 错误'),
  entry('forms', 'text-field', 'Text field', '文本字段', 'A labelled text input with a hint or an error.', '带名称的文本输入，附提示或错误。', 'input text textbox 输入框 文本框'),
  entry('forms', 'select-field', 'Select field', '选择字段', 'A labelled native select with a hint or an error.', '带名称的原生下拉选择，附提示或错误。', 'dropdown select native 下拉 选择'),
  entry('forms', 'fieldset-card', 'Fieldset card', '字段组卡片', 'A bordered group of fields under a legend.', '一组带边框的字段，顶部是图例。', 'fieldset legend group section 字段组 分组 图例'),
  entry('forms', 'mention-textarea', 'Mention textarea', '提及输入框', 'A textarea whose @ mentions delete as a whole. The app supplies the picker.', '@ 提及整体删除的多行输入框，候选列表由应用提供。', 'at composer path reference ime 引用 输入框 艾特'),
  entry('forms', 'remote-input-field', 'Remote input field', '远程输入框', 'A field with floating controls for text sent from another device.', '带浮动控件的输入框，接收其他设备发来的文字。', 'phone qr voice haginput 手机 扫码 二维码 语音'),

  entry('overlays', 'command-palette', 'Command palette', '命令面板', 'A searchable, grouped list of commands in a dialog, with recent choices and scope prefixes.', '弹窗里可搜索的分组命令列表，带最近使用和前缀筛选。', 'command menu search cmd k 快速跳转 搜索 指令'),
  entry('overlays', 'dialog', 'Dialog', '对话框', 'Modal with header and footer. Pass closeLabel to translate it.', '带页眉页脚的模态框。传入 closeLabel 可翻译文字。', 'modal popup 弹窗 弹框 模态框'),
  entry('overlays', 'alert-dialog', 'Alert dialog', '警告对话框', 'Confirmation that needs an answer.', '必须作出选择的确认框。', 'modal popup confirm 弹窗 确认 弹框'),
  entry('overlays', 'confirm-dialog', 'Confirm dialog', '确认对话框', 'A yes or no question with an optional don\'t-remind-again.', '是或否的提问，可附带“不再提醒”。', 'modal popup 弹窗 确认框'),
  entry('overlays', 'sheet', 'Sheet', '侧边面板', 'Side panel that opens from any edge.', '从任意一侧滑出的面板。', 'drawer panel modal 抽屉 弹窗 滑出'),
  entry('overlays', 'drawer', 'Drawer', '抽屉', 'Draggable panel from any edge. Needs the optional vaul peer.', '可拖动的边缘面板。需要可选依赖 vaul。', 'sheet bottom panel 底部弹出 滑出'),
  entry('overlays', 'popover', 'Popover', '气泡卡片', 'Floating panel anchored to a trigger.', '锚定在触发元素上的浮层。', 'floating 浮层 弹出框'),
  entry('overlays', 'hover-card', 'Hover card', '悬停卡片', 'A preview that opens on hover.', '悬停时打开的预览。', 'preview floating 浮层 预览'),
  entry('overlays', 'tooltip', 'Tooltip', '工具提示', 'Short hint on hover or focus.', '悬停或聚焦时的简短提示。', 'hint 提示 气泡'),
  entry('overlays', 'inline-help-tooltip', 'Inline help', '行内帮助', 'A help icon that explains the label next to it.', '用帮助图标解释旁边的名称。', 'help question hint 问号 提示'),
  entry('overlays', 'disabled-tooltip-wrapper', 'Disabled reason', '禁用原因提示', 'Keeps the reason a control is disabled reachable by keyboard.', '让键盘用户也能读到控件被禁用的原因。', 'tooltip accessibility 无障碍 提示'),
  entry('overlays', 'dropdown-menu', 'Dropdown menu', '下拉菜单', 'Items, checkbox and radio items, submenus and shortcuts.', '菜单项、勾选和单选项、子菜单与快捷键。', 'actions 操作菜单'),
  entry('overlays', 'context-menu', 'Context menu', '右键菜单', 'Actions on right click.', '右键时出现的操作。', 'right click 上下文菜单'),
  entry('overlays', 'image-lightbox', 'Image lightbox', '图片灯箱', 'Full screen viewer with zoom and paging. Pass labels to translate it.', '全屏看图，支持缩放和翻页。传入 labels 可翻译文字。', 'preview zoom gallery 预览 放大 看图'),

  entry('navigation', 'project-list-header', 'Project list header', '项目列表页头', 'The title, new-project button and collapse button above a project list.', '项目列表上方的标题、新建按钮和收起按钮。', 'sidebar title add collapse 侧边栏 标题 新建 收起'),
  entry('navigation', 'header-saga-status', 'Header Saga status', '页头 Saga 状态', 'A header button with a count, opening the unfinished Sagas by project. Import header-saga-status.css.', '带数量角标的页头按钮，按项目列出未完成的 Saga。需要引入 header-saga-status.css。', 'popover badge filter toolbar 弹层 角标 筛选 页头'),
  entry('navigation', 'tabs', 'Tabs', '标签页', 'Default and line lists, horizontal or vertical.', '默认和线条两种样式，横向或纵向。', 'tab 选项卡'),
  entry('navigation', 'tab-panel-fixed', 'Tab panel', '固定标签面板', 'A fixed tab strip over content that fills the rest. Needs the optional framer-motion peer.', '固定的标签栏，内容占满剩余空间。需要可选依赖 framer-motion。', 'tabs 选项卡'),
  entry('navigation', 'breadcrumb', 'Breadcrumb', '面包屑', 'Where the page sits.', '表示当前页面所在位置。', 'path 路径'),
  entry('navigation', 'pagination', 'Pagination', '分页', 'Previous, next and page links.', '上一页、下一页和页码。', 'pager 翻页 页码'),
  entry('navigation', 'menubar', 'Menubar', '菜单栏', 'A row of menus.', '一排菜单。', 'menu 菜单'),
  entry('navigation', 'navigation-menu', 'Navigation menu', '导航菜单', 'Site links with a panel.', '带展开面板的站点链接。', 'navbar 导航栏 菜单'),
  entry('navigation', 'sidebar', 'Sidebar', '侧边栏', 'A collapsible side panel. Ctrl or Cmd + B toggles it.', '可收起的侧栏，Ctrl 或 Cmd + B 切换。', 'aside nav 导航 菜单'),
  entry('navigation', 'choice-rail', 'Choice rail', '选项条', 'As many chips as fit, the whole list in a dropdown.', '放得下的选项直接排开，完整列表在下拉里。', 'chips filter segmented 筛选 标签'),

  entry('layout', 'card', 'Card', '卡片', 'Header, action, content and footer slots in two sizes.', '页眉、操作、内容和页脚插槽，两种尺寸。', 'container 容器'),
  entry('layout', 'hagi-panel', 'Panel', '面板', 'A titled section with actions.', '带标题和操作的区块。', 'section 区块 容器'),
  entry('layout', 'settings-card', 'Settings card', '设置卡片', 'Settings rows with a label, a hint and a control.', '一行行带名称、提示和控件的设置项。', 'preferences row 设置项 偏好'),
  entry('layout', 'settings-page-header', 'Settings page header', '设置页页眉', 'The description of a settings tab, with its Save and Cancel actions.', '设置标签页的说明文字，可带保存和取消等操作。', 'intro description actions 说明 页眉 操作'),
  entry('layout', 'accordion', 'Accordion', '手风琴', 'Sections that open one at a time, with a morphing chevron.', '一次展开一节，箭头随状态变形。', 'collapse faq 折叠面板'),
  entry('layout', 'collapsible', 'Collapsible', '可折叠区域', 'Content that opens and closes.', '可展开和收起的内容。', 'collapse expand 折叠 展开'),
  entry('layout', 'scroll-area', 'Scroll area', '滚动区域', 'Scrolling region with a styled bar.', '滚动条带样式的滚动区域。', 'scrollbar 滚动条'),
  entry('layout', 'separator', 'Separator', '分隔线', 'Horizontal or vertical rule.', '水平或垂直分隔线。', 'divider hr 分割线'),
  entry('layout', 'resizable', 'Resizable', '可拖拽分栏', 'Panels with a drag handle. Needs the optional react-resizable-panels peer.', '带拖动手柄的分栏。需要可选依赖 react-resizable-panels。', 'split pane 分屏 调整大小'),

  entry('data', 'table', 'Table', '表格', 'Rows and columns that scroll sideways when narrow.', '行列数据，窄屏时横向滚动。', 'grid list 列表'),
  entry('data', 'proposal-name-section', 'Proposal name', '提案名称', 'A proposal name with its folder and the state of its files.', '提案名称、所在目录和文件状态。', 'openspec idea files 想法 文件缺失'),
  entry('data', 'badge', 'Badge', '徽标', 'Status labels, including validation colors.', '状态标签，含校验配色。', 'tag chip label 标签 状态'),
  entry('data', 'avatar', 'Avatar', '头像', 'Image or fallback, with a badge and a group count.', '图片或占位内容，可带角标和人数。', 'user 用户'),
  entry('data', 'letter-avatar', 'Letter avatar', '字母头像', 'Initials derived from a name.', '由名称生成首字母头像。', 'initials user 首字母'),
  entry('data', 'hero-avatar', 'Hero avatar', 'Hero 头像', 'A custom picture, a sprite cell, a glyph or a fallback in one frame.', '自定义图片、精灵图单格、图标或兜底内容，共用一个头像框。', 'sprite portrait hero 英雄 精灵图 头像框'),
  entry('data', 'hero-avatar-thumbnail-tile', 'Hero avatar tile', 'Hero 头像缩略格', 'A square avatar choice with a preview card, loaded as it scrolls into view.', '方形头像选项，悬停显示预览卡，滚动到可见区域时才加载。', 'thumbnail picker lazy viewport 缩略图 懒加载 预览 头像'),
  entry('data', 'avatar-series-card', 'Avatar series card', '头像系列卡', 'A series of avatars as one selectable card with a cover of four.', '把一组头像做成可选中的卡片，封面展示其中四个。', 'collection cover gallery 系列 分组 头像'),
  entry('data', 'sprite-icon', 'Sprite icon', '精灵图标', 'One square cell of a sprite sheet, at a pixel size or filling its box.', '精灵图里的一格方形图标，可按像素指定大小，也可填满容器。', 'cat head sheet sprite 猫头 雪碧图'),
  entry('data', 'icon-group-browser', 'Icon group browser', '图标分组浏览', 'A large icon library browsed one group at a time, with a summary line.', '按组翻看大量图标，下方显示当前选择。', 'cat library picker pager 猫头 猫组 分页 图标库'),
  entry('overlays', 'icon-picker-dialog', 'Icon picker', '图标选择对话框', 'Picks one icon of a grouped library, with random and confirm.', '从分组图标库中选一个，支持随机和确认。', 'cat dialog choose random 猫头 选择 弹窗 对话框'),
  entry('data', 'project-avatar', 'Project avatar', '项目头像', 'A project as a ringed circle: a picture, an image over initials, or initials.', '带项目色圆环的头像：图标、叠在首字母上的图片，或首字母。', 'project initials color selector 项目 首字母 色块'),
  entry('data', 'repository-icon', 'Repository icon', '仓库图标', 'Text, an image or a glyph for a repository, all in the same box.', '仓库的文字、图片或图标，尺寸一致。', 'repo monospec lucide emoji 仓库 图标'),
  entry('data', 'repository-status-indicator', 'Repository status', '仓库状态', 'Dirty and sync marks of a repository, and the line shown when there is no status.', '仓库的改动和同步标记，以及没有状态时的提示行。', 'git branch dirty ahead behind sync 分支 同步 领先 落后 改动'),
  entry('data', 'repository-change-marker', 'Change marker', '变更标记', 'Changed or unchanged, as a badge or a dot.', '以徽章或圆点表示有无改动。', 'git dirty badge dot repository 仓库 改动 圆点 徽章'),
  entry('data', 'repository-sync-lane', 'Sync lane', '同步泳道', 'A local branch against its remote, with the ahead and behind counts on the line between. Import repository-sync-lane.css.', '本地分支与远端分支对照，中间的连线标出领先和落后数。需要引入 repository-sync-lane.css。', 'git branch remote ahead behind repository 仓库 分支 远端 领先 落后'),
  entry('data', 'version-display', 'Version chip', '版本号', 'A version as text, or a chip with a pulsing ring and particles when an update waits.', '纯文本版本号，或有更新时带脉冲能量环和粒子的标签。', 'update release badge 更新 升级 能量环 粒子'),
  entry('data', 'release-notes-list', 'Release notes', '发布说明', 'Features and fixes by repository, long sections collapsed.', '按仓库列出功能和修复，长列表先收起。', 'changelog commits version 更新日志 提交 版本'),
  entry('feedback', 'firework', 'Sparkle', '烟花闪光', 'A decorative sparkle pinned on a corner in a festive theme.', '节日主题里贴在角上的装饰闪光。', 'firework lunar new year 新年 春节 装饰'),
  entry('forms', 'profile-avatar-settings', 'Profile avatar', '个人头像', 'Upload by click or drop, with preview, removal and an unsaved draft.', '点击或拖放上传，带预览、移除和未保存草稿。', 'upload image dropzone 上传 图片 拖放 账户'),
  entry('forms', 'agent-type-filter-bar', 'Agent type filter', '代理类型筛选', 'Filter pills that wrap into evenly filled rows.', '筛选胶囊，换行时各行数量均衡。', 'pill chip filter tag 胶囊 标签 过滤 换行'),
  entry('navigation', 'header-mobile-qr-code', 'Open on a phone', '手机扫码打开', 'A header button whose card shows a QR code of the page.', '页头按钮，悬停显示本页二维码。', 'qr mobile scan 二维码 扫码 移动端'),
  entry('navigation', 'rotating-mark', 'Rotating mark', '轮换标志', 'A logo slot that crossfades to another picture now and then.', '隔一段时间淡入淡出换图的标志位。', 'logo brand crossfade cat 品牌 图标 猫头 轮播'),
  entry('navigation', 'layout-switcher', 'View switcher', '视图切换', 'A drawer of views, each with a miniature and a storyboard of how it opens.', '视图抽屉，每个视图带缩略图和打开过程的分镜。', 'layout drawer preview storyboard 布局 抽屉 预览 分镜 看板'),
  entry('navigation', 'roving-focus', 'Roving focus', '方向键漫游焦点', 'One Tab stop for a toolbar or list; the arrow keys move inside it.', '工具栏或列表只占一个 Tab 停靠点，内部用方向键移动。', 'keyboard toolbar tabindex arrow 键盘 无障碍 工具栏'),
  entry('data', 'droplet-icon', 'Level glyph', '水位图标', 'A glyph filled from the bottom to a remaining level.', '按剩余量从下往上填充的图标。', 'hydration water droplet fill 喝水 水滴 液位'),
  entry('feedback', 'hydration-reminder-chip', 'Break reminder', '休息提醒', 'A chip with the time left, a status card on hover and the reminder on click.', '显示剩余时间的胶囊，悬停看状态，点击出提醒。', 'hydration water popover 喝水 水分 提醒 胶囊'),
  entry('feedback', 'super-commit-run-strip', 'Commit run strip', '提交进度条', 'Follows a requested commit run to its hand-over, then folds away.', '跟随一次提交请求直到交接，然后收起。', 'git super commit progress 进度 提交'),
  entry('actions', 'ai-commit-ready-cue', 'Commit ready cue', '提交就绪提示', 'One sweep round a button when it gains something to commit.', '按钮有内容可提交时绕边扫光一次。', 'git ai sweep highlight 扫光 高亮 提交'),
  entry('overlays', 'shortcut-help-dialog', 'Shortcut help', '快捷键帮助', 'A dialog of keyboard shortcuts by group.', '按分组列出快捷键的对话框。', 'keyboard hotkey cheatsheet 键盘 热键'),
  entry('overlays', 'commit-exclusions-drawer', 'Commit exclusions', '提交排除列表', 'A drawer that ticks which repositories to leave out.', '勾选要排除哪些仓库的抽屉。', 'git exclude repository checklist 仓库 排除'),
  entry('data', 'git-repository-list', 'Git repository list', 'Git 仓库列表', 'Repositories with sync state, batch selection and search.', '带同步状态、批量选择和搜索的仓库列表。', 'git repo branch sync 分支 同步 批量'),
  entry('data', 'git-changed-files', 'Changed files', '变更文件', 'Changed files with a kind spectrum, staged filter and sorting.', '变更文件列表，带类型色条、暂存过滤和排序。', 'git status staged diff 暂存 状态 修改'),
  entry('data', 'git-repository-brief', 'Repository summary', '仓库摘要', 'One repository with its sync actions, disabled reasons and batch results.', '单个仓库的同步操作、禁用原因和批量结果。', 'git push pull rebase commit 推送 拉取 变基 提交'),
  entry('actions', 'option-toggle', 'Option toggle', '选项切换', 'A group of buttons with exactly one pressed.', '一组按钮，恰好一个处于按下状态。', 'segmented view switch 分段 视图'),
  entry('data', 'file-diff-page', 'Diff page header', '差异页头', 'Path, status, line totals and view toggles of a one-file diff page, with its state messages.', '单文件差异页的路径、状态、行数统计和视图开关，以及状态提示。', 'diff git header retry 差异 对比 页头 重试'),
  entry('data', 'global-view-card', 'All-projects card', '全部项目卡片', 'The card at the head of a project list that stands for every project.', '项目列表顶部代表所有项目的卡片。', 'project list sessions global 项目列表 所有会话 全局视图'),
  entry('data', 'theme-icon', 'Theme icon', '主题图标', 'The glyph of a theme by its token, or a tinted glyph of your own.', '按标识绘制主题图标，或用自带色调的图标代替。', 'season svg glyph 季节 图标 字形 主题'),
  entry('data', 'theme-swatch-preview', 'Swatch preview', '色板预览', 'A miniature interface drawn from four colours.', '用四个颜色画出的迷你界面。', 'theme color palette thumbnail 主题 配色 缩略图'),
  entry('data', 'theme-summary-strip', 'Theme summary', '主题摘要条', 'The selected theme in one row: swatch, name, family and mode.', '一行显示当前主题：色板、名称、主题族和亮暗。', 'theme current previewing 主题 当前 预览'),
  entry('data', 'theme-family-card', 'Theme family card', '主题族卡片', 'A light and a dark half that are each a button, with a favorite star.', '亮暗两半各是一个按钮，带收藏星标。', 'theme picker favorite light dark 主题 选择 收藏 亮色 暗色'),
  entry('data', 'theme-preview-card', 'Theme preview card', '主题预览卡', 'A theme as a miniature app window, with its name and mode.', '用迷你应用窗口展示主题，附名称和亮暗。', 'theme gallery thumbnail 主题 画廊 缩略图'),
  entry('data', 'saga-worker-group-card', 'Saga worker group', 'Saga 工作组卡', 'A Saga\'s sessions as one card: goal, progress, stacked avatars and status counts.', '把一个 Saga 的会话收成一张卡：目标、进度、叠放头像和状态计数。', 'session list group stack 会话 分组 堆叠 工作组'),
  entry('data', 'loop-group-card', 'Loop group', '循环分组卡', 'A Loop as one row of a session list, with its attention badge and sessions.', '会话列表中的一个循环：状态徽章和它的会话。', 'session list group round attention 会话 分组 循环 轮次 待处理'),
  entry('data', 'skill-icon', 'Skill icon', '技能图标', 'A skill\'s picture beside its name, or its initials when it has none or the picture fails.', '技能旁显示它的图片。没有图片，或图片加载失败时，显示首字母。', 'skill picture avatar icon 技能 图片 头像'),
  entry('data', 'item', 'Item', '列表项', 'A row with content and actions.', '一行内容加操作。', 'row list 行'),
  entry('data', 'kbd', 'Kbd', '按键', 'Keyboard keys.', '键盘按键样式。', 'keyboard shortcut 快捷键 键盘'),
  entry('data', 'shortcut-keys', 'Shortcut keys', '快捷键', 'One shortcut as keycaps, in macOS or Ctrl notation.', '把一个快捷键显示成按键帽，支持 macOS 和 Ctrl 两种写法。', 'keyboard kbd hotkey 按键 键盘'),
  entry('data', 'rolling-number', 'Rolling number', '滚动数字', 'A number that rolls to its new value without moving its neighbours. Needs the optional framer-motion peer.', '数字滚动到新值，不挤动旁边内容。需要可选依赖 framer-motion。', 'counter animation 计数器 动效'),
  entry('data', 'morph-icon', 'Morph icon', '变形图标', 'A glyph that morphs once when its state changes. Needs the optional morphicons peer.', '状态变化时变形一次的图标。需要可选依赖 morphicons。', 'icon animation 图标 动效'),

  entry('feedback', 'progress-ring', 'Progress ring', '进度环', 'The circular share of done items, with one cue when it rises. Import progress-ring.css.', '圆环显示完成比例，进度上升时播放一次提示。需要引入 progress-ring.css。', 'ring circle done 圆环 完成度'),
  entry('feedback', 'running-border-highlight', 'Running highlight', '运行中高亮', 'A soft wash behind a row whose work is running; two pulses, then still.', '正在运行的行背后的柔和光晕，脉冲两次后静止。', 'glow running session border 光晕 运行 会话'),
  entry('feedback', 'project-running-indicator', 'Running count', '运行数量指示', 'How much of a project is running, as a pill or a badge on its avatar.', '项目正在运行的数量，胶囊或头像角标两种形式。', 'badge running sessions pulse project 运行中 角标 会话数 项目'),
  entry('feedback', 'saga-progress-meter', 'Saga progress', 'Saga 进度条', 'Done, blocked and pending items as segments. Import saga-progress.css.', '用分段表示完成、受阻和待办的条目。需要引入 saga-progress.css。', 'segmented progressbar blocked 分段 进度 受阻'),
  entry('feedback', 'saga-state-chip', 'Saga state', 'Saga 状态芯片', 'A recorded state as an icon and a word.', '用图标和文字表示记录下来的状态。', 'status chip badge draft planned paused 状态 徽章 草稿 计划 暂停'),
  entry('feedback', 'saga-status-row', 'Saga row', 'Saga 状态行', 'One Saga with its ring, meter and goal, or the reason it cannot be read.', '一个 Saga 的进度环、进度条和目标，或无法读取的原因。', 'list item stale goal 列表 目标 过期'),
  entry('data', 'scheduled-message-marker', 'Scheduled marker', '定时消息标记', 'A clock, the earliest due time and a count for messages waiting to be sent.', '时钟、最早发送时间和数量，标记等待发送的消息。', 'schedule clock queue timer 定时 队列 时间'),
  entry('data', 'timestamp', 'Time formats', '时间格式化', 'Relative, compact and full times in any locale, with no date library.', '任意语言的相对、紧凑和完整时间，不依赖日期库。', 'relative time ago date format intl 相对时间 日期 多久前'),
  entry('data', 'trigger-hue', 'Trigger hue', '触发器颜色槽位', 'A stable colour slot from an id; the app defines the colours.', '由 id 得出稳定的颜色槽位，颜色由应用定义。', 'color hash cadence gradient 颜色 哈希 渐变'),
  entry('layout', 'use-roomy-density', 'Roomy density hook', '宽屏密度 Hook', 'useRoomyDensity: true from 128rem, for values a stylesheet cannot reach.', 'useRoomyDensity：128rem 起为真，用于样式表够不到的数值。', 'media query breakpoint 3xl responsive 媒体查询 断点 响应式'),
  entry('feedback', 'use-document-visibility', 'Page visibility hook', '页面可见性 Hook', 'useDocumentVisibility: rest timers while the page is hidden.', 'useDocumentVisibility：页面隐藏时让定时器休息。', 'visibilitychange hidden tab pause 标签页 隐藏 暂停'),
  entry('feedback', 'remote-input-arrival', 'Remote text arrival', '远程文字到达', 'The one-off cue on a field when text arrives from another device.', '其他设备的文字到达时，输入框上的一次性提示动效。', 'animation phone haginput 动画 手机'),
  entry('feedback', 'meter', 'Meter', '条形计量', 'A bar or a stacked bar with a rolling figure. Import meter.css.', '单条或堆叠条形，配滚动数字。需要引入 meter.css。', 'bar gauge bullet stacked count up 条形图 占比 计数'),
  entry('data', 'stat-readout', 'Stat readout', '数值读数', 'A figure with its glyph, caption, notch gauge and change cue. Import stat-readout.css.', '带图标、说明、刻度条和变化提示的数值。需要引入 stat-readout.css。', 'kpi metric card gauge 指标 卡片 刻度'),
  entry('layout', 'flip-list', 'Flip list', '滑动重排列表', 'Rows slide to their new places when the order changes.', '顺序变化时，各行滑到新位置。', 'reorder sort animation 排序 动画'),
  entry('navigation', 'section-nav', 'Section nav', '章节导航条', 'A sticky row of chips that follows the section being read.', '吸顶的章节标签，跟随当前阅读位置。', 'scrollspy anchor jump 锚点 跳转 目录'),
  entry('forms', 'use-composed-input', 'Input method state', '输入法组合状态', 'A hook that knows when an input method is composing.', '判断输入法是否正在组字的 Hook。', 'ime composition pinyin hook 拼音 中文输入'),
  entry('feedback', 'alert', 'Alert', '提示条', 'Inline message, default or destructive.', '页面内提示，默认或危险样式。', 'banner warning error 警告 横幅'),
  entry('feedback', 'toaster', 'Toaster', '轻提示', 'Toasts with a tone rail and lifetime line. Needs the optional sonner peer.', '带色条和倒计时线的弹出提示。需要可选依赖 sonner。', 'toast notification snackbar message 通知 消息'),
  entry('feedback', 'progress', 'Progress', '进度条', 'Determinate progress bar.', '确定进度的进度条。', 'loading bar 加载'),
  entry('feedback', 'spinner', 'Spinner', '加载指示器', 'Loading indicator. Pass label to translate it.', '加载中指示。传入 label 可翻译文字。', 'loading 加载中 转圈'),
  entry('feedback', 'skeleton', 'Skeleton', '骨架屏', 'Placeholder while content loads.', '内容加载前的占位。', 'loading placeholder 加载 占位'),
  entry('feedback', 'empty', 'Empty', '空状态', 'Empty state with title, text and action.', '带标题、文字和操作的空状态。', 'no data 暂无数据'),
  entry('feedback', 'action-empty-state', 'Empty with actions', '带操作的空状态', 'Icon, title, text and up to two actions in a dashed panel.', '虚线面板里放着图标与标题，下面是说明文字，最多可有两个操作。', 'no data empty gallery library 暂无数据 空列表 操作'),
  entry('feedback', 'view-standby', 'View standby', '视图等待', 'Loading stage with its own entrance and exit.', '自带进场和退场的加载画面。', 'loading 加载页 过渡'),

  entry('agent', 'markdown', 'Markdown', 'Markdown 渲染', 'GFM, CJK emphasis, alerts and highlighted code. Import markdown.css once.', 'GFM、中日韩强调、提示块和代码高亮。引入一次 markdown.css。', 'md code highlight 代码高亮 富文本'),
  entry('agent', 'mermaid-diagram', 'Mermaid diagram', 'Mermaid 图表', 'A themed diagram with an enlarged viewer. Needs the optional hagilight-mermaid peer and mermaid.css.', '跟随主题的图表，可放大查看。需要可选依赖 hagilight-mermaid 和 mermaid.css。', 'chart flowchart 流程图'),
  entry('agent', 'agent-avatar', 'Agent avatar', 'Agent 头像', 'The icon of an agent, with a queued or completed mark.', 'Agent 图标，带排队或完成标记。', 'ai bot 头像'),
  entry('agent', 'thinking-block', 'Thinking block', '思考块', 'A collapsed line of reasoning that opens to Markdown.', '收成一行的推理过程，展开后按 Markdown 显示。', 'reasoning ai 推理'),
  entry('agent', 'tool-calls', 'Tool calls', '工具调用', 'One line per call, with its result and a detail dialog.', '每次调用一行，带结果和详情弹窗。', 'ai ledger log 记录'),
  entry('agent', 'agent-work-list', 'Agent work', 'Agent 任务列表', 'The subagents and monitors a run is waiting on.', '一次运行正在等待的子 Agent 和监控。', 'subagent monitor task 子代理 监控'),
  entry('agent', 'trace', 'Trace', '执行轨迹', 'Lines of what an agent did, some collapsible.', 'Agent 做过的事逐行列出，部分可折叠。', 'log timeline steps 日志 时间线'),
  entry('agent', 'todo-list', 'Task list', '任务清单', 'An agent\'s tasks with progress and the running one. Import todo-list.css.', 'Agent 的任务、进度和正在执行的一项。需要引入 todo-list.css。', 'todo plan checklist 待办 计划 进度'),
  entry('agent', 'tool-tally', 'Tool tally', '工具调用计数', 'Folded tool calls as a count, ticks and marks for failures.', '把折叠的工具调用显示为次数、刻度和失败标记。', 'tool calls summary 工具 汇总'),
  entry('agent', 'tool-summary-card', 'Tool summary card', '工具调用卡片', 'One tool call as a clickable card.', '一次工具调用显示为可点击的卡片。', 'tool call card 工具 卡片'),
  entry('agent', 'process-tree-row', 'Process tree row', '进程树行', 'A process with its figures and actions to stop it. Import process-tree.css.', '一个进程及其占用和终止操作。需要引入 process-tree.css。', 'process pid cpu memory kill 进程 内存 终止'),
  entry('agent', 'file-diff-view', 'File diff', '文件差异', 'One file\'s unified or split diff with word marks and syntax colours. Needs the optional react-diff-view and refractor peers; import file-diff-view.css.', '单个文件的统一或左右对比，带词级标记和语法高亮。需要可选依赖 react-diff-view 和 refractor，并引入 file-diff-view.css。', 'diff compare changes git 对比 改动'),
  entry('feedback', 'status-notice', 'Status notices', '状态提示', 'A loading line, toned notices, a failed read with retry and a titled empty list.', '加载行、带色调的提示条、带重试的读取失败和带标题的空列表。', 'loading empty warning error alert retry stale 加载 空态 警告 错误 重试 过期'),
  entry('feedback', 'error-fallback', 'Error fallbacks', '错误兜底', 'What an error boundary shows for a view, a layout region or a status bar.', '错误边界在视图、布局分区和状态栏上显示的兜底内容。', 'error boundary crash retry stack 错误边界 崩溃 重试 堆栈'),
  entry('feedback', 'tab-error-fallback', 'Tab error card', '标签页错误卡', 'A settings tab that failed to render, with retry and technical details.', '设置标签页渲染失败时的卡片，带重试和技术详情。', 'error boundary settings tab crash 错误 设置页 崩溃 重试'),
  entry('feedback', 'startup-status', 'Startup screens', '启动页', 'The full screen while a service starts, and the one for a service that stayed unreachable.', '服务启动时的全屏等待页，以及一直连不上时的失败页。', 'splash loading launch retry reload 启动 等待 失败 重新加载'),
  entry('overlays', 'discard-changes-dialog', 'Discard changes', '放弃修改确认', 'Asks before leaving a form with unsaved changes.', '离开有未保存修改的表单前先询问。', 'unsaved dirty leave confirm alert dialog 未保存 离开 确认 弹窗'),
  entry('overlays', 'type-to-confirm-dialog', 'Type to confirm', '输入名称确认', 'A destructive confirmation that needs the name typed out.', '需要输入名称才能执行的危险操作确认框。', 'delete destructive confirm dialog 删除 危险 确认 弹窗'),
  entry('overlays', 'blocked-action-dialog', 'Blocked action', '操作受阻提示', 'Says why an action cannot run yet and lists what is in the way.', '说明操作为什么还不能执行，并列出阻碍它的条目。', 'blocked dialog list sessions 阻止 弹窗 列表 未归档'),
  entry('overlays', 'rebase-dialog', 'Rebase dialog', '变基确认框', 'The two branches of a rebase and whether the working tree allows it.', '变基的两个分支，以及工作区是否允许执行。', 'git rebase branch confirm 变基 分支 确认 弹窗'),
  entry('forms', 'conversation-mode-switch', 'Conversation mode switch', '读写模式开关', 'Reading or editing, as an eye and a pencil under one sliding thumb.', '在只读和编辑之间切换：眼睛和铅笔图标上的滑块。', 'switch toggle read edit readonly 开关 只读 编辑 模式'),
  entry('actions', 'send-steer-button', 'Send and steer', '发送与引导按钮', 'Send and Steer as one split control, with a sent check.', '发送和引导合成一个分段控件，发送成功后显示对勾。', 'send steer composer split chat 发送 引导 输入框 聊天'),
  entry('actions', 'quick-send-steer-buttons', 'Quick send and steer', '紧凑发送与引导', 'The small pair of buttons, with a named reason when Steer is blocked.', '小尺寸的一组按钮，引导不可用时说明原因。', 'send steer compact composer 发送 引导 紧凑'),
  entry('navigation', 'side-dock', 'Side dock', '会话侧边栏', 'A banner above a composer that opens into tabs over one scroll region.', '输入框上方的一条摘要栏，展开后是共用滚动区的标签页。', 'dock tabs collapse drawer agents files processes 标签 折叠 抽屉 侧栏'),
  entry('navigation', 'use-side-dock-state', 'Side dock state', '侧边栏状态', 'Open state and chosen tab, kept per session.', '按会话记住开合状态和所选标签。', 'hook tab open session 钩子 状态 会话'),
  entry('feedback', 'use-disclosure-presence', 'Disclosure presence', '收起退场状态', 'Keeps a closing body mounted until its transition has played.', '让正在收起的内容保持挂载，直到过渡播放完毕。', 'hook collapse exit animation mount reduced motion 钩子 收起 退场 动画'),
  entry('agent', 'process-tree-glance', 'Process glance', '进程摘要', 'The process count, CPU and memory of a session, as a tab figure and a line.', '会话的进程数、CPU 和内存，用作标签上的数字和一行摘要。', 'process cpu memory orphan dock 进程 内存 孤儿'),
  entry('data', 'session-status-pill', 'Session status pill', '会话状态胶囊', 'A status badge that folds into a round chip inside a narrow session card.', '窄会话卡里收成圆标的状态徽标。', 'badge status chip narrow container 徽标 状态 圆标'),
  entry('feedback', 'session-list-states', 'Session list states', '会话列表空态与错误', 'The empty and failed states of a narrow session list.', '窄会话列表的空态和加载失败。', 'empty error retry list 空态 错误 重试 列表'),
  entry('data', 'proposal-name-info', 'Proposal name row', '提案名称行', 'A proposal name with a copy button, for a detail panel.', '详情面板里带复制按钮的提案名称。', 'copy proposal name detail 复制 提案 名称'),
  entry('navigation', 'session-list-collapsed', 'Collapsed session list', '收起的会话条', 'A rail of round session icons with status rings and tooltips.', '圆形会话图标竖条，带状态光圈和悬停提示。', 'rail collapsed sidebar icons 收起 侧边栏 图标'),
  entry('layout', 'session-list-header', 'Session list header', '会话列表头部', 'Title, layout switcher, create actions and an optional summary.', '标题、布局切换、创建按钮和可选的摘要区。', 'header toolbar achievement summary collapse 头部 工具栏 成就 收起'),
  entry('data', 'session-list-item', 'Session row', '会话列表行', 'A session card or row with a status, a time and keyboard support.', '带状态、时间和键盘操作的会话卡片或行。', 'card row list conversation keyboard 卡片 列表 会话 键盘'),
  entry('data', 'hero-selection-card', 'Hero card', 'Hero 选择卡', 'The card a hero is picked with: selected, loading, disabled and marked states.', '挑选 Hero 的卡片：选中、加载、禁用和聚焦标记状态。', 'hero picker card choose spotlight 英雄 选择 卡片'),
  entry('data', 'hero-status-markers', 'Hero markers', 'Hero 状态标记', 'Corner chips for the default hero and the Ctrl+Enter target.', '默认 Hero 和 Ctrl+Enter 目标的角标。', 'default star quick submit marker 默认 星标 快捷提交'),
  entry('navigation', 'hero-roster-motion', 'Roster motion', '名册移动动效', 'Flies a card between two lists and lets the others glide into place.', '卡片在两个列表间飞行，其余卡片平滑补位。', 'animation transfer flip move 动画 移动 阵容'),
  entry('navigation', 'hero-commit-motion', 'Hero flight', 'Hero 飞入动效', 'The picked avatar locks in, then flies into the new session card.', '选中的头像先锁定，再飞进新会话的卡片。', 'animation fly commit session avatar 动画 飞行 头像 会话'),
  entry('data', 'agent-cli-feature-indicators', 'CLI feature slots', 'CLI 能力指示', 'One slot per capability, filled or dashed, with its reason.', '每项能力一个格子，实心或虚线，可带原因说明。', 'capability support matrix agent 能力 支持 指示'),
  entry('data', 'model-capability-summary', 'Model capabilities', '模型能力摘要', 'One quiet line of what a model can do, the rest in its tooltip.', '一行列出模型已知能力，完整说明在提示里。', 'model llm reasoning context 模型 能力 上下文'),
  entry('feedback', 'model-catalog-status', 'Model list status', '模型目录状态', 'Connection, last refresh and last failure of a model list.', '模型列表的连接、刷新时间和失败原因。', 'catalog refresh stale error 目录 刷新 错误'),
  entry('actions', 'hero-split-button', 'Hero split button', 'Hero 分裂按钮', 'One click starts with the hero, the chevron opens the others.', '点头像直接开始，点箭头选其他 Hero。', 'split dropdown create session 分裂按钮 新建'),
  entry('data', 'repository-card', 'Repository card', '仓库卡片', 'A repository as a card: the left half selects it to read, the right half to edit.', '仓库卡片：点左半边选为引用，点右半边选为可编辑。', 'repository scope access read write 仓库 范围 引用 编辑 权限'),
  entry('data', 'repository-row', 'Repository row', '仓库行', 'One repository per line with its tags and reference and edit buttons.', '一行一个仓库，带标签和引用、编辑按钮。', 'repository list scope access 仓库 列表 引用 编辑'),
  entry('forms', 'all-scope-option', 'All scope', '全部范围选项', 'One option for everything; chosen, it turns into a galaxy of icons.', '一次选中全部；选中后图标飞成一片星系。', 'select all galaxy orbit animation 全选 全部 星系 动效'),
  entry('forms', 'repository-selection-panel', 'Repository picker', '仓库选择面板', 'Search, recent choices, a More group, the All option and a summary of the selection.', '搜索、最近选择、更多分组、全部选项和已选摘要。', 'repository scope selector panel 仓库 范围 选择 面板'),
  entry('forms', 'other-projects-selector', 'Other projects picker', '其他项目选择器', 'Other projects and their repositories, with search and batch actions.', '按项目列出其他项目及其仓库，带搜索和批量操作。', 'project reference cross repository batch 项目 引用 跨项目 批量'),
  entry('data', 'scope-summary-line', 'Scope summary', '范围摘要行', 'One line naming what is in scope, with a button to clear it.', '一行写明当前范围，带清除按钮。', 'selection summary clear 范围 摘要 清除'),
  entry('layout', 'swimlane', 'Board lane', '看板泳道', 'A lane with its count, its cards and their entry motion.', '带数量、卡片和进场动效的一条泳道。', 'kanban board column swimlane 看板 泳道 列'),
  entry('data', 'repository-status-zone', 'Repository status list', '仓库状态区', 'Repositories with their status, a More group and a double-click cue.', '仓库及其状态，带更多分组和双击反馈。', 'git branch dirty sync super commit 仓库 状态 分支'),
  entry('data', 'repository-detail-zone', 'Repository detail', '仓库详情区', 'Path, status badges, branch and actions of one repository.', '一个仓库的路径、状态标记、分支和操作。', 'git popover hover branch 仓库 详情 浮层'),
  entry('feedback', 'failed-projects-notice', 'Load failure notice', '加载失败提示条', 'Names what could not load and retries.', '写明哪些项目没加载出来，并可重试。', 'error retry alert 错误 重试 失败'),
  entry('data', 'project-card', 'Project card', '项目卡片', 'A project as a card or a round button, with its status line and running count.', '项目的卡片或圆形按钮，带状态行和运行数。', 'sidebar list avatar 项目 列表 头像 侧栏'),
  entry('navigation', 'project-workspace-nav', 'Project sections', '项目工作区页签条', 'Direct entries into the sections of the selected project.', '直达所选项目各分区的按钮条。', 'tabs shortcuts strip 页签 入口'),
  entry('overlays', 'lucide-icon-picker-dialog', 'Repository icon picker', '仓库图标选择框', 'Search the icon catalog or browse it by category, then confirm.', '按名称或分类查找图标，再确认。', 'lucide icon dialog search 图标 选择 对话框'),
  entry('forms', 'folder-selector', 'Folder path field', '文件夹路径输入', 'A required path with a length counter and a hint.', '必填路径，带字数和提示。', 'directory input scan 目录 输入 扫描'),
  entry('forms', 'git-repo-list', 'Found repositories', '仓库勾选列表', 'Tick the repositories a scan found, with scanning and empty states.', '勾选扫描到的仓库，带扫描中和空状态。', 'checkbox scan batch 扫描 批量 勾选'),
  entry('feedback', 'batch-create-results', 'Batch results', '批量创建结果', 'What succeeded and what failed, with reasons and a retry.', '列出成功和失败项及原因，可重试。', 'summary success error retry 结果 汇总 失败'),
  entry('forms', 'metadata-editor', 'Metadata editor', '元数据编辑', 'Key and value rows with booleans, read-only raw values and suggested keys.', '键值行，支持布尔开关、只读原始值和建议键。', 'key value pairs form 键值 表单'),
  entry('layout', 'project-detail-layout', 'Project detail page', '项目详情页', 'Identity header with edit actions, sections in one or two columns and fact lists.', '带编辑操作的页头、单栏或双栏分区和字段列表。', 'form header section facts 详情 表单 分区'),
  entry('forms', 'project-icon-settings', 'Project icon settings', '项目图标设置', 'Choose how a project is drawn and preview it at its sizes.', '选择项目图标的方式，并按实际尺寸预览。', 'avatar radio upload preview 图标 头像 预览'),
  entry('data', 'matrix-cell', 'Matrix cell', '矩阵格子', 'What one group has in one column: a line per session, or dots, with its status rail.', '某个分组在某一列里的内容：逐行会话或圆点，带状态色条。', 'kanban board cell session line 看板 矩阵 会话行'),
  entry('layout', 'matrix-row', 'Matrix rows', '矩阵行与列头', 'Column headers with rolling counts and one band and row of cells per group.', '带滚动计数的列头，每个分组一条标题带和一行格子。', 'kanban board grid header project 看板 矩阵 列头 项目'),
  entry('data', 'matrix-group-line', 'Matrix group line', '矩阵分组行', 'A Saga or Loop as one line, with a segmented bar.', '把 Saga 或 Loop 显示为一行，带分段进度条。', 'saga loop progress bar 分组 分段条'),
  entry('data', 'status-tone', 'Status tones', '状态色调', 'The hues statuses are drawn in: dot, ring accent and name.', '区分状态用的色调：圆点、光环强调色和名称。', 'color palette dot status 颜色 调色板 状态点'),
  entry('feedback', 'submit-dispatch-stage', 'Dispatch stage', '派发等待页', 'The wait while something is submitted: emblem, observed steps and patient wording.', '提交等待页：中心图标、可观察的步骤和逐步升级的提示。', 'loading progress submit overlay 加载 提交 等待 进度'),
  entry('data', 'creation-drawer-badge', 'Creation badge', '创建抽屉标记', 'The header pill that names a creation drawer.', '创建抽屉页头的标识胶囊。', 'pill header drawer 胶囊 页头'),
  entry('forms', 'creation-more-options', 'More options', '更多选项', 'A collapsed section for the settings a form rarely needs.', '表单里不常用设置的折叠区。', 'disclosure collapsible advanced 折叠 高级 选项'),
  entry('feedback', 'creation-checklist-panel', 'Required content', '必填清单', 'One row of chips showing what a form still needs.', '一行图标显示表单还缺什么。', 'checklist progress required validation 清单 进度 必填 校验'),
  entry('forms', 'image-upload-button', 'Image picker', '图片选择按钮', 'Picks images by click or drop.', '点击或拖放选择图片。', 'upload file drop attachment 上传 拖拽 附件'),
  entry('data', 'image-preview-list', 'Image attachments', '图片附件列表', 'Attached images with thumbnails, sizes and removal.', '带缩略图、大小和删除按钮的图片附件。', 'thumbnail attachment preview remove 缩略图 预览 删除'),
  entry('overlays', 'favorites-list-popover', 'Favorites popover', '收藏弹层', 'Saved setups behind a button, loaded or deleted in place.', '按钮后的已存配置列表，可载入或删除。', 'saved preset bookmark 收藏 预设 列表'),
  entry('overlays', 'favorite-load-confirm-dialog', 'Overwrite confirm', '覆盖确认框', 'Asks before a saved setup replaces a filled form.', '载入收藏会覆盖表单时先确认。', 'confirm replace overwrite 确认 覆盖'),
  entry('overlays', 'save-favorite-prompt', 'Save favorite', '保存收藏', 'Asks for the name to save under, with its own check.', '询问收藏名称并校验。', 'prompt name input dialog 名称 输入 对话框'),
  entry('actions', 'recent-setups-strip', 'Recent setups', '最近配置', 'One-click chips for the latest target combinations.', '最近用过的目标组合，一键套用。', 'history chips shortcut repositories 历史 快捷 仓库'),
  entry('agent', 'queue-trigger', 'Queue trigger', '队列按钮', 'The composer button that says how many messages wait; the count rolls when it changes.', '输入区的排队按钮，数量变化时滚动一次。', 'queue count composer button 队列 排队 计数'),
  entry('agent', 'queue-popover', 'Queue list', '排队弹层', 'What is sent next, what waits and what is scheduled, with steer and cancel.', '下一条、等待中和定时的消息，可引导或取消。', 'queue popover pending scheduled steer cancel 队列 排队 定时 引导 取消'),
  entry('agent', 'steer-state-badge', 'Steer state', '引导状态', 'Where a steered message stands: sent, delivered or back in the queue.', '引导消息的去向：已发送、已送达或回到队列。', 'steer badge delivered 引导 状态 徽标'),
  entry('agent', 'queued-empty-state', 'Waiting conversation', '排队中的会话', 'What a conversation shows while its first messages wait.', '首批消息还在排队时会话里显示的内容。', 'queue empty state waiting 空状态 排队 等待'),
  entry('agent', 'mode-badge', 'Message mode', '消息模式', 'Whether a message was sent read-only or with editing allowed.', '消息以只读还是可编辑方式发送。', 'readonly edit badge 只读 编辑 徽标'),
  entry('agent', 'conversation-skeleton', 'Conversation skeleton', '会话骨架', 'A conversation while its history loads.', '历史记录加载时的会话占位。', 'loading placeholder history 加载 占位 骨架屏'),
  entry('agent', 'document-block-renderer', 'Document block', '文档块', 'A document folded to its name, type, size and a preview.', '把文档折叠成名称、类型、大小和预览。', 'attachment file citations 文档 附件 引用'),
  entry('agent', 'orphan-tool-result-block', 'Orphan result', '无调用的工具结果', 'A tool result whose call is not in the loaded history.', '找不到对应调用的工具结果。', 'tool result diagnostic 工具 结果 诊断'),
  entry('agent', 'message-debug-metadata-panel', 'Debug metadata', '调试元数据', 'The session identifiers behind a message, folded away.', '折叠展示消息背后的会话标识。', 'debug session id metadata 调试 元数据 标识'),
  entry('agent', 'conversation-awaiting-reply', 'Awaiting reply', '等待回复', 'The wait for the first entry, with the elapsed time.', '等待第一条回复时显示已用时间。', 'waiting spinner elapsed timer 等待 计时 加载'),
  entry('agent', 'code-execution-block-renderer', 'Code run', '代码执行结果', 'Code over its output, errors, exit code and duration.', '代码及其输出、错误、退出码和耗时。', 'execution output exit code 执行 输出 退出码'),
  entry('agent', 'result-block-renderer', 'Run summary', '执行结果摘要', 'How a run ended: turns, duration, cost and the answer.', '运行结束的摘要：轮次、耗时、费用和回答。', 'result cost duration usage 结果 费用 耗时 用量'),
  entry('agent', 'tool-call-image-thumbnail', 'Tool image', '工具图片缩略图', 'The image a tool returned, in a frame of fixed height.', '工具返回的图片，固定高度。', 'image thumbnail screenshot 图片 缩略图 截图'),
  entry('agent', 'tool-call-list-dialog', 'All tool calls', '工具调用列表', 'Every call of a turn in one dialog.', '在对话框里列出一轮的全部工具调用。', 'tool calls dialog list 工具 调用 列表 弹窗'),
  entry('agent', 'tool-call-image-row', 'Image call row', '工具图片行', 'An image call with its thumbnails in a row.', '带缩略图的图片类工具调用。', 'tool image thumbnails gallery 工具 图片 缩略图'),
  entry('agent', 'tool-call-group-line', 'Tool group line', '工具调用组行', 'A turn’s calls as one line: count, trouble and the current call.', '把一轮调用收成一行：数量、失败和当前工具。', 'tool group ledger collapse 工具 分组 折叠'),
  entry('agent', 'skill-load-card', 'Skill cards', '技能加载卡片', 'The skills a turn loaded or a user invoked.', '本轮加载或用户调用的技能。', 'skill load invoked card 技能 加载 卡片'),
  entry('agent', 'dynamic-kit-notice', 'Skill Kit notice', '技能包提示', 'The Skill Kits a session loaded and why.', '会话加载了哪些技能包及原因。', 'skill kit selection notice 技能包 选择 提示'),
  entry('agent', 'rendered-source-lines', 'Source lines', '逐行源码', 'A file line by line, each line carrying its number for quoting.', '按行显示文件，每行带行号，便于引用。', 'source code line numbers 源码 行号 文件'),
  entry('agent', 'quote-selection-action', 'Quote selection', '选中引用', 'A floating action that quotes selected text with its lines.', '选中文本后浮出引用按钮，并带上行号。', 'quote selection lines 引用 选中 行号'),
  entry('agent', 'openspec-file-viewer', 'Proposal file viewer', '提案文件查看器', 'One proposal file with badges, fold controls and its states.', '查看单个提案文件，含标记、折叠控制和各种状态。', 'openspec proposal markdown viewer 提案 文件 查看'),
  entry('agent', 'openspec-change-list', 'Change history', '变更列表', 'Active and archived changes with a filter and search.', '进行中与已归档的变更，支持筛选和搜索。', 'openspec changes history filter search 变更 归档 筛选 搜索'),
  entry('agent', 'openspec-document-pane', 'Document pane', '文档阅读面板', 'A change’s documents as tabs over the preview.', '变更文档以页签切换并预览。', 'openspec documents tabs preview 文档 页签 预览'),
  entry('feedback', 'file-content-skeleton', 'File skeleton', '文件骨架', 'A file while it loads.', '文件加载时的占位。', 'loading placeholder file 加载 占位 骨架屏'),
  entry('feedback', 'message-list-skeleton', 'Message list skeleton', '消息列表骨架', 'A message list while it loads.', '消息列表加载时的占位。', 'loading placeholder messages 加载 占位 骨架屏'),
  entry('feedback', 'project-detail-skeleton', 'Project skeleton', '项目详情骨架', 'A project panel while it loads.', '项目详情加载时的占位。', 'loading placeholder project 加载 占位 项目'),
  entry('feedback', 'repository-card-skeleton', 'Repository card skeleton', '仓库卡骨架', 'A repository card while it loads.', '仓库卡片加载时的占位。', 'loading placeholder repository 加载 占位 仓库'),
  entry('data', 'loadout-panel-parts', 'Loadout panel parts', '装备面板部件', 'A section header with its state pip, a blocked notice and a ruled sub-section.', '带状态点的段头、受阻提示条和横线分段。', 'status pip hero deck 状态点 段头 卡组'),
  entry('navigation', 'hero-loadout-slot', 'Loadout slot', '装备槽位', 'A tab drawn as an equipment slot; the emblem drops in when the item changes.', '画成装备槽的标签页，换装时图标落入槽内。', 'tabs equip hero rail 槽位 装备 动画'),
  entry('feedback', 'hero-portrait-status', 'Portrait save state', '头像保存状态', 'Saved, saving or failed, on the edge of a portrait frame.', '头像框边缘的已保存、保存中和失败状态。', 'autosave upload sync 自动保存 同步'),
  entry('forms', 'hero-equipment-option', 'Equipment option', '装备选项', 'One item of an inventory as a toggle button with a check.', '装备清单中的一项，选中后带对勾。', 'picker toggle inventory 选项 清单'),
  entry('data', 'kit-parts', 'Kit parts', '技能包小件', 'Kit frame, slot meter, power bar, effect lines and the loaded-by-all marker.', '技能包框、槽位计、启用条、技能行和全员加载标记。', 'skill kit slot meter 技能包 槽位'),
  entry('data', 'hero-kit-bay', 'Kit bay and library', '技能包槽与技能包库', 'Equip, order and remove skill kits, and browse them all in a dialog.', '装备、排序和移除技能包，并在对话框中浏览全部。', 'skill kit library equip hero 技能包 库 装备'),
  entry('forms', 'skill-kit-tag-filter', 'Kit tag filter', '标签筛选', 'A multi-select of tags with their counts.', '带数量的标签多选。', 'tag popover filter 标签 筛选'),
  entry('forms', 'hero-built-in-skills-group', 'Skill switches', '技能开关列表', 'Enabled, follow global or disabled, one tile per skill.', '每个技能一块，可启用、跟随全局或停用。', 'skill toggle three state 技能 三态'),
  entry('data', 'skill-card', 'Skill card', '技能卡片', 'A skill in a gallery, with its markers, switch or pick box.', '技能库中的一张卡，含角标、开关或勾选框。', 'gallery grid skill badge 技能 卡片 画廊'),
  entry('forms', 'wizard-choice-card', 'Wizard choice card', '向导单选卡', 'One option of a radio group, with an icon and a line of detail.', '单选组中的一项，带图标和一行说明。', 'radio option setup 单选 向导'),
  entry('layout', 'wizard-step-shell', 'Wizard step shell', '向导步骤外壳', 'Loading, refreshing, error with retry, and a footer that stays at the bottom.', '加载、刷新、出错重试，以及固定在底部的操作区。', 'step loading error frame 步骤 加载 错误'),
  entry('navigation', 'wizard-tab-list', 'Wizard step list', '向导步骤条', 'Step tabs with state markers, a progress rail and a stamp on completion.', '带状态标记的步骤标签、进度条和完成时的盖章动效。', 'steps tabs progress stamp 步骤 进度'),
  entry('forms', 'language-list', 'Language list', '语言列表', 'Languages in two columns, as a listbox or as plain buttons.', '两列语言列表，可作为列表框或普通按钮组。', 'i18n locale picker switcher 语言 切换'),
  entry('feedback', 'connection-test-panel', 'Connection test', '连接测试', 'Idle, running with a time limit, passed, failed and timed out.', '未运行、带时限的运行中、通过、失败和超时。', 'probe check cli test 测试 超时'),
  entry('forms', 'model-picker', 'Model picker', '模型选择', 'A searchable model list with a custom model field.', '可搜索的模型列表和自定义模型输入框。', 'model radio search custom 模型 自定义'),
  entry('feedback', 'no-cli-fallback', 'No CLI fallback', '无可用 CLI', 'Re-detect, the install guides and skip for now.', '重新检测、安装指南和暂时跳过。', 'empty install guide skip 安装 跳过'),
]

const categoryName = (id: CategoryId) => CATEGORIES.find((category) => category.id === id)!.name

/** How well one word of a query matches an entry; 0 means it does not. */
function score(item: Entry, word: string): number {
  const names = [item.id, item.id.replaceAll('-', ''), item.name.en, item.name.zh].map((name) => name.toLowerCase())
  if (names.includes(word)) return 5
  if (names.some((name) => name.startsWith(word))) return 4
  if (names.some((name) => name.includes(word))) return 3
  const category = categoryName(item.category)
  if (`${item.keywords} ${category.en} ${category.zh}`.toLowerCase().includes(word)) return 2
  return `${item.summary.en} ${item.summary.zh}`.toLowerCase().includes(word) ? 1 : 0
}

/**
 * The entries that match every word of `query`, grouped in category order and best match first inside a group. Both
 * languages are searched, whichever one the page shows. An empty query matches everything, in catalog order.
 */
export function searchEntries(query: string): Entry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const order = (item: Entry) => CATEGORIES.findIndex((category) => category.id === item.category)
  return ENTRIES.map((item) => {
    const scores = words.map((word) => score(item, word))
    return { item, total: scores.includes(0) ? -1 : scores.reduce((sum, value) => sum + value, 0) }
  })
    .filter(({ total }) => total >= 0)
    .sort((a, b) => order(a.item) - order(b.item) || b.total - a.total)
    .map(({ item }) => item)
}

/** The single best match, which Enter in the search field opens. */
export function bestMatch(query: string, entries: readonly Entry[]): Entry | undefined {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const total = (item: Entry) => words.reduce((sum, word) => sum + score(item, word), 0)
  return entries.reduce<Entry | undefined>((best, item) => (!best || total(item) > total(best) ? item : best), undefined)
}
