<script setup lang="ts">
const { name = 'arrow' } = defineProps<{ name?: string }>()
const paths: Record<string, string> = {
  arrow: 'M6 18 18 6M6 6h12v12',
  document: 'M8 3h8l4 4v14H4V3h4Zm8 0v5h4M8 12h8M8 15h8M8 18h5',
  download: 'M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5',
  sun: 'M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4m0-15.6-1.4 1.4M5.6 18.4l-1.4 1.4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  moon: 'M21 13a9 9 0 0 1-10-10A9 9 0 1 0 21 13Z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'm6 6 12 12M6 18 18 6',
  copy: 'M9 8h11v13H9V8ZM5 16H3V3h11v2',
  check: 'm5 12 4 4L19 6',
  briefcase: 'M8 7V4h8v3M3 7h18v14H3V7Zm0 5c6 3 12 3 18 0M10 13h4',
  github: 'M9 19c-4 1-4-2-6-2m12 5v-4c0-1-.2-1.8-1-2 3-.4 6-1.3 6-6 0-1.3-.4-2.3-1.2-3.2.2-.8.2-2.2-.3-3.3 0 0-1.1-.4-3.5 1.2a12 12 0 0 0-6 0C6.6 3.1 5.5 3.5 5.5 3.5 5 4.6 5 6 5.2 6.8 4.4 7.7 4 8.7 4 10c0 4.7 3 5.6 6 6-.8.2-1 1-1 2v4',
  mail: 'M3 5h18v14H3V5Zm0 1 9 7 9-7',
  grid: 'M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7',
  calendar: 'M4 5h16v16H4V5Zm3-3v6m10-6v6M4 10h16M8 14h2m4 0h2m-8 3h2',
  layers: 'm3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5',
  contour: 'M5 20C-1 12 8 1 14 3s10 9 5 15-13 8-14 2Zm3-3c-3-4 1-11 5-10s5 7 2 10-6 3-7 0Zm3-3c-1-2 1-4 2-3s1 3-2 3Z',
  chevron: 'm9 5 7 7-7 7',
}
</script>
<template><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path :d="paths[name] ?? paths.arrow" /></svg></template>
