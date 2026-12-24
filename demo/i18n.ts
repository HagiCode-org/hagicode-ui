import { createContext, useContext } from 'react'
import type { Lang } from './catalog'

/** The site's own words. Example contents stay as their source files write them, since that file is the code shown. */
const STRINGS = {
  en: {
    title: 'Design tokens and base React components',
    intro: 'Live examples of @hagicode/ui, built on Tailwind v4 and Radix.',
    install: 'Stylesheet imports',
    installHint: 'Add these imports to your stylesheet:',
    searchPlaceholder: 'Search components',
    searchLabel: 'Search components',
    clearSearch: 'Clear search',
    categories: 'Categories',
    all: 'All',
    results: (count: number) => (count === 1 ? '1 component' : `${count} components`),
    emptyTitle: (query: string) => `Nothing matches “${query}”`,
    emptyInCategory: (query: string, category: string) => `Nothing in ${category} matches “${query}”`,
    emptyText: 'Try another name, or what the component does, such as “modal” or “loading”.',
    searchAll: (count: number) => `Show ${count} in other categories`,
    previewFailed: 'Preview unavailable',
    back: 'All components',
    previous: 'Previous',
    next: 'Next',
    preview: 'Preview',
    code: 'Source',
    imports: 'Import',
    copy: 'Copy',
    copied: 'Copied',
    notFoundTitle: 'No such component',
    notFoundText: (id: string) => `There is no example called “${id}”.`,
    brand: 'Brand color',
    brands: { green: 'Green', blue: 'Blue', violet: 'Violet' },
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
    language: 'Language',
  },
  zh: {
    title: '设计 token 与基础 React 组件',
    intro: '@hagicode/ui 的实时示例，基于 Tailwind v4 和 Radix。',
    install: '样式引入',
    installHint: '在样式表里加入这些引入：',
    searchPlaceholder: '搜索组件，中英文都可以',
    searchLabel: '搜索组件',
    clearSearch: '清空搜索',
    categories: '分类',
    all: '全部',
    results: (count: number) => `${count} 个组件`,
    emptyTitle: (query: string) => `没有匹配“${query}”的组件`,
    emptyInCategory: (query: string, category: string) => `“${category}”里没有匹配“${query}”的组件`,
    emptyText: '换个名称，或者按用途搜，比如“弹窗”“加载”。',
    searchAll: (count: number) => `查看其他分类里的 ${count} 个结果`,
    previewFailed: '预览不可用',
    back: '全部组件',
    previous: '上一个',
    next: '下一个',
    preview: '预览',
    code: '源码',
    imports: '引入',
    copy: '复制',
    copied: '已复制',
    notFoundTitle: '没有这个组件',
    notFoundText: (id: string) => `没有名为“${id}”的示例。`,
    brand: '品牌色',
    brands: { green: '绿色', blue: '蓝色', violet: '紫色' },
    toLight: '切换到浅色主题',
    toDark: '切换到深色主题',
    language: '语言',
  },
} as const

export type Strings = (typeof STRINGS)[Lang]

export const LangContext = createContext<Lang>('en')

export function useText(): { lang: Lang; t: Strings } {
  const lang = useContext(LangContext)
  return { lang, t: STRINGS[lang] }
}

export const LANGUAGE_KEY = 'hagicode-ui-lang'

export function initialLang(): Lang {
  const saved = localStorage.getItem(LANGUAGE_KEY)
  if (saved === 'en' || saved === 'zh') return saved
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}
