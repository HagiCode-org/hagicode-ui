// Controls moved from the web app: English without a translator, and no hidden app state.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { fitRailCount, orderRailIds, pickVisibleIds } from '../dist/choice-rail-layout.js'
import { ConfirmDialog } from '../dist/confirm-dialog.js'
import { RollingNumber } from '../dist/rolling-number.js'
import { SettingsCard } from '../dist/settings-card.js'
import { SettingsRow, SettingsToggleRow } from '../dist/settings-row.js'
import { BreadcrumbEllipsis } from '../dist/breadcrumb.js'
import { PaginationEllipsis } from '../dist/pagination.js'
import { SidebarProvider, SidebarTrigger } from '../dist/sidebar.js'
import { TabPanelFixed } from '../dist/tab-panel-fixed.js'

test('a settings row takes the density of its card and an id of its own', () => {
  const row = h(SettingsRow, { label: 'Sound', control: null, rowId: 'setting-sound' })
  assert.match(renderToStaticMarkup(h(SettingsCard, { density: 'compact' }, row)), /id="setting-sound" class="[^"]*px-4 py-3/)
  assert.match(renderToStaticMarkup(row), /id="setting-sound" class="[^"]*py-4/)
})

test('a toggle row labels its switch', () => {
  const html = renderToStaticMarkup(h(SettingsToggleRow, { id: 'sound', label: 'Sound', checked: true, onCheckedChange: () => {} }))
  assert.match(html, /<label for="sound"/)
  assert.match(html, /role="switch"[^>]*id="sound"|id="sound"[^>]*role="switch"/)
})

test('a closed confirm dialog renders nothing', () => {
  assert.equal(renderToStaticMarkup(h(ConfirmDialog, { isOpen: false, title: 'x', onConfirm: () => {}, onCancel: () => {} })), '')
})

test('a rolling number shows its first value as is', () => {
  assert.match(renderToStaticMarkup(h(RollingNumber, { value: 42, format: (value) => `${value}k` })), /data-sizer="42k"[^>]*><span[^>]*>42k</)
})

test('the rail keeps the picked chip and leads with recent ones', () => {
  assert.deepEqual(orderRailIds({ primaryIds: ['a', 'b', 'c'], recentIds: ['c'], dynamicRecommend: true }), ['c', 'a', 'b'])
  assert.equal(fitRailCount(6, 250, 120), 2)
  assert.deepEqual(pickVisibleIds(['a', 'b', 'c'], 2, 'c'), ['a', 'c'])
})

test('a tab panel shows its first tab and names the overflow trigger', () => {
  const tabs = [{ value: 'a', label: 'Plan', content: 'plan body' }]
  const html = renderToStaticMarkup(h(TabPanelFixed, { tabs, overflowTabs: [{ value: 'b', label: 'Log', content: 'log body' }] }))
  assert.match(html, /data-slot="tab-strip"/)
  assert.match(html, /plan body/)
  assert.match(html, /aria-label="More"/)
})

test('the hidden names of icon-only parts can be translated', () => {
  assert.match(renderToStaticMarkup(h(BreadcrumbEllipsis, { label: '更多' })), />更多</)
  assert.match(renderToStaticMarkup(h(PaginationEllipsis)), />More pages</)
  assert.match(renderToStaticMarkup(h(SidebarProvider, null, h(SidebarTrigger, { label: '切换侧栏' }))), />切换侧栏</)
})
